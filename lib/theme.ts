import { useWindowDimensions } from 'react-native';
/**
 * AirAware design tokens.
 * Identity: "breathing room". Soft sky and lavender aurora gradient,
 * deep indigo #2B2D6E primary, sky #38BDF8 accent, mint highlight.
 * Display face Fraunces 700 via @expo-google-fonts/fraunces, a family
 * not used by the previous app, which used a geometric sans.
 * Deliberately unlike the previous app (cream paper, deep green and coral,
 * bottom dock, transit route list): AirAware uses top segmented tabs,
 * a big circular air dial hero, room cards as soft stacked sheets,
 * and rising bubbles as its refresh motif.
 */
export const palette = {
  indigo: '#2B2D6E', indigoDeep: '#1B1D4D', indigoSoft: '#E1E4FA',
  sky: '#38BDF8', skyDeep: '#0369A1', skySoft: '#E0F2FE',
  mint: '#2DD4A8', mintDeep: '#047857', mintSoft: '#D7F7EC',
  lavender: '#C7C9F5', ground: '#EEF4FF', groundDeep: '#DCE9FB',
  surface: '#FFFFFF', surfaceSoft: '#F4F8FF',
  ink: '#1E2049', inkSoft: '#4A4E7A', inkLight: '#7C80A8',
  body: '#33365E', muted: '#C9D6F2', line: 'rgba(43, 45, 110, 0.18)',
  ok: '#047857', okSoft: '#D7F7EC', warn: '#B45309', warnSoft: '#FEF3C7',
  error: '#B91C1C', errorSoft: '#FDE3E3', success: '#047857', successSoft: '#D7F7EC',
  glass: 'rgba(255, 255, 255, 0.78)', glassStrong: 'rgba(255, 255, 255, 0.95)',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 10, md: 16, card: 30, sheet: 38, pill: 999, input: 16 } as const;
export const font = { display: 'Fraunces_700Bold', displayHeavy: 'Fraunces_700Bold', bold: 'Fraunces_700Bold' } as const;
export const type = {
  display: { fontFamily: font.display, fontSize: 36, lineHeight: 40, letterSpacing: -0.3 },
  displayWide: { fontFamily: font.display, fontSize: 50, lineHeight: 55, letterSpacing: -0.5 },
  dialNumber: { fontFamily: font.display, fontSize: 64, lineHeight: 68, letterSpacing: -1 },
  title: { fontFamily: font.display, fontSize: 23, lineHeight: 29, letterSpacing: -0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.2 },
} as const;
export const shadows = {
  card: { shadowColor: '#2B2D6E', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 24, elevation: 6 },
  glow: { shadowColor: '#38BDF8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#2B2D6E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; display: typeof type.display | typeof type.displayWide; }
/** Breakpoints cover 360/390/430 phones, 600 foldable folded, 840 tablet/unfolded, 1024 and 1440 desktop. */
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 2, twoPane: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 640, pad: 24, columns: 3, twoPane: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1000, pad: 30, columns: 4, twoPane: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1120, pad: 36, columns: 4, twoPane: true, display: type.displayWide };
}
