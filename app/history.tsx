import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BandPill, GhostButton, Rise, Screen, SectionTitle, SheetCard } from '@/components/ui';
import { estimateAir } from '@/lib/air';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { ROOM_LABEL, VENT_LABEL, dateLabel, timeLabel } from '@/lib/types';

export default function HistoryScreen() {
  const router = useRouter();
  const { savedRooms, history, loadRoom, deleteRoom, reuseHistory, clearHistory } = useApp();
  const [note, setNote] = useState<string | null>(null);

  return (
    <Screen eyebrow="AIRAWARE · ROOMS" title="Saved rooms." sub="Your regular rooms, ready in one tap. History keeps every air check you made.">
      {note ? <View style={styles.banner}><Text style={styles.bannerText}>{note}</Text></View> : null}

      <SectionTitle>Saved</SectionTitle>
      {savedRooms.length === 0 ? (
        <SheetCard>
          <Text style={styles.body}>No saved rooms yet. Check a room on the Air screen and tap Save this room, and it will wait for you here.</Text>
          <GhostButton label="Check a room" onPress={() => router.replace('/')} />
        </SheetCard>
      ) : savedRooms.map((room, i) => {
        const report = estimateAir(room);
        return (
          <Rise key={room.id} index={i}>
            <SheetCard>
              <View style={styles.rowHead}>
                <Text style={styles.roomName}>{room.roomName}</Text>
                <Text style={styles.score}>Score {report.score}</Text>
              </View>
              <BandPill band={report.band} />
              <Text style={styles.body}>
                {ROOM_LABEL[room.roomType]} · {room.sizeSqm} m² · {room.people} people · {VENT_LABEL[room.ventilation]} · saved {dateLabel(room.savedAt)}
              </Text>
              <View style={styles.rowActions}>
                <Pressable accessibilityRole="button" style={styles.useBtn}
                  onPress={() => { loadRoom(room, 'Room ' + room.roomName); router.replace('/'); }}>
                  <Ionicons name="play" size={16} color="#FFFFFF" />
                  <Text style={styles.useText}>Use this room</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={'Delete room ' + room.roomName}
                  style={styles.deleteBtn}
                  onPress={() => { deleteRoom(room.id); setNote('Deleted the room ' + room.roomName + '.'); }}>
                  <Ionicons name="trash-outline" size={18} color={palette.error} />
                </Pressable>
              </View>
            </SheetCard>
          </Rise>
        );
      })}

      <SectionTitle>History</SectionTitle>
      {history.length === 0 ? (
        <SheetCard><Text style={styles.body}>Nothing here yet. Air checks, saved rooms and coach drafts will appear here for one tap reuse.</Text></SheetCard>
      ) : (
        <SheetCard>
          {history.map((h) => (
            <Pressable key={h.id} accessibilityRole="button" style={styles.histRow}
              onPress={() => {
                if (reuseHistory(h)) router.replace('/');
                else setNote('That entry has no room to reload.');
              }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.histTitle}>{h.title}</Text>
                <Text style={styles.histMeta}>{dateLabel(h.at)} · {timeLabel(h.at)}</Text>
              </View>
              <Text style={styles.reuse}>Use again</Text>
            </Pressable>
          ))}
          <GhostButton label="Clear history" onPress={() => { clearHistory(); setNote('History cleared.'); }} />
        </SheetCard>
      )}
    </Screen>
  );
}
const styles = StyleSheet.create({
  banner: { backgroundColor: palette.mintSoft, borderRadius: 18, padding: 14 },
  bannerText: { ...type.bodyStrong, color: palette.mintDeep },
  body: { ...type.body, color: palette.body },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' },
  roomName: { fontFamily: 'Fraunces_700Bold', fontSize: 20, color: palette.ink, flexShrink: 1 },
  score: { fontFamily: 'Fraunces_700Bold', fontSize: 16, color: palette.skyDeep },
  rowActions: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  useBtn: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: palette.indigo, borderRadius: 999, paddingHorizontal: 18, minHeight: 46 },
  useText: { fontWeight: '700', color: '#FFFFFF', fontSize: 14 },
  deleteBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: palette.errorSoft, alignItems: 'center', justifyContent: 'center' },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, minHeight: 52, paddingVertical: 6 },
  histTitle: { ...type.bodyStrong, color: palette.ink },
  histMeta: { ...type.caption, color: palette.inkLight, marginTop: 2 },
  reuse: { ...type.bodyStrong, color: palette.indigo },
});
