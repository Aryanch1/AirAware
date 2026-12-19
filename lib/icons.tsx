import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { palette } from './theme';
/**
 * AirAware mark: rising bubbles over a soft wave on deep indigo, the
 * sky arc sweeping with fill 0..1 (the ventilation score).
 */
export function AirMark({ size = 56, fill = 0.6 }: { size?: number; fill?: number }) {
  const r = 26; const c = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Circle cx={32} cy={32} r={30} fill={palette.indigo} />
      <Circle cx={32} cy={32} r={r} stroke="rgba(224,242,254,0.28)" strokeWidth={3} fill="none" />
      <Circle cx={32} cy={32} r={r} stroke={palette.sky} strokeWidth={3} fill="none"
        strokeDasharray={String(c)} strokeDashoffset={String(c * (1 - Math.max(0, Math.min(1, fill))))}
        strokeLinecap="round" transform="rotate(-90 32 32)" />
      <Path d="M14 44 C 22 38, 28 48, 36 42 C 42 38, 47 42, 51 39" stroke={palette.mint} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <Circle cx={24} cy={34} r={4.5} fill="none" stroke="#E0F2FE" strokeWidth={2.5} />
      <Circle cx={35} cy={26} r={3.4} fill="none" stroke="#E0F2FE" strokeWidth={2.5} />
      <Circle cx={43} cy={18} r={2.6} fill={palette.sky} />
    </Svg>
  );
}
/** Backwards compatible alias for shared screens (welcome). */
export const LoopMark = AirMark;
