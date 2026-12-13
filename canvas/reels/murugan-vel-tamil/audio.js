// TAMIL VERSION. Soundtrack for "Why does Murugan hold the Vel?" (temple traditions series), Tamil narration. Original, code-synthesized only:
// tanpura-style drone (Sa/Pa, slow pluck cycle), soft temple bells on scene changes and reveals, sea swells, a gentle
// golden "strike" shimmer, and the voiceover mixed with the music ducked under it (synth.mixWav).
//   node reels/murugan-vel-tamil/audio.js   -> out/audio.wav
// All times come from timing.js (built from out/vo/durs.json), the same source reel.html uses, so retiming is automatic.
// Cue offsets below match CUE in reel.html (seconds from each scene's start; Tamil word times, so several differ from the English reel).
const path = require('path');
const durs = require('./voice')();                 // (re)writes out/vo/*.wav and durs.json from the cached clips
const TM = require('./timing')(durs), A = TM.T0, DUR = TM.DUR;
if (Math.abs(DUR * 44100 - Math.round(DUR * 44100)) > 1e-6) throw new Error('DUR * 44100 must be whole');
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, chime } = S;
console.log('DUR', DUR, 'scene starts', A);

/* ---- voiceover: each clip starts 0.3 s into its scene ---- */
for (const id of TM.ORDER) S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), A[id] + TM.LEAD, { vol: 0.9 });

/* ---- tanpura-style drone in D (Sa = D3, Pa = A2), same as the other temple reels ---- */
const SA = n('D3'), PA = n('A2'), SA_LO = n('D2');
tone(0, DUR, SA_LO, { vol: 0.05, a: 1.5, r: 0.5, vib: 0.002, vibHz: 0.3, pan: -0.15 });
tone(0, DUR, SA, { type: 'reed', vol: 0.016, a: 2.0, r: 0.5, vib: 0.003, vibHz: 0.21, pan: 0.15 });
tone(0, DUR, PA, { vol: 0.03, a: 2.0, r: 0.5, vib: 0.002, vibHz: 0.27 });
function tanpura(t, f, v, pan) {
  for (let k = 1; k <= 9; k++) tone(t, 3.6, f * k * (1 + 0.0008 * k), { vol: v / Math.pow(k, 0.9), a: 0.01 + 0.004 * k, r: 0.4, decay: 0.55 + 0.32 * k, vib: 0.0015, vibHz: 4 + k * 0.3, pan });
}
for (let c = 0; c * 3.2 < DUR - 0.2; c++) {
  const t = c * 3.2;
  [[PA, 0.045, -0.3], [SA * 2, 0.03, 0.1], [SA * 2, 0.03, 0.2], [SA, 0.05, -0.1]].forEach(([f, v, p], i) => {
    if (t + i * 0.8 < DUR - 0.3) tanpura(t + i * 0.8, f, v, p);
  });
}

/* ---- effects ---- */
function bell(t, f, v = 0.1, pan = 0) {            // temple bell: bright strike, inharmonic partials, slow beating hum
  tone(t, 4.2, f, { type: 'bell', vol: v, a: 0.002, decay: 1.0, pan });
  tone(t, 4.2, f * 1.004, { vol: v * 0.45, a: 0.002, decay: 0.8, pan });
  tone(t, 2.4, f * 2.01, { vol: v * 0.22, a: 0.002, decay: 1.8, pan });
  tone(t, 1.0, f * 3.98, { vol: v * 0.08, a: 0.001, decay: 5, pan });
  noise(t, 0.03, { vol: v * 0.5, decay: 140, hp: 0.5, pan });
}
const shimmer = (t, notes, gap = 0.09, v = 0.05) => notes.forEach((s, i) => chime(t + i * gap, n(s), v, (i / (notes.length - 1 || 1) - 0.5) * 0.8));
const swell = (t, d, v = 0.045) => { for (let u = t; u < t + d - 0.5; u += 2.6) noise(u, Math.min(2.6, t + d - u), { vol: v, decay: 0.9, lp: 0.04, lp1: 0.02, a: 0.9 }); };

/* hook: bell at 0, "?" shimmer at 0.9, gold pill "his divine spear" at 2.9 */
bell(0.02, n('D5'), 0.12);
shimmer(0.9, ['A5', 'B5', 'D6'], 0.1, 0.04);
chime(A.hook + 2.9, n('F#6'), 0.03, 0.3);

/* gift: scene bell, lotus opens 1.4 (rising shimmer), Vel rises 1.8-3.6 (soft rising tone), "Shakti Vel" pill 6.7 */
bell(A.gift, n('A4'), 0.07, -0.2);
shimmer(A.gift + 1.4, ['D6', 'E6', 'F#6', 'A6'], 0.14, 0.03);
tone(A.gift + 1.8, 2.0, n('D4'), { f1: n('A4'), type: 'tri', vol: 0.025, a: 0.6, r: 0.6 });
bell(A.gift + 3.2, n('D5'), 0.08, 0.15);
bell(A.gift + 6.7, n('A5'), 0.05, 0.25);

/* war: scene bell, sea swells throughout, host of lights 3.0 (tinkles), light pushes on the storm from 5.0, "Surapadman" 6.7 */
bell(A.war, n('D5'), 0.06, 0.2);
swell(A.war, TM.LEN.war);
for (let k = 0; k < 11; k++) chime(A.war + 3.0 + k * 0.09, n(['D6', 'E6', 'F#6', 'A6', 'B6'][k % 5]), 0.016, Math.sin(k) * 0.6);
tone(A.war + 5.0, 2.6, n('A3'), { f1: n('D4'), type: 'tri', vol: 0.03, a: 0.8, r: 0.8 });
bell(A.war + 6.7, n('G4'), 0.06, -0.25);

/* tree: lower bell, swells, stirring under the water 2.2, tree rises 3.6-5.8 (low rumble-free swell) */
bell(A.tree, n('A4'), 0.07, -0.2);
swell(A.tree, TM.LEN.tree, 0.05);
tone(A.tree + 2.2, 1.2, n('D2'), { vol: 0.1, a: 0.3, decay: 1.5 });
noise(A.tree + 3.6, 2.4, { vol: 0.05, decay: 0.4, lp: 0.03, lp1: 0.08, a: 1.6 });

/* split: Vel falls 0.4-1.4 (rising shimmer), strike at 1.4 (big bell + bright shimmer), peacock 3.8, rooster 5.7 */
bell(A.split, n('D5'), 0.05);
swell(A.split, TM.LEN.split, 0.035);
noise(A.split + 0.4, 1.0, { vol: 0.04, decay: 0.2, hp: 0.3, a: 0.5 });
bell(A.split + 1.4, n('D5'), 0.15);
shimmer(A.split + 1.42, ['D6', 'F#6', 'A6', 'D7'], 0.07, 0.04);
shimmer(A.split + 3.8, ['A5', 'D6', 'F#6'], 0.12, 0.03);
shimmer(A.split + 5.7, ['F#5', 'A5', 'D6'], 0.12, 0.03);

/* grace: scene bell, "his mount" 2.9, rooster flag appears 3.8, "Seval Kodi" 5.1 */
bell(A.grace, n('A4'), 0.06);
bell(A.grace + 2.9, n('D5'), 0.05, -0.3);
shimmer(A.grace + 3.8, ['D6', 'E6', 'A6'], 0.12, 0.025);
bell(A.grace + 5.1, n('A5'), 0.05, 0.3);

/* meaning: scene bell, mist parts from 0.7, the cut of light at 1.2, "Vetrivel Muruga!" at 5.6 (big bell) */
bell(A.meaning, n('D5'), 0.06);
tone(A.meaning + 0.7, 2.2, n('D4'), { f1: n('D5'), type: 'tri', vol: 0.02, a: 0.8, r: 0.8 });
noise(A.meaning + 1.2, 0.5, { vol: 0.035, decay: 3, hp: 0.4, a: 0.05 });
shimmer(A.meaning + 1.25, ['A6', 'D7'], 0.08, 0.03);
bell(A.meaning + 5.6, n('D5'), 0.13);
bell(A.meaning + 5.62, n('A4'), 0.06, -0.3);

/* cta: soft bell and shimmer; drone continues and fades in the last 0.3 s (loops into the hook bell) */
bell(A.cta, n('D5'), 0.07);
shimmer(A.cta + 0.6, ['A5', 'D6', 'F#6'], 0.12, 0.03);

S.write(path.join(__dirname, 'out', 'audio.wav'), { duck: 0.3 });
