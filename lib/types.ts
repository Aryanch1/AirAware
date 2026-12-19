import Constants from 'expo-constants';

export type RoomType = 'bedroom' | 'living' | 'classroom' | 'office' | 'kitchen';
export const ROOM_TYPES: { id: RoomType; label: string; icon: string }[] = [
  { id: 'bedroom', label: 'Bedroom', icon: 'bed' },
  { id: 'living', label: 'Living room', icon: 'tv' },
  { id: 'classroom', label: 'Classroom', icon: 'school' },
  { id: 'office', label: 'Office', icon: 'briefcase' },
  { id: 'kitchen', label: 'Kitchen', icon: 'restaurant' },
];
export const ROOM_LABEL: Record<RoomType, string> = {
  bedroom: 'Bedroom', living: 'Living room', classroom: 'Classroom', office: 'Office', kitchen: 'Kitchen',
};

export type Ventilation = 'closed' | 'cracked' | 'open' | 'fan' | 'hvac';
export const VENTILATION: { id: Ventilation; label: string; icon: string }[] = [
  { id: 'closed', label: 'Windows closed', icon: 'lock-closed' },
  { id: 'cracked', label: 'Window cracked', icon: 'remove-circle' },
  { id: 'open', label: 'Windows open', icon: 'sunny' },
  { id: 'fan', label: 'Fan running', icon: 'sync-circle' },
  { id: 'hvac', label: 'AC or HVAC on', icon: 'snow' },
];
export const VENT_LABEL: Record<Ventilation, string> = {
  closed: 'Windows closed', cracked: 'Window cracked', open: 'Windows open', fan: 'Fan running', hvac: 'AC or HVAC on',
};

export type Activity = 'none' | 'cooking' | 'cleaning' | 'exercise' | 'candles';
export const ACTIVITIES: { id: Activity; label: string; icon: string }[] = [
  { id: 'none', label: 'Just sitting', icon: 'person' },
  { id: 'cooking', label: 'Cooking', icon: 'flame' },
  { id: 'cleaning', label: 'Cleaning', icon: 'sparkles' },
  { id: 'exercise', label: 'Exercise', icon: 'fitness' },
  { id: 'candles', label: 'Candles or incense', icon: 'bonfire' },
];
export const ACTIVITY_LABEL: Record<Activity, string> = {
  none: 'Just sitting', cooking: 'Cooking', cleaning: 'Cleaning', exercise: 'Exercise', candles: 'Candles or incense',
};

export type AirFeel = 'fresh' | 'fine' | 'stuffy' | 'verystuffy';
export const FEELS: { id: AirFeel; label: string }[] = [
  { id: 'fresh', label: 'Fresh' },
  { id: 'fine', label: 'Fine' },
  { id: 'stuffy', label: 'Stuffy' },
  { id: 'verystuffy', label: 'Very stuffy' },
];
export const FEEL_LABEL: Record<AirFeel, string> = {
  fresh: 'Fresh', fine: 'Fine', stuffy: 'Stuffy', verystuffy: 'Very stuffy',
};

export interface RoomInput {
  roomName: string;
  roomType: RoomType;
  /** Floor area in square metres. */
  sizeSqm: number;
  people: number;
  windows: number;
  ventilation: Ventilation;
  activity: Activity;
  feel: AirFeel;
  /** How long people have been in the room, minutes. */
  occupiedMin: number;
}
export interface SavedRoom extends RoomInput { id: string; savedAt: number; }

export type AirBand = 'fresh' | 'good' | 'stuffy' | 'poor' | 'verypoor';
export const BAND_LABEL: Record<AirBand, string> = {
  fresh: 'Fresh', good: 'Good', stuffy: 'Stuffy', poor: 'Poor', verypoor: 'Very poor',
};

export type HistoryKind = 'check' | 'room' | 'coach';
export interface HistoryEntry {
  id: string; at: number; title: string; kind: HistoryKind;
  /** JSON snapshot of the RoomInput, for one tap reuse. */
  detail: string | null;
}

export type CoachKind = 'plan' | 'message' | 'checklist';
export interface CoachResult { message: string; tips: string[]; source: 'live' | 'demo'; }
export const COACH_KINDS: { id: CoachKind; label: string }[] = [
  { id: 'plan', label: 'Plain words plan' },
  { id: 'message', label: 'Ask for fresh air message' },
  { id: 'checklist', label: 'Room checklist' },
];

export const DISCLAIMER = 'AirAware gives general guidance only. It is not a medical device and not medical advice, and its freshness and CO2 figures are estimates from what you enter, not measurements. A real CO2 monitor beats an estimate. If anyone feels unwell, get fresh air and talk to a doctor.';
export const DEMO_NOTE = 'The coach runs on a labelled DEMO on-device engine until the Java backend is connected with its server side key. The air dial, action plan, checklists and saved rooms work fully on device either way.';

export function timeLabel(at: number): string {
  const d = new Date(at); const h24 = d.getHours(); const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return h + ':' + m + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}
export function dateLabel(at: number): string {
  return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export const appVersionLabel: string = Constants.expoConfig?.version ?? '1.0.0';
