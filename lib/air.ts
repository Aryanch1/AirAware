import type { Activity, AirBand, AirFeel, RoomInput, RoomType, Ventilation } from './types';

/**
 * AirAware air engine: a transparent, on-device estimate.
 *
 * Model: a simple steady-state CO2 balance. Each resting person adds
 * roughly 18 litres of CO2 per hour (exercise adds more). Ventilation
 * replaces room air at an approximate air-changes-per-hour rate for
 * the chosen setup. Estimated CO2 = outdoor baseline (420 ppm) plus
 * generation divided by airflow. The ventilation score maps that
 * estimate onto 0 to 100, then small honest adjustments apply for
 * cooking or cleaning activity and for how the air feels to the user.
 *
 * This is general guidance, not a measurement and not medical advice.
 * A real CO2 monitor beats an estimate.
 */

export const OUTDOOR_PPM = 420;
const CEILING_M = 2.7;

/** Approximate air changes per hour for each ventilation setup. */
export const ACH: Record<Ventilation, number> = {
  closed: 0.3, cracked: 1.2, open: 3.5, fan: 4.5, hvac: 2.0,
};

/** Extra CO2 generation multiplier per activity. */
const ACTIVITY_FACTOR: Record<Activity, number> = {
  none: 1, cooking: 1.4, cleaning: 1.2, exercise: 2.2, candles: 1.15,
};

/** Score adjustment for activity side effects (steam, sprays, smoke). */
const ACTIVITY_PENALTY: Record<Activity, number> = {
  none: 0, cooking: 8, cleaning: 7, exercise: 3, candles: 6,
};

/** Score adjustment for how the air feels: your nose is data too. */
const FEEL_ADJUST: Record<AirFeel, number> = {
  fresh: 4, fine: 0, stuffy: -8, verystuffy: -16,
};

export const CHECKLISTS: Record<RoomType, string[]> = {
  bedroom: ['Open a window before bed', 'Door cracked for airflow', 'Fan pointed out or across', 'Laundry and damp towels out', 'Dust vents and fan blades'],
  living: ['Open windows on two sides if you can', 'Fan moving air toward a window', 'Candles out or near a window', 'Vacuum soft furnishings', 'Plants watered, no mouldy pots'],
  classroom: ['Windows open between lessons', 'Door open during breaks', 'Fan or vent running', 'Everyone steps out for a break', 'Bins emptied, boards wiped'],
  office: ['Window or vent open', 'Fan on low, aimed across desks', 'Break outside every hour', 'Printer away from desks', 'Bins emptied daily'],
  kitchen: ['Range hood or exhaust fan on', 'Window open while cooking', 'Back burners under the hood', 'Lids on pots', 'Wipe spills, bin food scraps'],
};

export interface AirAction { id: string; title: string; detail: string; minutes: number | null; }
export interface AirReport {
  /** Ventilation score, 0 (very poor) to 100 (fresh). */
  score: number;
  band: AirBand;
  /** Estimated CO2 in ppm, rounded to the nearest 10. Estimate only. */
  estimatedPpm: number;
  ppmBand: string;
  volumeM3: number;
  perPersonM3: number;
  ach: number;
  openWindowMin: number;
  breakEveryMin: number;
  headline: string;
  summary: string;
  actions: AirAction[];
  checklist: string[];
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** Piecewise score from estimated ppm: 600 ppm is great, 2000 is poor. */
export function scoreFromPpm(ppm: number): number {
  const points: [number, number][] = [
    [420, 98], [600, 94], [800, 86], [1000, 74], [1400, 54], [2000, 34], [3000, 16], [5000, 6],
  ];
  if (ppm <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i - 1];
    const [x2, y2] = points[i];
    if (ppm <= x2) return y1 + ((y2 - y1) * (ppm - x1)) / (x2 - x1);
  }
  return 4;
}

export function bandForScore(score: number): AirBand {
  if (score >= 85) return 'fresh';
  if (score >= 70) return 'good';
  if (score >= 50) return 'stuffy';
  if (score >= 30) return 'poor';
  return 'verypoor';
}

export function ppmBandLabel(ppm: number): string {
  if (ppm <= 700) return 'around 420 to 700 ppm, like fresh outdoor air';
  if (ppm <= 1000) return 'around 700 to 1,000 ppm, typical well aired room';
  if (ppm <= 1400) return 'around 1,000 to 1,400 ppm, getting stuffy';
  if (ppm <= 2000) return 'around 1,400 to 2,000 ppm, stale air building up';
  return 'above about 2,000 ppm, very stale. Air it out now';
}

export function estimateAir(input: RoomInput): AirReport {
  const sizeSqm = clamp(Math.round(input.sizeSqm) || 12, 4, 400);
  const people = clamp(Math.round(input.people) || 1, 1, 80);
  const windows = clamp(Math.round(input.windows) || 0, 0, 12);
  const volumeM3 = sizeSqm * CEILING_M;
  const perPersonM3 = volumeM3 / people;
  let ach = ACH[input.ventilation];
  // More open windows help; no windows at all caps what opening can do.
  if (input.ventilation === 'open' || input.ventilation === 'cracked') {
    ach *= windows === 0 ? 0.4 : windows === 1 ? 1 : 1.45;
  }
  if (input.ventilation === 'fan' && windows > 0) ach *= 1.2;

  const generationLitresPerHour = people * 18 * ACTIVITY_FACTOR[input.activity];
  const airflowLitresPerHour = ach * volumeM3 * 1000;
  const estimatedPpmRaw = OUTDOOR_PPM + (generationLitresPerHour / airflowLitresPerHour) * 1_000_000;
  const estimatedPpm = Math.round(clamp(estimatedPpmRaw, OUTDOOR_PPM, 6000) / 10) * 10;

  let score = scoreFromPpm(estimatedPpmRaw);
  score -= ACTIVITY_PENALTY[input.activity];
  score += FEEL_ADJUST[input.feel];
  // Long occupancy in a closed room slowly worsens things.
  if (input.ventilation === 'closed' && input.occupiedMin > 60) {
    score -= Math.min(10, (input.occupiedMin - 60) / 30);
  }
  score = Math.round(clamp(score, 2, 99));
  const band = bandForScore(score);

  const openWindowMin = score >= 85 ? 5 : score >= 70 ? 10 : score >= 50 ? 15 : score >= 30 ? 20 : 30;
  const breakEveryMin = score >= 85 ? 60 : score >= 70 ? 50 : score >= 50 ? 40 : 25;

  const actions: AirAction[] = [];
  if (input.ventilation === 'closed' || input.ventilation === 'cracked') {
    actions.push({
      id: 'open', title: 'Open windows wide for ' + openWindowMin + ' minutes',
      detail: windows === 0
        ? 'No windows here, so open the door to a aired space and run a fan pointing out of the doorway.'
        : 'A short wide opening swaps the air far faster than a crack left all day. Cross breeze through a second window or door is best.',
      minutes: openWindowMin,
    });
  } else {
    actions.push({
      id: 'keep', title: 'Keep the air moving',
      detail: 'Your setup is already exchanging air. A ' + openWindowMin + ' minute wide opening still helps after cooking, cleaning or a crowded stretch.',
      minutes: openWindowMin,
    });
  }
  if (input.activity === 'cooking') {
    actions.push({ id: 'hood', title: 'Run the range hood or exhaust fan', detail: 'Use back burners under the hood, keep lids on pots, and leave the fan on 15 minutes after cooking.', minutes: 15 });
  }
  if (input.activity === 'cleaning') {
    actions.push({ id: 'spray', title: 'Air out cleaning sprays', detail: 'Open a window while you clean and for 15 minutes after. Spray onto the cloth, not into the air.', minutes: 15 });
  }
  if (input.activity === 'candles') {
    actions.push({ id: 'candles', title: 'Give candles a window', detail: 'Burn candles near an open window, trim wicks, and put them out if the air feels heavy.', minutes: null });
  }
  if (people >= 6) {
    actions.push({ id: 'crowd', title: 'Thin the crowd or split the room', detail: people + ' people in about ' + sizeSqm + ' square metres is a lot of breath for one room. A second space or staggered breaks help more than any gadget.', minutes: null });
  }
  actions.push({
    id: 'break', title: 'Fresh air break every ' + breakEveryMin + ' minutes',
    detail: 'Step outside or to an open window for two minutes. Short breaks reset both the room and your head.',
    minutes: breakEveryMin,
  });
  actions.push({
    id: 'fan', title: 'Point a fan out of a window',
    detail: 'A fan blowing out pulls stale air with it and draws fresh air in from doors and gaps. It beats a fan just stirring the same air.',
    minutes: null,
  });

  const headline = band === 'fresh' ? 'This room can breathe.'
    : band === 'good' ? 'Good air, keep it moving.'
    : band === 'stuffy' ? 'Getting stuffy in here.'
    : band === 'poor' ? 'Stale air is winning.'
    : 'Air this room out now.';
  const summary = 'Estimated freshness for ' + people + (people === 1 ? ' person' : ' people')
    + ' in about ' + sizeSqm + ' square metres: score ' + score + ' of 100, CO2 estimate '
    + ppmBandLabel(estimatedPpm) + '. Estimate only, not a measurement.';

  return {
    score, band, estimatedPpm, ppmBand: ppmBandLabel(estimatedPpm),
    volumeM3: Math.round(volumeM3), perPersonM3: Math.round(perPersonM3 * 10) / 10,
    ach: Math.round(ach * 10) / 10, openWindowMin, breakEveryMin,
    headline, summary, actions, checklist: CHECKLISTS[input.roomType],
  };
}
