import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { GhostButton, Screen, SectionTitle, SheetCard } from '@/components/ui';
import { palette, type } from '@/lib/theme';
import { DISCLAIMER } from '@/lib/types';

const QA: [string, string][] = [
  ['How is the score worked out?', 'People breathe out CO2. The dial balances people and room size against how fast windows, a fan or HVAC swap the air, then adjusts for cooking, cleaning, candles and how stuffy the air feels. It is a transparent estimate, shown in full on the room detail screen.'],
  ['What do the bands mean?', 'Fresh and Good mean the room is exchanging air well. Stuffy means open windows wide for the minutes shown. Poor and Very poor mean air the room out now, thin the crowd if you can, and take fresh air breaks.'],
  ['Is the CO2 number a measurement?', 'No. It is an estimate from what you enter, given as a band. A real CO2 monitor beats an estimate, and AirAware is not a medical device and not medical advice.'],
  ['Does air conditioning count as fresh air?', 'Partly. AC cools and often recirculates the same air, so it helps comfort more than freshness. An open window or a fan blowing out still does the real air swap.'],
  ['How long should windows stay open?', 'A short wide opening beats a crack left all day. The plan sizes it to your score, usually 5 to 30 minutes, with a cross breeze through a second window or door when you can.'],
  ['Does the coach need internet?', 'No. The labelled DEMO coach runs on your device. When the Java backend is connected, the coach can answer live through it, with the Gemini key held server side only.'],
  ['Is my data saved?', 'Room selections start fresh every visit. Saved rooms and history stay on this device, and under your own account only when accounts are configured. No passwords are ever stored by the app itself.'],
];
export default function HelpScreen() {
  const router = useRouter();
  return (
    <Screen eyebrow="AIRAWARE · HELP" title="Plain answers." sub="How the dial, the bands, windows and the coach work.">
      {QA.map(([q, a]) => (
        <SheetCard key={q}>
          <Text style={styles.q}>{q}</Text>
          <Text style={styles.body}>{a}</Text>
        </SheetCard>
      ))}
      <SectionTitle>Good to know</SectionTitle>
      <Text style={styles.body}>{DISCLAIMER}</Text>
      <GhostButton label="Back to air check" onPress={() => router.replace('/')} />
    </Screen>
  );
}
const styles = StyleSheet.create({
  q: { ...type.subtitle, color: palette.indigoDeep },
  body: { ...type.body, color: palette.body },
});
