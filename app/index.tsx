import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AirDial, BandPill, Chip, Field, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, SheetCard, Stepper } from '@/components/ui';
import { estimateAir } from '@/lib/air';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { ACTIVITIES, DISCLAIMER, FEELS, ROOM_LABEL, ROOM_TYPES, VENTILATION } from '@/lib/types';

export default function AirScreen() {
  const router = useRouter();
  const { input, setInput, saveRoom, recordHistory, reuseNote, reuseTick } = useApp();
  const r = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const report = useMemo(() => estimateAir(input), [input]);
  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 900);
  };
  const room = input.roomName.trim() || ROOM_LABEL[input.roomType];

  return (
    <Screen eyebrow="AIRAWARE · AIR CHECK" title="Can this room breathe?" sub="Pick the room, the people and the windows. The dial estimates freshness and turns it into a simple plan."
      refreshing={refreshing} onRefresh={refresh}>
      {reuseNote && reuseTick > 0 ? (
        <View style={styles.reuseBanner}><Text style={styles.reuseText}>Loaded: {reuseNote}. The dial below now uses it.</Text></View>
      ) : null}

      <View style={r.twoPane ? styles.twoPane : styles.stack}>
        <View style={r.twoPane ? styles.pane : undefined}>
          <Rise index={0}>
            <GlassCard>
              <AirDial score={report.score} band={report.band} size={r.twoPane ? 260 : 230} />
              <View style={styles.heroRow}>
                <BandPill band={report.band} />
                <Text style={styles.ppm}>CO2 estimate {report.ppmBand}</Text>
              </View>
              <Text style={styles.headline}>{report.headline}</Text>
              <Text style={styles.heroSub}>{report.summary}</Text>
            </GlassCard>
          </Rise>

          <Rise index={1}>
            <SheetCard>
              <Field label="Room name (optional)" placeholder="Classroom 4, home office, nursery…" value={input.roomName}
                onChangeText={(v) => setInput({ roomName: v })} autoCapitalize="words" />
              <Text style={styles.fieldLabel}>ROOM TYPE</Text>
              <View style={styles.chipRow}>
                {ROOM_TYPES.map((t) => (
                  <Chip key={t.id} label={t.label} icon={t.icon} selected={input.roomType === t.id}
                    onPress={() => setInput({ roomType: t.id })} />
                ))}
              </View>
              <View style={styles.stepperRow}>
                <Stepper label="ROOM SIZE" value={input.sizeSqm} unit="m²" step={2} min={4} max={200}
                  onChange={(v) => setInput({ sizeSqm: v })} />
                <Stepper label="PEOPLE" value={input.people} unit="people" step={1} min={1} max={60}
                  onChange={(v) => setInput({ people: v })} />
              </View>
              <View style={styles.stepperRow}>
                <Stepper label="WINDOWS" value={input.windows} unit="windows" step={1} min={0} max={12}
                  onChange={(v) => setInput({ windows: v })} />
                <Stepper label="TIME IN ROOM" value={input.occupiedMin} unit="min" step={15} min={0} max={720}
                  onChange={(v) => setInput({ occupiedMin: v })} />
              </View>
            </SheetCard>
          </Rise>
        </View>

        <View style={r.twoPane ? styles.pane : undefined}>
          <Rise index={2}>
            <SheetCard>
              <Text style={styles.fieldLabel}>WINDOWS AND VENTILATION</Text>
              <View style={styles.chipRow}>
                {VENTILATION.map((v) => (
                  <Chip key={v.id} label={v.label} icon={v.icon} selected={input.ventilation === v.id}
                    onPress={() => setInput({ ventilation: v.id })} />
                ))}
              </View>
              <Text style={styles.fieldLabel}>WHAT IS HAPPENING?</Text>
              <View style={styles.chipRow}>
                {ACTIVITIES.map((a) => (
                  <Chip key={a.id} label={a.label} icon={a.icon} selected={input.activity === a.id}
                    onPress={() => setInput({ activity: a.id })} />
                ))}
              </View>
              <Text style={styles.fieldLabel}>HOW DOES THE AIR FEEL?</Text>
              <View style={styles.chipRow}>
                {FEELS.map((f) => (
                  <Chip key={f.id} label={f.label} selected={input.feel === f.id}
                    onPress={() => setInput({ feel: f.id })} />
                ))}
              </View>
            </SheetCard>
          </Rise>

          <Rise index={3}>
            <PrimaryButton label="See my action plan" tone="sky" onPress={() => {
              recordHistory('Air check: ' + room + ', score ' + report.score, 'check', input);
              router.replace('/plan');
            }} />
            <View style={styles.gap} />
            <GhostButton label="Save this room" onPress={() => {
              const saved = saveRoom();
              recordHistory('Saved room ' + saved.roomName, 'room', input);
              setSavedNote('Saved ' + saved.roomName + '. Find it any time in Rooms.');
            }} />
            {savedNote ? <Text style={styles.savedNote}>{savedNote}</Text> : null}
          </Rise>
        </View>
      </View>

      <SectionTitle>How the dial works</SectionTitle>
      <Text style={styles.body}>
        People breathe out CO2. The dial balances how many people are in how much space against how fast
        your windows, fan or HVAC swap the air, then adjusts for cooking, cleaning and how stuffy it feels.
        It is an estimate to guide simple actions, never a measurement.
      </Text>
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  stack: { gap: 16 },
  twoPane: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
  pane: { flex: 1, gap: 16, minWidth: 0 },
  reuseBanner: { backgroundColor: palette.mintSoft, borderRadius: 18, padding: 14 },
  reuseText: { ...type.bodyStrong, color: palette.mintDeep },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'center' },
  ppm: { ...type.bodyStrong, color: palette.inkSoft, flexShrink: 1 },
  headline: { ...type.title, color: palette.ink, textAlign: 'center' },
  heroSub: { ...type.body, color: palette.inkSoft, textAlign: 'center' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fieldLabel: { ...type.label, color: palette.inkSoft, marginTop: 4 },
  stepperRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gap: { height: 12 },
  savedNote: { ...type.bodyStrong, color: palette.mintDeep, marginTop: 10 },
  body: { ...type.body, color: palette.body },
  disclaimer: { ...type.caption, color: palette.inkLight, lineHeight: 18 },
});
