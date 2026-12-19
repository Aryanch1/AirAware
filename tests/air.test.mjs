// AirAware air engine tests. Run: npm run test:air
// Node strips the types from lib/air.ts; the engine has no runtime imports.
import assert from 'node:assert/strict';
import { estimateAir, scoreFromPpm, bandForScore } from '../lib/air.ts';

const base = {
  roomName: '', roomType: 'living', sizeSqm: 20, people: 3, windows: 2,
  ventilation: 'closed', activity: 'none', feel: 'fine', occupiedMin: 60,
};

// Crowded small closed room = poor.
const crowded = estimateAir({ ...base, roomType: 'classroom', sizeSqm: 30, people: 30, windows: 1, ventilation: 'closed', feel: 'verystuffy', occupiedMin: 120 });
assert.ok(crowded.score < 30, 'crowded closed score should be poor, got ' + crowded.score);
assert.ok(['poor', 'verypoor'].includes(crowded.band), 'crowded band poor, got ' + crowded.band);
assert.ok(crowded.estimatedPpm > 2000, 'crowded ppm high, got ' + crowded.estimatedPpm);
assert.ok(crowded.openWindowMin >= 20, 'crowded needs a long airing');

// Large ventilated room = fresh.
const fresh = estimateAir({ ...base, sizeSqm: 50, people: 2, windows: 4, ventilation: 'open', feel: 'fresh', occupiedMin: 30 });
assert.ok(fresh.score >= 85, 'large ventilated score fresh, got ' + fresh.score);
assert.equal(fresh.band, 'fresh');
assert.ok(fresh.estimatedPpm <= 700, 'fresh ppm low, got ' + fresh.estimatedPpm);

// Ventilation ordering: open beats cracked beats closed, same room.
const closed = estimateAir({ ...base, ventilation: 'closed' });
const cracked = estimateAir({ ...base, ventilation: 'cracked' });
const open = estimateAir({ ...base, ventilation: 'open' });
assert.ok(open.score > cracked.score && cracked.score > closed.score, 'ventilation ordering');

// Cooking and stuffy feel lower the score; actions mention the hood.
const cooking = estimateAir({ ...base, roomType: 'kitchen', activity: 'cooking', feel: 'stuffy' });
assert.ok(cooking.score < closed.score, 'cooking penalty applies');
assert.ok(cooking.actions.some((a) => a.id === 'hood'), 'hood action present');

// Every report carries actions, a checklist and honest estimate wording.
for (const r of [crowded, fresh, closed, cooking]) {
  assert.ok(r.actions.length >= 3);
  assert.ok(r.checklist.length >= 4);
  assert.ok(r.summary.includes('Estimate only'));
  assert.ok(r.score >= 2 && r.score <= 99);
}

// Score mapping sanity.
assert.ok(scoreFromPpm(500) > scoreFromPpm(1000));
assert.ok(scoreFromPpm(1000) > scoreFromPpm(2000));
assert.equal(bandForScore(90), 'fresh');
assert.equal(bandForScore(10), 'verypoor');

console.log('air engine tests passed: crowded=' + crowded.score + ' (' + crowded.band + ', ~' + crowded.estimatedPpm + 'ppm), fresh=' + fresh.score + ' (' + fresh.band + ', ~' + fresh.estimatedPpm + 'ppm), closed/cracked/open=' + closed.score + '/' + cracked.score + '/' + open.score);
