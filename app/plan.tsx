import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AirDial, BandPill, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, SheetCard } from '@/components/ui';
import { estimateAir } from '@/lib/air';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { DISCLAIMER, ROOM_LABEL } from '@/lib/types';

export default function PlanScreen() {
  const router = useRouter();
  const { input, checked, toggleChecked, recordHistory } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const report = useMemo(() => estimateAir(input), [input]);
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); };
  const room = input.roomName.trim() || ROOM_LABEL[input.roomType];
  const done = report.checklist.filter((i) => checked.includes(i)).length;

  return (
    <Screen eyebrow="AIRAWARE · ACTION PLAN" title="Fresh air, step by step." sub={'For ' + room + ': score ' + report.score + ' of 100. Small moves, in order.'}
      refreshing={refreshing} onRefresh={refresh}>
      <Rise index={0}>
        <GlassCard>
          <View style={styles.headRow}>
            <AirDial score={report.score} band={report.band} size={150} />
            <View style={styles.headText}>
              <BandPill band={report.band} />
              <Text style={styles.headline}>{report.headline}</Text>
              <Text style={styles.body}>{report.summary}</Text>
              <Text style={styles.body}>
                Open windows wide for {report.openWindowMin} minutes. Fresh air break every {report.breakEveryMin} minutes.
              </Text>
            </View>
          </View>
        </GlassCard>
      </Rise>

      <SectionTitle>Do these, in order</SectionTitle>
      {report.actions.map((action, i) => (
        <Rise key={action.id} index={i + 1}>
          <SheetCard>
            <View style={styles.actionHead}>
              <View style={styles.actionNum}><Text style={styles.actionNumText}>{i + 1}</Text></View>
              <Text style={styles.actionTitle}>{action.title}</Text>
              {action.minutes ? <Text style={styles.actionMin}>{action.minutes} min</Text> : null}
            </View>
            <Text style={styles.body}>{action.detail}</Text>
          </SheetCard>
        </Rise>
      ))}

      <SectionTitle>Room checklist</SectionTitle>
      <Rise index={2}>
        <SheetCard>
          <View style={styles.packHead}>
            <Text style={type.subtitle}>{ROOM_LABEL[input.roomType]} checklist</Text>
            <Text style={styles.packCount}>{done}/{report.checklist.length}</Text>
          </View>
          {report.checklist.map((item) => {
            const isDone = checked.includes(item);
            return (
              <Pressable key={item} accessibilityRole="checkbox" accessibilityState={{ checked: isDone }}
                onPress={() => toggleChecked(item)} style={styles.checkRow}>
                <View style={[styles.checkBox, isDone ? styles.checkBoxDone : null]}>
                  {isDone ? <Ionicons name="checkmark" size={16} color="#FFFFFF" /> : null}
                </View>
                <Text style={[styles.checkText, isDone ? styles.checkTextDone : null]}>{item}</Text>
              </Pressable>
            );
          })}
          {done === report.checklist.length ? <Text style={styles.doneNote}>All done. This room can breathe. Recheck the dial in a little while.</Text> : null}
        </SheetCard>
      </Rise>

      <SectionTitle>Next</SectionTitle>
      <PrimaryButton label="Ask the coach" tone="sky" onPress={() => {
        recordHistory('Action plan for ' + room + ', score ' + report.score, 'check', input);
        router.replace('/coach');
      }} />
      <View style={styles.gap} />
      <GhostButton label="See the numbers behind the dial" onPress={() => router.push('/detail')} />
      <View style={styles.gap} />
      <GhostButton label="Back to air check" onPress={() => router.replace('/')} />
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' },
  headText: { flex: 1, gap: 8, minWidth: 200 },
  headline: { ...type.title, color: palette.ink },
  body: { ...type.body, color: palette.body },
  actionHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  actionNum: { width: 34, height: 34, borderRadius: 17, backgroundColor: palette.indigo, alignItems: 'center', justifyContent: 'center' },
  actionNumText: { fontFamily: 'Fraunces_700Bold', fontSize: 16, color: '#FFFFFF' },
  actionTitle: { ...type.subtitle, color: palette.ink, flex: 1 },
  actionMin: { fontFamily: 'Fraunces_700Bold', fontSize: 15, color: palette.skyDeep },
  packHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  packCount: { fontFamily: 'Fraunces_700Bold', fontSize: 16, color: palette.indigo },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  checkBox: { width: 28, height: 28, borderRadius: 9, borderWidth: 2, borderColor: palette.indigo, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.surface },
  checkBoxDone: { backgroundColor: palette.mintDeep, borderColor: palette.mintDeep },
  checkText: { ...type.body, color: palette.ink, flex: 1 },
  checkTextDone: { color: palette.inkLight, textDecorationLine: 'line-through' },
  doneNote: { ...type.bodyStrong, color: palette.mintDeep },
  gap: { height: 12 },
  disclaimer: { ...type.caption, color: palette.inkLight, lineHeight: 18 },
});
