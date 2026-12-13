// Soundtrack for "Why is Hanuman covered in sindoor?". Every time below matches the scene timeline in reel.html.
// Original, code-synthesized only (lib/synth.js): a tanpura-style drone (Sa and Pa with a slow pluck cycle, as in
// shiva-crescent-moon), soft temple bells on scene changes and reveals, a soft powder swirl, and the voiceover
// mixed with synth.mixWav (music ducked under the voice). No samples, nothing copyrighted.
//
//   node reels/hanuman-sindoor/audio.js   music + effects + voiceover -> out/audio.wav
//
// Scenes: hook 0 | saw 5.4 | why 16.1 | more 23.4 | covered 30.4 | blessed 36.6 | today 42.4 | cta 53.6 | end 60.0
// Each scene = 0.3 s lead + trimmed voice clip (out/vo/durs.json) + about 0.5 s tail.
const path = require('path');
const DUR = 60.0;   // must equal DUR in reel.html (DUR * 44100 = 2646000, a whole number)
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, chime } = S;
const A = { hook: 0, saw: 5.4, why: 16.1, more: 23.4, covered: 30.4, blessed: 36.6, today: 42.4, cta: 53.6 };

/* ---- voiceover: each clip starts 0.3 s into its scene ---- */
const durs = require('./voice')();
for (const id in A) S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), A[id] + 0.3, { vol: 0.9 });
console.log('voice clips', durs);

/* ---- tanpura-style drone in D (Sa = D3, Pa = A2) ---- */
const SA = n('D3'), PA = n('A2'), SA_LO = n('D2');
tone(0, DUR, SA_LO, { vol: 0.05, a: 1.5, r: 0.5, vib: 0.002, vibHz: 0.3, pan: -0.15 });
tone(0, DUR, SA, { type: 'reed', vol: 0.016, a: 2.0, r: 0.5, vib: 0.003, vibHz: 0.21, pan: 0.15 });
tone(0, DUR, PA, { vol: 0.03, a: 2.0, r: 0.5, vib: 0.002, vibHz: 0.27 });
function tanpura(t, f, v, pan) {
  for (let k = 1; k <= 9; k++) {
    tone(t, 3.6, f * k * (1 + 0.0008 * k), { vol: v / Math.pow(k, 0.9), a: 0.01 + 0.004 * k, r: 0.4, decay: 0.55 + 0.32 * k, vib: 0.0015, vibHz: 4 + k * 0.3, pan });
  }
}
for (let c = 0; c * 3.2 < DUR - 0.2; c++) {           // Pa - Sa' - Sa' - Sa, one pluck every 0.8 s
  const t = c * 3.2;
  [[PA, 0.045, -0.3], [SA * 2, 0.03, 0.1], [SA * 2, 0.03, 0.2], [SA, 0.05, -0.1]].forEach(([f, v, p], i) => {
    if (t + i * 0.8 < DUR - 0.3) tanpura(t + i * 0.8, f, v, p);
  });
}

/* ---- effects ---- */
function bell(t, f, v = 0.1, pan = 0) {                // temple bell (ghanta)
  tone(t, 4.2, f, { type: 'bell', vol: v, a: 0.002, decay: 1.0, pan });
  tone(t, 4.2, f * 1.004, { vol: v * 0.45, a: 0.002, decay: 0.8, pan });
  tone(t, 2.4, f * 2.01, { vol: v * 0.22, a: 0.002, decay: 1.8, pan });
  tone(t, 1.0, f * 3.98, { vol: v * 0.08, a: 0.001, decay: 5, pan });
  noise(t, 0.03, { vol: v * 0.5, decay: 140, hp: 0.5, pan });
}
const shimmer = (t, notes, gap = 0.09, v = 0.05) => notes.forEach((s, i) => chime(t + i * gap, n(s), v, (i / (notes.length - 1 || 1) - 0.5) * 0.8));
const swirl = (t, d, v = 0.05) => noise(t, d, { vol: v, decay: 0.3, lp: 0.05, lp1: 0.12, hp: 0.02, a: 0.9 });

/* hook (0 - 5.4): bell at the start, "?" shimmer 0.9, pill "Bright orange sindoor" 3.8 */
bell(0.02, n('D5'), 0.12);
shimmer(0.9, ['A5', 'B5', 'D6'], 0.1, 0.04);
chime(3.8, n('F#6'), 0.03, 0.2);

/* saw (5.4 - 16.1): scene bell, "Folk legend" 6.8, box tableau 10.5, gada appears 11.2, lid opens 12.7 */
bell(A.saw, n('A4'), 0.07, -0.2);
chime(A.saw + 1.4, n('D6'), 0.03, 0.1);
bell(A.saw + 5.1, n('D5'), 0.05, -0.2);
tone(A.saw + 5.8, 1.6, n('A5'), { type: 'bell', vol: 0.025, a: 0.3, decay: 1.2, pan: 0.4 });
shimmer(A.saw + 7.3, ['D6', 'E6', 'F#6', 'A6'], 0.1, 0.035);

/* why (16.1 - 23.4): scene bell, box slides aside and Rama's bow lights up 20.6 - 21.6 ("Rama's" at 21.5) */
bell(A.why, n('D5'), 0.06, 0.2);
tone(A.why + 4.6, 2.0, n('D4'), { f1: n('A4'), type: 'tri', vol: 0.025, a: 0.5, r: 0.8 });
bell(A.why + 5.3, n('G4'), 0.1, 0.25);
shimmer(A.why + 5.35, ['D6', 'F#6', 'A6', 'D7'], 0.08, 0.03);

/* more (23.4 - 30.4): small dish 24.0, "Hanuman thought" glow 26.0, big bowl 27.5 */
bell(A.more, n('A4'), 0.06, -0.2);
chime(A.more + 0.6, n('A6'), 0.025, -0.4);
tone(A.more + 2.6, 1.6, n('F#5'), { type: 'bell', vol: 0.03, a: 0.4, decay: 1.2 });
bell(A.more + 4.1, n('D5'), 0.08, 0.3);
shimmer(A.more + 4.15, ['A5', 'D6', 'E6', 'F#6', 'A6'], 0.08, 0.03);

/* covered (30.4 - 36.6): powder swirl 30.9 - 35.5, coat spreads 33.0 - 35.7 (rising notes), "From head to toe" 35.1 */
bell(A.covered, n('D5'), 0.06);
swirl(A.covered + 0.5, 4.8, 0.06);
['D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6', 'A6'].forEach((s, i) => chime(A.covered + 2.6 + i * 0.3, n(s), 0.025, -0.4 + i * 0.1));
bell(A.covered + 4.7, n('A5'), 0.06, 0.25);

/* blessed (36.6 - 42.4): blessing light from the bow 39.0 - 40.2, gada shines 40.8 (big bell) */
bell(A.blessed, n('A4'), 0.06, -0.2);
tone(A.blessed + 2.4, 1.6, n('A5'), { f1: n('D6'), type: 'bell', vol: 0.015, a: 0.5, r: 0.6, decay: 0.3 });
bell(A.blessed + 4.2, n('D5'), 0.14);
shimmer(A.blessed + 4.25, ['D6', 'F#6', 'A6', 'D7'], 0.08, 0.035);

/* today (42.4 - 53.6): scene bell, devotee 43.2, caption changes 47.7 and 50.4 */
bell(A.today, n('D5'), 0.07);
chime(A.today + 5.3, n('A6'), 0.02, 0.3);
chime(A.today + 8.0, n('F#6'), 0.02, -0.3);

/* cta (53.6 - 60.0): soft bell, one chime per symbol (56.5, 57.3, 58.2); drone fades in the last 0.3 s into the hook bell */
bell(A.cta, n('D5'), 0.07);
chime(A.cta + 2.9, n('D6'), 0.03, -0.3);
chime(A.cta + 3.7, n('F#6'), 0.03, 0);
chime(A.cta + 4.6, n('A6'), 0.03, 0.3);

S.write(path.join(__dirname, 'out', 'audio.wav'), { duck: 0.3 });
