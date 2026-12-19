import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AirDial, BandPill, GhostButton, GlassCard, Rise, Screen, SectionTitle, SheetCard } from '@/components/ui';
import { estimateAir } from '@/lib/air';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { ACTIVITY_LABEL, DISCLAIMER, FEEL_LABEL, ROOM_LABEL, VENT_LABEL } from '@/lib/types';

export default function DetailScreen() {
  const router = useRouter();
  const { input } = useApp();
  const report = useMemo(() => estimateAir(input), [input]);
  const room = input.roomName.trim() || ROOM_LABEL[input.roomType];
  const rows: [string, string][] = [
    ['Room', room + ' (' + ROOM_LABEL[input.roomType] + ')'],
    ['Floor area', input.sizeSqm + ' square metres'],
    ['Room volume', 'about ' + report.volumeM3 + ' cubic metres'],
    ['People', String(input.people)],
    ['Space per person', 'about ' + report.perPersonM3 + ' cubic metres'],
    ['Windows', String(input.windows)],
    ['Ventilation', VENT_LABEL[input.ventilation]],
    ['Air changes', 'about ' + report.ach + ' per hour (estimate)'],
    ['Activity', ACTIVITY_LABEL[input.activity]],
    ['Air feels', FEEL_LABEL[input.feel]],
    ['Time in room', input.occupiedMin + ' minutes'],
    ['CO2 estimate', report.ppmBand],
    ['Open windows wide', report.openWindowMin + ' minutes'],
    ['Fresh air break', 'every ' + report.breakEveryMin + ' minutes'],
  ];

  return (
    <Screen eyebrow="AIRAWARE · ROOM DETAIL" title="Behind the dial." sub="Every number the estimate used, in plain sight. Estimates, not measurements.">
      <Rise index={0}>
        <GlassCard>
          <AirDial score={report.score} band={report.band} size={200} />
          <View style={styles.centre}><BandPill band={report.band} /></View>
          <Text style={styles.headline}>{report.headline}</Text>
          <Text style={styles.body}>{report.summary}</Text>
        </GlassCard>
      </Rise>

      <SectionTitle>The inputs and the estimate</SectionTitle>
      <Rise index={1}>
        <SheetCard>
          {rows.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.rowLabel}>{label}</Text>
              <Text style={styles.rowValue}>{value}</Text>
            </View>
          ))}
        </SheetCard>
      </Rise>

      <SectionTitle>What would move the score most?</SectionTitle>
      <Rise index={2}>
        <SheetCard>
          {report.actions.slice(0, 3).map((a) => (
            <Text key={a.id} style={styles.body}>· {a.title}. {a.detail}</Text>
          ))}
        </SheetCard>
      </Rise>

      <GhostButton label="Back to action plan" onPress={() => router.replace('/plan')} />
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  centre: { alignItems: 'center' },
  headline: { ...type.title, color: palette.ink, textAlign: 'center' },
  body: { ...type.body, color: palette.body },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 14, paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: palette.line },
  rowLabel: { ...type.caption, color: palette.inkSoft, textTransform: 'uppercase' },
  rowValue: { ...type.bodyStrong, color: palette.ink, flexShrink: 1, textAlign: 'right' },
  disclaimer: { ...type.caption, color: palette.inkLight, lineHeight: 18 },
});
