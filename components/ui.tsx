import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { AirMark } from '@/lib/icons';
import { palette, radii, shadows, type, useResponsive } from '@/lib/theme';
import { BAND_LABEL, type AirBand } from '@/lib/types';

/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard plate on Android. */
export function GlassCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={36} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
/** Soft stacked sheet: a white sheet resting on a lavender under-sheet. */
export function SheetCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={styles.sheetWrap}>
      <View style={styles.sheetUnder} />
      <View style={[styles.sheetCard, shadows.float, style]}>{children}</View>
    </View>
  );
}
export function PrimaryButton({ label, onPress, disabled, tone = 'indigo' }: { label: string; onPress: () => void; disabled?: boolean; tone?: 'indigo' | 'sky' }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const colors = tone === 'sky' ? [palette.sky, '#0284C7'] as const : [palette.indigo, '#4F52B8'] as const;
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button">
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.primaryButton, tone === 'sky' ? shadows.glow : shadows.card]}>
          <Text style={styles.primaryButtonText}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        accessibilityRole="button" style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, icon, selected, onPress }: { label: string; icon?: string; selected: boolean; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { scale.value = withSpring(1.12, { damping: 8, stiffness: 400 }, () => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }); }); void Haptics.selectionAsync(); onPress(); }}
        accessibilityRole="button" accessibilityState={{ selected }}
        style={[styles.chip, selected ? styles.chipSelected : styles.chipPlain]}>
        {icon ? <Ionicons name={icon as never} size={17} color={selected ? '#FFFFFF' : palette.indigo} /> : null}
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextPlain]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={palette.inkLight} style={styles.fieldInput} {...props} />
    </View>
  );
}
/** Stepper with circular buttons and a big quiet number. */
export function Stepper({ label, value, unit, step = 1, min = 0, max = 100, onChange }: {
  label: string; value: number; unit: string; step?: number; min?: number; max?: number; onChange: (v: number) => void;
}) {
  const bump = (d: number) => { void Haptics.selectionAsync(); onChange(Math.max(min, Math.min(max, value + d))); };
  return (
    <View style={styles.stepperWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.stepperRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={'Less ' + label} onPress={() => bump(-step)} style={styles.stepBtn}>
          <Ionicons name="remove" size={20} color={palette.indigo} />
        </Pressable>
        <Text style={styles.stepValue}>{value}<Text style={styles.stepUnit}> {unit}</Text></Text>
        <Pressable accessibilityRole="button" accessibilityLabel={'More ' + label} onPress={() => bump(step)} style={styles.stepBtn}>
          <Ionicons name="add" size={20} color={palette.indigo} />
        </Pressable>
      </View>
    </View>
  );
}
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function Badge({ label, tone = 'demo' }: { label: string; tone?: 'demo' | 'live' }) {
  return <View style={[styles.badge, tone === 'live' ? styles.badgeLive : styles.badgeDemo]}><Text style={styles.badgeText}>{label}</Text></View>;
}
const BAND_STYLE: Record<AirBand, { bg: string; fg: string; icon: string }> = {
  fresh: { bg: palette.mintSoft, fg: palette.mintDeep, icon: 'leaf' },
  good: { bg: palette.skySoft, fg: palette.skyDeep, icon: 'partly-sunny' },
  stuffy: { bg: palette.warnSoft, fg: palette.warn, icon: 'cloud' },
  poor: { bg: '#FDE8D7', fg: '#9A3412', icon: 'cloudy' },
  verypoor: { bg: palette.errorSoft, fg: palette.error, icon: 'alert-circle' },
};
export function BandPill({ band }: { band: AirBand }) {
  const s = BAND_STYLE[band];
  return (
    <View style={[styles.bandPill, { backgroundColor: s.bg }]}>
      <Ionicons name={s.icon as never} size={16} color={s.fg} />
      <Text style={[styles.bandText, { color: s.fg }]}>{BAND_LABEL[band]} air</Text>
    </View>
  );
}
/** Staggered spring entrance for cards and rows. */
export function Rise({ index = 0, children, style }: { index?: number; children: React.ReactNode; style?: ViewStyle }) {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withDelay(index * 70, withSpring(1, { damping: 16, stiffness: 180 })); }, [index, t]);
  const animated = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 18 }] }));
  return <Animated.View style={[animated, style]}>{children}</Animated.View>;
}
/**
 * Big circular air dial: an SVG ring sweeping with the ventilation
 * score, the score itself in huge Fraunces type at the centre.
 */
export function AirDial({ score, band, size = 230 }: { score: number; band: AirBand; size?: number }) {
  const stroke = 16;
  const r = (size - stroke) / 2 - 6;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, score / 100));
  const ringColor = band === 'fresh' ? palette.mint : band === 'good' ? palette.sky
    : band === 'stuffy' ? '#F59E0B' : band === 'poor' ? '#EA580C' : palette.error;
  const breathe = useSharedValue(1);
  useEffect(() => {
    breathe.value = withRepeat(withTiming(1.025, { duration: 2600 }), -1, true);
  }, [breathe]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: breathe.value }] }));
  return (
    <Animated.View style={[styles.dialWrap, animated, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={palette.indigoSoft} strokeWidth={stroke} fill="rgba(255,255,255,0.55)" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={ringColor} strokeWidth={stroke} fill="none"
          strokeDasharray={String(c)} strokeDashoffset={String(c * (1 - frac))}
          strokeLinecap="round" transform={'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')'} />
      </Svg>
      <View style={styles.dialCentre}>
        <Text style={styles.dialLabel}>VENTILATION SCORE</Text>
        <Text style={styles.dialNumber}>{score}</Text>
        <Text style={styles.dialOf}>of 100</Text>
      </View>
    </Animated.View>
  );
}
/**
 * Custom refresh motif: three glass bubbles rise and swell. On web
 * the header button triggers it; native pull uses the same control
 * through RefreshControl tint.
 */
export function BubbleRefresh({ active, onPress }: { active: boolean; onPress?: () => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (active) t.value = withRepeat(withTiming(1, { duration: 1100 }), -1, false);
    else t.value = withSpring(0.35, { damping: 14, stiffness: 160 });
  }, [active, t]);
  const b1 = useAnimatedStyle(() => ({ transform: [{ translateY: 8 - t.value * 16 }, { scale: 0.7 + t.value * 0.4 }], opacity: 0.45 + t.value * 0.55 }));
  const b2 = useAnimatedStyle(() => ({ transform: [{ translateY: 10 - ((t.value + 0.35) % 1) * 18 }, { scale: 0.6 + ((t.value + 0.35) % 1) * 0.45 }], opacity: 0.4 + ((t.value + 0.35) % 1) * 0.6 }));
  const b3 = useAnimatedStyle(() => ({ transform: [{ translateY: 9 - ((t.value + 0.65) % 1) * 15 }, { scale: 0.65 + ((t.value + 0.65) % 1) * 0.4 }], opacity: 0.4 + ((t.value + 0.65) % 1) * 0.6 }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Refresh air check" style={styles.refreshBtn}>
      <View style={styles.refreshWell}>
        <Animated.View style={[styles.bubble, styles.bubbleA, b1]} />
        <Animated.View style={[styles.bubble, styles.bubbleB, b2]} />
        <Animated.View style={[styles.bubble, styles.bubbleC, b3]} />
      </View>
    </Pressable>
  );
}
const TABS: { href: string; label: string; icon: string }[] = [
  { href: '/', label: 'Air', icon: 'leaf' },
  { href: '/plan', label: 'Plan', icon: 'list' },
  { href: '/coach', label: 'Coach', icon: 'chatbubbles' },
  { href: '/history', label: 'Rooms', icon: 'home' },
];
/** Top segmented tabs in a frosted pill track. No bottom dock. */
export function TopTabs() {
  const router = useRouter(); const pathname = usePathname();
  return (
    <View style={styles.tabTrack}>
      {TABS.map((t) => {
        const active = pathname === t.href || (t.href === '/' && pathname === '/index');
        return (
          <Pressable key={t.href} accessibilityRole="button" accessibilityState={{ selected: active }}
            onPress={() => { void Haptics.selectionAsync(); router.replace(t.href as never); }}
            style={[styles.tab, active ? styles.tabActive : null]}>
            <Ionicons name={t.icon as never} size={17} color={active ? '#FFFFFF' : palette.indigo} />
            <Text style={[styles.tabText, active ? styles.tabTextActive : null]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
/** Aurora screen: sky to lavender gradient, header, top segmented tabs. */
export function Screen({ eyebrow, title, sub, children, refreshing, onRefresh, hideTabs }: {
  eyebrow: string; title: string; sub?: string; children: React.ReactNode;
  refreshing?: boolean; onRefresh?: () => void; hideTabs?: boolean;
}) {
  const insets = useSafeAreaInsets(); const r = useResponsive(); const router = useRouter();
  return (
    <LinearGradient colors={['#DCEEFF', '#E7E6FB', '#D9F7EC']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 14, paddingHorizontal: r.pad }]}>
        <View style={[styles.headerInner, { maxWidth: r.contentMaxWidth }]}>
          <View style={styles.headerRow}>
            <AirMark size={46} fill={0.7} />
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>{eyebrow}</Text>
              <Text style={[r.display, styles.headerTitle]}>{title}</Text>
            </View>
            {onRefresh ? <BubbleRefresh active={!!refreshing} onPress={onRefresh} /> : null}
            <Pressable accessibilityRole="button" accessibilityLabel="Settings"
              onPress={() => router.replace('/settings' as never)} style={styles.gearBtn}>
              <Ionicons name="settings-outline" size={21} color={palette.indigo} />
            </Pressable>
          </View>
          {sub ? <Text style={styles.headerSub}>{sub}</Text> : null}
          {hideTabs ? null : <TopTabs />}
        </View>
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: r.pad, paddingBottom: 34 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={palette.indigo} colors={[palette.indigo, palette.sky]} /> : undefined}>
        <View style={{ maxWidth: r.contentMaxWidth, width: '100%', alignSelf: 'center', gap: 16 }}>{children}</View>
      </ScrollView>
    </LinearGradient>
  );
}
/** Shared shell for settings. */
export function ScreenShell({ children }: { children: React.ReactNode }) {
  return (
    <LinearGradient colors={['#DCEEFF', '#E7E6FB', '#D9F7EC']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      {children}
    </LinearGradient>
  );
}
/** Settings header, same breathing room identity, tabs below it. */
export function HubHeader({ title }: { title: string; current?: string }) {
  return (
    <View style={styles.hubHeader}>
      <Text style={styles.eyebrow}>AIRAWARE</Text>
      <Text style={[type.title, styles.headerTitle]}>{title}</Text>
      <TopTabs />
    </View>
  );
}
/** Animated loading dots for buttons and coach waits. */
export function BouncingDots() {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withRepeat(withTiming(1, { duration: 600 }), -1, true); }, [t]);
  const animated = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.65, transform: [{ translateY: -t.value * 4 }] }));
  return (
    <View style={styles.dots}>
      {[0, 1, 2].map((i) => <Animated.View key={i} style={[styles.dot, animated]} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  header: { paddingBottom: 6 },
  headerInner: { width: '100%', alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  eyebrow: { ...type.label, color: palette.skyDeep, marginBottom: 4 },
  headerTitle: { color: palette.ink },
  headerSub: { ...type.body, color: palette.inkSoft, marginTop: 8, maxWidth: 560 },
  body: { paddingTop: 14 },
  gearBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: palette.glassStrong, borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center' },
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.card },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)' },
  glassInner: { padding: 20, gap: 10 },
  sheetWrap: { position: 'relative' },
  sheetUnder: { position: 'absolute', left: 10, right: 10, bottom: -8, top: 14, borderRadius: radii.card, backgroundColor: palette.lavender, opacity: 0.55 },
  sheetCard: { backgroundColor: palette.surface, borderRadius: radii.card, borderWidth: 1, borderColor: palette.line, padding: 20, gap: 10 },
  primaryButton: { minHeight: 56, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },
  primaryButtonText: { fontFamily: 'Fraunces_700Bold', fontSize: 16, color: '#FFFFFF' },
  ghostButton: { minHeight: 52, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, backgroundColor: palette.glassStrong, borderWidth: 1.5, borderColor: palette.line },
  ghostButtonText: { fontWeight: '700', fontSize: 15, color: palette.indigo },
  chip: { minHeight: 46, borderRadius: radii.pill, paddingHorizontal: 16, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  chipPlain: { backgroundColor: palette.surface, borderColor: palette.line },
  chipSelected: { backgroundColor: palette.indigo, borderColor: palette.indigo },
  chipText: { fontWeight: '700', fontSize: 14 },
  chipTextPlain: { color: palette.indigo },
  chipTextSelected: { color: '#FFFFFF' },
  fieldWrap: { gap: 6 },
  fieldLabel: { ...type.label, color: palette.inkSoft },
  fieldInput: { minHeight: 54, borderRadius: radii.input, borderWidth: 1.5, borderColor: palette.line, backgroundColor: palette.surface, paddingHorizontal: 14, fontSize: 16, color: palette.ink },
  stepperWrap: { gap: 6, flex: 1, minWidth: 140 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: palette.surface, borderWidth: 1.5, borderColor: palette.line, borderRadius: radii.input, paddingHorizontal: 8, minHeight: 54 },
  stepBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: palette.skySoft, alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontFamily: 'Fraunces_700Bold', fontSize: 22, color: palette.ink },
  stepUnit: { fontFamily: 'Fraunces_700Bold', fontSize: 13, color: palette.inkSoft },
  sectionTitle: { ...type.title, color: palette.ink, marginTop: 8 },
  badge: { alignSelf: 'flex-start', borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 4 },
  badgeDemo: { backgroundColor: palette.skySoft },
  badgeLive: { backgroundColor: palette.okSoft },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: palette.indigoDeep },
  bandPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: radii.pill, paddingHorizontal: 14, paddingVertical: 8 },
  bandText: { fontFamily: 'Fraunces_700Bold', fontSize: 14, letterSpacing: 0.4 },
  dialWrap: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  dialCentre: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  dialLabel: { ...type.label, color: palette.skyDeep },
  dialNumber: { ...type.dialNumber, color: palette.ink },
  dialOf: { ...type.caption, color: palette.inkLight },
  refreshBtn: { minWidth: 52, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  refreshWell: { width: 46, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.65)', borderWidth: 1, borderColor: palette.line, overflow: 'hidden' },
  bubble: { position: 'absolute', bottom: 4, borderRadius: 999, borderWidth: 1.5, borderColor: palette.sky, backgroundColor: 'rgba(56,189,248,0.22)' },
  bubbleA: { left: 7, width: 13, height: 13 },
  bubbleB: { left: 19, width: 10, height: 10, borderColor: palette.mint, backgroundColor: 'rgba(45,212,168,0.22)' },
  bubbleC: { left: 30, width: 8, height: 8, borderColor: palette.lavender, backgroundColor: 'rgba(199,201,245,0.35)' },
  tabTrack: { flexDirection: 'row', gap: 4, marginTop: 14, padding: 4, borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.72)', borderWidth: 1, borderColor: palette.line },
  tab: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', minHeight: 46, borderRadius: radii.pill, paddingHorizontal: 6 },
  tabActive: { backgroundColor: palette.indigo, ...shadows.float },
  tabText: { fontSize: 13, fontWeight: '700', color: palette.indigo },
  tabTextActive: { color: '#FFFFFF' },
  hubHeader: { paddingTop: 10, paddingBottom: 8 },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.sky },
});
