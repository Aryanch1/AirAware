import { estimateAir } from './air';
import { ACTIVITY_LABEL, BAND_LABEL, ROOM_LABEL, VENT_LABEL, type CoachKind, type CoachResult, type RoomInput } from './types';

/**
 * Labelled DEMO coach: honest rule based plain words built on device
 * from the same air estimate the app shows. The live route is the
 * Java backend (backend/) calling Gemini server side.
 */
export function demoCoach(kind: CoachKind, input: RoomInput, note: string): CoachResult {
  const report = estimateAir(input);
  const room = input.roomName.trim() || ('the ' + ROOM_LABEL[input.roomType].toLowerCase());
  let message: string;
  if (kind === 'message') {
    message = 'Hi everyone, quick fresh air reset for ' + room + '. The air feels '
      + BAND_LABEL[report.band].toLowerCase() + ' right now (ventilation score ' + report.score
      + ' of 100), so let us open the windows wide for ' + report.openWindowMin
      + ' minutes and take a two minute break. We will all think better after it. Thank you.';
  } else if (kind === 'checklist') {
    message = 'Room checklist for ' + room + ': ' + report.checklist.join(', ').toLowerCase()
      + '. Tick items off on the Plan screen as you do them, then recheck the dial.';
  } else {
    message = report.headline + ' ' + report.summary + ' First move: '
      + report.actions[0].title.toLowerCase() + '. Then a fresh air break every '
      + report.breakEveryMin + ' minutes while ' + input.people
      + (input.people === 1 ? ' person is' : ' people are') + ' in the room. Current setup: '
      + VENT_LABEL[input.ventilation].toLowerCase() + ', activity: '
      + ACTIVITY_LABEL[input.activity].toLowerCase() + '.';
  }
  const cleanNote = note.trim();
  if (cleanNote) message += '\n\n' + cleanNote;
  const tips = [
    'A short wide window opening beats a crack left open all day.',
    'A fan blowing out of a window pulls stale air with it.',
    'General guidance only, not medical advice. A real CO2 monitor beats an estimate.',
  ];
  return { message, tips, source: 'demo' };
}

export function demoAnswer(question: string, input: RoomInput): string {
  const q = question.toLowerCase();
  const report = estimateAir(input);
  if (q.includes('window') || q.includes('open')) {
    return 'For this room, open windows wide for about ' + report.openWindowMin
      + ' minutes, ideally with a door or second window open for a cross breeze. '
      + 'Then check how the air feels and recheck the dial.';
  }
  if (q.includes('co2') || q.includes('ppm') || q.includes('monitor')) {
    return 'The dial estimates CO2 at ' + report.ppmBand + ' from people, room size and ventilation. '
      + 'It is an estimate, not a measurement. A real CO2 monitor on the wall beats any estimate.';
  }
  if (q.includes('fan') || q.includes('ac') || q.includes('hvac')) {
    return 'A fan blowing out of a window is the strongest cheap move: it pulls stale air out and draws fresh air in. '
      + 'Air conditioning cools air but often recirculates it, so it does not replace fresh air on its own.';
  }
  if (q.includes('cook') || q.includes('clean') || q.includes('spray') || q.includes('candle')) {
    return 'Cooking, cleaning sprays and candles all add to the air. Run the exhaust fan or open a window during, '
      + 'and keep airing for about 15 minutes after. Spray onto the cloth, not into the air.';
  }
  if (q.includes('break') || q.includes('often')) {
    return 'With a score of ' + report.score + ' of 100, take a two minute fresh air break every '
      + report.breakEveryMin + ' minutes, and air the room wide open for ' + report.openWindowMin + ' minutes.';
  }
  return report.headline + ' Score ' + report.score + ' of 100, CO2 estimate ' + report.ppmBand
    + '. Ask me about windows, fans, CO2, cooking or breaks. General guidance only, not medical advice.';
}
