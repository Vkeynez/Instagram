// TAMIL VERSION. Soundtrack for "Why do we do thoppukaranam before Vinayagar?" (temple traditions series), Tamil narration.
// Same music and effects as reels/vinayagar-thoppukaranam/audio.js; the timeline follows the Tamil clips and the
// reveal cues come from cues.js (fractions measured on the Tamil clips, shared with reel.html).
// All sound is synthesized here (lib/synth.js): a tanpura-style drone in D, soft temple bells on scene changes and
// reveals, tiny bells and shimmer for the joyful-light "laugh", very soft knuckle ticks for kuttu. No samples.
//
//   node reels/vinayagar-thoppukaranam-tamil/audio.js    music + effects + voiceover -> out/audio.wav
//
// The timeline is computed from out/vo/durs.json exactly as reel.html does it:
// scene = 0.3 s lead + trimmed clip + 0.5 s tail, rounded to 0.1 s; the last scene adds a 0.7 s hold for the loop.
const path = require('path');
const durs = require('./voice')();
const C = require('./cues');
const ORDER = ['hook', 'name', 'legend', 'trick', 'laugh', 'tap', 'meaning', 'cta'];
const LEAD = 0.3, TAIL = 0.5, END_HOLD = 0.7;   // Tamil: 0.7 (not 0.6) so DUR = 65.7 s and DUR*44100 is a whole number in floating point (65.6*44100 is not)
const A = {}, LEN = {};
let tenths = 0;
for (const id of ORDER) {
  const len10 = Math.round((LEAD + durs[id] + TAIL + (id === 'cta' ? END_HOLD : 0)) * 10);
  A[id] = tenths / 10; LEN[id] = len10 / 10; tenths += len10;
}
const DUR = tenths / 10;
if (!Number.isInteger(DUR * 44100)) throw new Error('DUR * 44100 must be whole: ' + DUR);
const cue = (id, f) => A[id] + LEAD + f * durs[id];   // absolute time of a fraction of a clip (same cues as reel.html)
console.log('scenes', A, 'DUR', DUR);

const S = require('../../lib/synth')(DUR);
const { n, tone, noise, chime } = S;

/* ---- voiceover: each clip starts 0.3 s into its scene ---- */
for (const id of ORDER) S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), A[id] + LEAD, { vol: 0.9 });

/* ---- tanpura-style drone in D (Sa = D3, Pa = A2), same recipe as nandi-faces-shiva ---- */
function tanpura(t, f, v = 0.05, pan = 0) {
  const W8 = [1, 0.62, 0.48, 0.36, 0.3, 0.22, 0.16, 0.11];
  W8.forEach((w, i) => {
    const k = i + 1;
    tone(t, 4.6, f * k * (1 + (k % 2 ? 0.0006 : -0.0005)), {
      type: 'sine', vol: v * w / Math.sqrt(k), a: 0.008 + 0.06 * i, r: 0.6, decay: 0.42 + 0.1 * i,
      vib: 0.0015, vibHz: 0.35 + 0.07 * k, pan: pan + (k % 2 ? 0.08 : -0.08),
    });
  });
  noise(t, 0.04, { vol: v * 0.25, decay: 90, lp: 0.25, pan });
}
const SA = n('D3'), SA_LO = n('D2'), PA = n('A2');
tone(0, DUR, SA_LO, { type: 'tuba', vol: 0.03, a: 0.25, r: 0.4, vib: 0.002, vibHz: 0.3 });
tone(0, DUR, PA, { type: 'sine', vol: 0.016, a: 0.25, r: 0.4, vib: 0.002, vibHz: 0.23, pan: -0.25 });
tone(0, DUR, SA, { type: 'sine', vol: 0.012, a: 0.25, r: 0.4, vib: 0.003, vibHz: 0.17, pan: 0.25 });
for (let c = 0; c * 4.8 < DUR; c++) {
  [[PA, -0.3], [SA, 0.1], [SA, 0.2], [SA_LO, -0.05]].forEach(([f, pan], i) => {
    const t = c * 4.8 + i * 1.2; if (t < DUR - 0.4) tanpura(t, f, 0.05, pan);
  });
}

/* ---- bells ---- */
function bell(t, f = n('D5'), v = 0.07, pan = 0) {   // temple bell: inharmonic partials, long ring
  const P = [[0.5, 0.35, 0.9], [1, 1, 1.1], [1.004, 0.6, 1.1], [1.19, 0.45, 1.6], [1.5, 0.35, 1.9], [2.0, 0.3, 2.3], [2.74, 0.2, 3.2], [3.76, 0.12, 4.4]];
  for (const [r, w, d] of P) tone(t, 3.6, f * r, { type: 'sine', vol: v * w, a: 0.002, r: 0.5, decay: d, pan });
  noise(t, 0.03, { vol: v * 0.6, decay: 140, lp: 0.9, hp: 0.4, pan });
}
function tinyBell(t, f, v = 0.025, pan = 0) {   // small shrine bell at the eaves
  tone(t, 1.4, f, { type: 'sine', vol: v, a: 0.001, decay: 3.2, pan });
  tone(t, 1.0, f * 2.76, { type: 'sine', vol: v * 0.4, a: 0.001, decay: 6, pan });
  noise(t, 0.015, { vol: v * 0.5, decay: 200, hp: 0.6, pan });
}
const soft = (t, notes, v = 0.04, step = 0.1) => notes.forEach((s, i) => chime(t + i * step, n(s), v, (i - (notes.length - 1) / 2) * 0.3));

/* hook: opening bell, soft shimmer on the question */
bell(0.02, n('D5'), 0.08);
soft(0.9, ['A5', 'B5', 'D6'], 0.035, 0.12);

/* scene-change bells (alternating pitch and side) */
ORDER.slice(1).forEach((id, i) => bell(A[id], i % 2 ? n('D5') : n('A4'), 0.065, i % 2 ? 0.2 : -0.2));

/* name: gold "தோப்புக்கரணம்" label */
soft(cue('name', C.name.gold), ['D6', 'F#6', 'A6'], 0.04, 0.12);
chime(cue('name', C.name.gold) + 0.55, n('D7'), 0.025, 0.3);

/* legend: the discus glides to the shrine (rising shimmer), then fades softly into the glow (falling notes, warm swell) */
['D6', 'E6', 'F#6', 'A6', 'B6'].forEach((s, i) => chime(cue('legend', C.legend.go0) + i * (cue('legend', C.legend.go1) - cue('legend', C.legend.go0)) / 4, n(s), 0.022, 0.5 - i * 0.2));
['A6', 'F#6', 'E6', 'D6'].forEach((s, i) => chime(cue('legend', C.legend.sink0) + i * 0.3, n(s), 0.022, -0.3));
tone(cue('legend', C.legend.sink0), 2.2, n('D4'), { type: 'sine', vol: 0.03, a: 0.6, r: 0.8 });

/* trick: step pills, then three soft light-pulses for the sit-ups */
const CUE_STEPS = C.trick.steps;
CUE_STEPS.forEach((f, i) => chime(cue('trick', f), n(['A5', 'B5', 'D6'][i]), 0.035, 0.3));
{ const p0 = cue('trick', C.trick.pulse), p1 = A.trick + LEN.trick - 0.3, step = (p1 - p0) / 3;
  for (let k = 0; k < 3; k++) tone(p0 + k * step + step * 0.5, 1.6, n('A3'), { type: 'bell', vol: 0.03, a: 0.05, decay: 1.6 }); }

/* laugh: burst of joyful light: a cluster of tiny bells, the big bell, then the discus glides back (rising shimmer) */
bell(A.laugh + 0.3, n('D5'), 0.08);
for (let k = 0; k < 14; k++) tinyBell(A.laugh + 0.35 + k * 0.11 + (k % 3) * 0.02, n(['D6', 'F#6', 'A6', 'B6', 'D7'][k % 5]), 0.02, Math.sin(k * 1.9) * 0.6);
['B5', 'D6', 'E6', 'F#6', 'A6', 'D7'].forEach((s, i) => chime(cue('laugh', C.laugh.back0) + i * 0.28, n(s), 0.025, -0.4 + i * 0.16));

/* tap: very soft, muted knuckle ticks when the fists touch (one per 1.5 s cycle, no count implied) */
for (let t = A.tap + 0.8 + 0.75; t < A.tap + LEN.tap - 0.6; t += 1.5) {
  for (const pan of [-0.35, 0.35]) { tone(t, 0.12, 320, { f1: 240, vol: 0.022, a: 0.002, decay: 40, pan }); noise(t, 0.03, { vol: 0.012, decay: 120, lp: 0.2, pan }); }
}
soft(cue('tap', C.tap.gold), ['D6', 'A6'], 0.04, 0.14);   // gold "குட்டு"

/* meaning: warm bell on "தடைகளை நீக்கும் விநாயகர்" (remover of obstacles) */
bell(cue('meaning', C.meaning.light0), n('A4'), 0.05, 0.1);

/* cta: badges appear, gentle shimmer; the drone fades in the last 0.3 s and loops into the hook bell */
const CAPS_BADGES = C.cta.badges;
CAPS_BADGES.forEach((f, i) => chime(cue('cta', f), n(['D6', 'F#6', 'A6'][i]), 0.03, -0.3 + i * 0.3));

S.write(path.join(__dirname, 'out', 'audio.wav'), { duck: 0.3 });
