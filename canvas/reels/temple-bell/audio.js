// Soundtrack for "Why do we ring the bell before entering a temple?". Every time below matches the scene timeline in reel.html.
// Original, code-synthesized only (same sound as the shiva-crescent-moon reel): a tanpura-style drone (Sa and Pa with a
// slow pluck cycle), temple bell strikes timed to the on-screen rings, soft shimmers on reveals. Voice via synth.mixWav.
//
//   node reels/temple-bell/audio.js   music + effects + voiceover -> out/audio.wav
//
// Scenes: hook 0 | where 3.8 | arrive 10.0 | clear 18.7 | om 25.1 | pause 31.8 | cta 37.4 | end 41.9
const path = require('path');
const DUR = 41.9;   // must equal DUR in reel.html (DUR * 44100 = 1847790, exactly whole in floating point; 41.8 was not)
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, chime } = S;
const A = { hook: 0, where: 3.8, arrive: 10.0, clear: 18.7, om: 25.1, pause: 31.8, cta: 37.4 };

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
const shimmer = (t, notes, gap = 0.09, v = 0.05) => notes.forEach((s, i) => chime(t + i * gap, n(s), v, (i / (notes.length - 1 || 1) - 0.5) * 0.8));
const air = (t, d, v = 0.04) => noise(t, d, { vol: v, decay: 0.4, lp: 0.03, lp1: 0.08, hp: 0.02, a: 0.6 });

/* hook (0 - 3.8): the bell rings once at 0.5 (first ripple), "?" shimmer at 1.0 */
bell(A.hook + 0.5, n('D5'), 0.12);
shimmer(1.1, ['A5', 'B5', 'D6'], 0.1, 0.035);

/* where (3.8 - 10.0): soft scene bell; ring round the entrance bell 4.4, round the small sanctum bell 7.7 (higher, quieter) */
bell(A.where, n('A4'), 0.05, -0.2);
shimmer(A.where + 0.6, ['D6', 'F#6'], 0.12, 0.03);
bell(A.where + 3.9, n('A5'), 0.05, 0.15);

/* arrive (10.0 - 18.7): the hand rings the big bell: strikes 11.5, 12.3, 14.4, 15.2; sanctum glow swells 12.0 - 13.6 */
[[1.5, 0.15, -0.1], [2.3, 0.11, 0.1], [4.4, 0.13, -0.1], [5.2, 0.1, 0.1]].forEach(([dt, v, p]) => bell(A.arrive + dt, n('D5'), v, p));
tone(A.arrive + 2.0, 2.4, n('A5'), { type: 'bell', vol: 0.025, a: 0.9, r: 0.8, decay: 0.2, pan: 0.2 });
shimmer(A.arrive + 3.2, ['D6', 'F#6', 'A6'], 0.12, 0.03);

/* clear (18.7 - 25.1): rings at 19.0, 20.2, 21.4, 22.6, 23.8 (soft, fading); air as the grey wisps drift off */
[0.3, 1.5, 2.7, 3.9, 5.1].forEach((dt, i) => bell(A.clear + dt, n(i % 2 ? 'A4' : 'D5'), 0.09 - i * 0.012, i % 2 ? 0.2 : -0.2));
air(A.clear + 1.2, 4.2, 0.035);

/* om (25.1 - 31.8): two rings 25.4, 26.5; the Om draws 27.5 - 29.5 over a warm low swell; shimmer when complete 29.5 */
bell(A.om + 0.3, n('D5'), 0.09);
bell(A.om + 1.4, n('A4'), 0.06, 0.2);
tone(A.om + 2.3, 3.6, n('D3'), { vol: 0.05, a: 1.4, r: 1.6, vib: 0.002, vibHz: 0.4 });
tone(A.om + 2.3, 3.6, n('A3'), { vol: 0.025, a: 1.6, r: 1.6, vib: 0.002, vibHz: 0.35, pan: 0.2 });
shimmer(A.om + 4.4, ['D6', 'F#6', 'A6', 'D7'], 0.09, 0.03);

/* pause (31.8 - 37.4): one gentle ring at 32.0, then stillness (drone only) */
bell(A.pause + 0.2, n('D5'), 0.08);

/* cta (37.4 - 41.9): soft shimmer as the card appears; the drone fades in the last 0.3 s and loops into the hook bell */
shimmer(A.cta + 0.4, ['A5', 'D6', 'F#6'], 0.12, 0.03);

S.write(path.join(__dirname, 'out', 'audio.wav'), { duck: 0.3 });
