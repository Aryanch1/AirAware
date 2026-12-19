import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import { ROOM_LABEL, type HistoryEntry, type RoomInput, type SavedRoom } from './types';

const HISTORY_KEY = 'airaware:history:v1';
const ROOMS_KEY = 'airaware:rooms:v1';
const HISTORY_LIMIT = 40;
const ROOMS_LIMIT = 30;

/** Fresh selections every visit: a typical living room to start from. */
export function defaultInput(): RoomInput {
  return {
    roomName: '', roomType: 'living', sizeSqm: 20, people: 3, windows: 2,
    ventilation: 'closed', activity: 'none', feel: 'fine', occupiedMin: 60,
  };
}

export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface AppState {
  history: HistoryEntry[]; savedRooms: SavedRoom[];
  input: RoomInput; checked: string[];
  reuseNote: string | null; reuseTick: number;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  setInput: (patch: Partial<RoomInput>) => void; toggleChecked: (item: string) => void;
  resetRoom: () => void;
  saveRoom: () => SavedRoom; deleteRoom: (id: string) => void; loadRoom: (room: RoomInput, title: string) => void;
  recordHistory: (title: string, kind: HistoryEntry['kind'], input?: RoomInput | null) => void;
  reuseHistory: (entry: HistoryEntry) => boolean;
  clearHistory: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [savedRooms, setSavedRooms] = useState<SavedRoom[]>([]);
  // Room selections live in memory only: every visit starts fresh, history and saved rooms persist.
  const [input, setInputState] = useState<RoomInput>(() => defaultInput());
  const [checked, setChecked] = useState<string[]>([]);
  const [reuseNote, setReuseNote] = useState<string | null>(null);
  const [reuseTick, setReuseTick] = useState(0);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [hRaw, rRaw] = await Promise.all([AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(ROOMS_KEY)]);
    setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []);
    setSavedRooms(loadJson<SavedRoom[]>(rRaw) ?? []);
    loadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(ROOMS_KEY, JSON.stringify(savedRooms)).catch(() => undefined); }, [savedRooms]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const setInput = useCallback((patch: Partial<RoomInput>) => {
    setInputState((prev) => ({ ...prev, ...patch }));
    if (patch.roomType) setChecked([]);
  }, []);
  const toggleChecked = useCallback((item: string) => {
    setChecked((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  }, []);
  const resetRoom = useCallback(() => { setInputState(defaultInput()); setChecked([]); }, []);
  const recordHistory = useCallback((title: string, kind: HistoryEntry['kind'], snap: RoomInput | null = null) => {
    setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, kind, detail: snap ? JSON.stringify(snap) : null }, ...prev].slice(0, HISTORY_LIMIT));
  }, []);
  const saveRoom = useCallback((): SavedRoom => {
    const room: SavedRoom = { ...input, roomName: input.roomName.trim() || ROOM_LABEL[input.roomType], id: uid('r'), savedAt: Date.now() };
    setSavedRooms((prev) => [room, ...prev].slice(0, ROOMS_LIMIT));
    return room;
  }, [input]);
  const deleteRoom = useCallback((id: string) => { setSavedRooms((prev) => prev.filter((r) => r.id !== id)); }, []);
  const loadRoom = useCallback((room: RoomInput, title: string) => {
    setInputState({
      roomName: room.roomName, roomType: room.roomType, sizeSqm: room.sizeSqm, people: room.people,
      windows: room.windows, ventilation: room.ventilation, activity: room.activity,
      feel: room.feel, occupiedMin: room.occupiedMin,
    });
    setChecked([]);
    setReuseNote(title);
    setReuseTick((t) => t + 1);
  }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const reuseHistory = useCallback((entry: HistoryEntry): boolean => {
    const snap = loadJson<RoomInput>(entry.detail);
    if (!snap) return false;
    loadRoom(snap, entry.title);
    return true;
  }, [loadRoom]);
  const value: AppState = useMemo(() => ({ history, savedRooms, input, checked, reuseNote, reuseTick, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, setInput, toggleChecked, resetRoom, saveRoom, deleteRoom, loadRoom, recordHistory, reuseHistory, clearHistory }), [history, savedRooms, input, checked, reuseNote, reuseTick, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, setInput, toggleChecked, resetRoom, saveRoom, deleteRoom, loadRoom, recordHistory, reuseHistory, clearHistory]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
