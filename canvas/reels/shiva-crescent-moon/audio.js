// Soundtrack for "Why does Shiva wear the crescent moon?". Every time below matches the scene timeline in reel.html.
// Original, code-synthesized only: a tanpura-style drone (Sa and Pa with a slow pluck cycle), soft temple bells on
// scene changes and key reveals, a short damaru roll at the hook, and a few gentle effects. Voice via synth.mixWav.
//
//   node reels/shiva-crescent-moon/audio.js   music + effects + voiceover -> out/audio.wav
//
// Scenes: hook 0 | wives 4.2 | rohini 13.7 | curse 19.4 | prayer 27.4 | boon 35.0 | crest 40.9 | cta 50.1 | end 54.0
// (retimed 2026-12-12 for the en-IN-PrabhatNeural voiceover, see voice.js)
const path = require('path');
const DUR = 54.0;   // must equal DUR in reel.html (DUR * 44100 is a whole number)
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, chime } = S;
const A = { hook: 0, wives: 4.2, rohini: 13.7, curse: 19.4, prayer: 27.4, boon: 35.0, crest: 40.9, cta: 50.1 };

/* ---- voiceover: each clip starts 0.3 s into its scene ---- */
const durs = require('./voice')();
for (const id in A) S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), A[id] + 0.3, { vol: 0.9 });
console.log('voice clips', durs);

/* ---- tanpura-style drone in D (Sa = D3, Pa = A2) ---- */
const SA = n('D3'), PA = n('A2'), SA_LO = n('D2');
// sustained bed: low and warm, very slow vibrato so it breathes
tone(0, DUR, SA_LO, { vol: 0.05, a: 1.5, r: 0.5, vib: 0.002, vibHz: 0.3, pan: -0.15 });
tone(0, DUR, SA, { type: 'reed', vol: 0.016, a: 2.0, r: 0.5, vib: 0.003, vibHz: 0.21, pan: 0.15 });
tone(0, DUR, PA, { vol: 0.03, a: 2.0, r: 0.5, vib: 0.002, vibHz: 0.27 });
// one tanpura pluck: a bright, buzzy attack (many partials, upper ones die fast) that settles into a long hum
function tanpura(t, f, v, pan) {
  for (let k = 1; k <= 9; k++) {
    tone(t, 3.6, f * k * (1 + 0.0008 * k), { vol: v / Math.pow(k, 0.9), a: 0.01 + 0.004 * k, r: 0.4, decay: 0.55 + 0.32 * k, vib: 0.0015, vibHz: 4 + k * 0.3, pan });
  }
}
// classic cycle Pa - Sa' - Sa' - Sa (low), one pluck every 0.8 s, 3.2 s per cycle, through the whole reel
for (let c = 0; c * 3.2 < DUR - 0.2; c++) {
  const t = c * 3.2;
  [[PA, 0.045, -0.3], [SA * 2, 0.03, 0.1], [SA * 2, 0.03, 0.2], [SA, 0.05, -0.1]].forEach(([f, v, p], i) => {
    if (t + i * 0.8 < DUR - 0.3) tanpura(t + i * 0.8, f, v, p);
  });
}

/* ---- effects ---- */
// temple bell (ghanta): bright strike, inharmonic partials, slow beating hum
function bell(t, f, v = 0.1, pan = 0) {
  tone(t, 4.2, f, { type: 'bell', vol: v, a: 0.002, decay: 1.0, pan });
  tone(t, 4.2, f * 1.004, { vol: v * 0.45, a: 0.002, decay: 0.8, pan });
  tone(t, 2.4, f * 2.01, { vol: v * 0.22, a: 0.002, decay: 1.8, pan });
  tone(t, 1.0, f * 3.98, { vol: v * 0.08, a: 0.001, decay: 5, pan });
  noise(t, 0.03, { vol: v * 0.5, decay: 140, hp: 0.5, pan });
}
// damaru roll: beads strike both heads quickly, swelling then fading
function damaru(t0, dur, v = 0.12) {
  let k = 0;
  for (let t = t0; t < t0 + dur; t += 0.052, k++) {
    const u = (t - t0) / dur, env = Math.sin(Math.PI * Math.min(1, u * 1.3)) * v;
    const f = k % 2 ? 196 : 232;
    tone(t, 0.09, f, { f1: f * 0.8, vol: env, a: 0.001, decay: 32, pan: k % 2 ? 0.25 : -0.25 });
    noise(t, 0.04, { vol: env * 0.35, decay: 90, lp: 0.35, pan: k % 2 ? 0.25 : -0.25 });
  }
}
const shimmer = (t, notes, gap = 0.09, v = 0.05) => notes.forEach((s, i) => chime(t + i * gap, n(s), v, (i / (notes.length - 1 || 1) - 0.5) * 0.8));
const wind = (t, d, v = 0.05) => noise(t, d, { vol: v, decay: 0.25, lp: 0.03, lp1: 0.09, hp: 0.02, a: 0.8 });

/* hook (0 - 4.2): bell + damaru roll at the start, "?" shimmer at 1.0, crescent rising */
bell(0.02, n('D5'), 0.12);
damaru(0.05, 1.0, 0.1);
shimmer(1.0, ['A5', 'B5', 'D6'], 0.1, 0.04);

/* wives (4.2 - 13.7): scene bell, 27 stars appear 5.5 - 8.2 (one soft tinkle each), "27 nakshatras" 10.6 */
bell(A.wives, n('A4'), 0.07, -0.2);
const PENTA = ['D6', 'E6', 'F#6', 'A6', 'B6'];
for (let k = 0; k < 27; k++) chime(A.wives + 1.3 + k * 0.1, n(PENTA[k % 5]) * (k % 10 < 5 ? 1 : 0.5), 0.018, Math.sin(k * 0.7) * 0.6);
bell(A.wives + 6.4, n('D5'), 0.05, 0.2);

/* rohini (13.7 - 19.4): scene bell, Rohini glows warm from 15.9 (pill 16.2), the other stars dim from 17.3 */
bell(A.rohini, n('D5'), 0.06, 0.2);
tone(A.rohini + 2.2, 1.8, n('F#5'), { type: 'bell', vol: 0.05, a: 0.4, decay: 1.2, pan: 0.3 });
shimmer(A.rohini + 2.5, ['D6', 'F#6', 'A6'], 0.1, 0.04);
shimmer(A.rohini + 3.6, ['A5', 'F#5', 'E5', 'D5'], 0.16, 0.025);

/* curse (19.4 - 27.4): lower bell, hand raised 21.6, cold wind 21.7 - 26.7, moon wanes 24.9 - 27.0 */
bell(A.curse, n('A4'), 0.07, -0.2);
tone(A.curse + 2.2, 1.2, n('D2'), { vol: 0.14, a: 0.005, decay: 2.5 });                         // low drum-like thud
noise(A.curse + 2.2, 0.12, { vol: 0.08, decay: 30, lp: 0.08 });
wind(A.curse + 2.3, 5.0, 0.07);
tone(A.curse + 5.5, 2.1, n('A4'), { f1: n('D4'), type: 'tri', vol: 0.03, a: 0.3, r: 0.6 });       // light fading: slow fall

/* prayer (27.4 - 35.0): sea swells, Somnath bell at 32.1 ("Somnath" is spoken at 32.3) */
bell(A.prayer, n('D5'), 0.06);
for (let t = A.prayer; t < A.prayer + 7.0; t += 2.6) noise(t, 2.6, { vol: 0.045, decay: 0.9, lp: 0.04, lp1: 0.02, a: 0.9 });
bell(A.prayer + 4.7, n('G4'), 0.1, -0.25);

/* boon (35.0 - 40.9): wanes 37.3 - 38.6 (falling notes), grows full 38.8 - 40.1 (rising notes), pill 37.6 */
bell(A.boon, n('D5'), 0.06);
['A6', 'F#6', 'E6', 'D6', 'B5'].forEach((s, i) => chime(A.boon + 2.3 + i * 0.26, n(s), 0.03, -0.4 + i * 0.1));
['B5', 'D6', 'E6', 'F#6', 'A6', 'D7'].forEach((s, i) => chime(A.boon + 3.8 + i * 0.25, n(s), 0.03, 0.4 - i * 0.1));

/* crest (40.9 - 50.1): the crescent settles at 44.4 (big bell), "Chandrashekhar" 46.4 */
bell(A.crest, n('A4'), 0.06);
tone(A.crest + 0.4, 3.2, n('A6'), { f1: n('D6'), type: 'bell', vol: 0.012, a: 0.4, r: 0.8, decay: 0.3 });   // soft descent
bell(A.crest + 3.5, n('D5'), 0.14);
shimmer(A.crest + 3.55, ['D6', 'F#6', 'A6', 'D7'], 0.08, 0.035);
bell(A.crest + 5.5, n('A5'), 0.06, 0.25);

/* cta (50.1 - 54.0): soft bell, gentle shimmer; drone continues and fades in the last 0.3 s (loops into the hook bell) */
bell(A.cta, n('D5'), 0.07);
shimmer(A.cta + 0.5, ['A5', 'D6', 'F#6'], 0.12, 0.03);

S.write(path.join(__dirname, 'out', 'audio.wav'), { duck: 0.3 });
