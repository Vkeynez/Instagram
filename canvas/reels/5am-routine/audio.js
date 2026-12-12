// Soundtrack for reel 01 (5 AM routine). Every time below matches the scene timeline in reel.html.
//
//   node reels/5am-routine/audio.js              music + sound effects -> out/audio.wav
//   node reels/5am-routine/audio.js --sfx-only   sound effects only    -> out/audio-sfx.wav
//
// The --sfx-only version is for posting with a trending song added inside Instagram:
// the bonks, pops and alarm stay, and the song replaces our music. See docs/trending_audio.md.
const path = require('path');
const S = require('../../lib/synth')(20);
const { n, tone, noise, kick, snare, hat, pluck, chime, blip, popSfx } = S;
const MUSIC = !process.argv.includes('--sfx-only');

/* ---- night scenes (hook + ending): music box ---- */
function nightBox(t0, len) {
  if (!MUSIC) return;
  const seq = ['C5', 'E5', 'G5', 'C6', 'G5', 'E5', 'A5', 'G5', 'E5'];
  for (let i = 0; i * 0.29 < len - 0.2; i++) tone(t0 + 0.02 + i * 0.29, 0.9, n(seq[i % seq.length]), { type: 'bell', vol: 0.085, decay: 5, pan: i % 2 ? 0.3 : -0.3 });
  tone(t0, len, n('C3'), { vol: 0.05, a: 0.3, r: 0.4 }); tone(t0, len, n('G3'), { vol: 0.035, a: 0.3, r: 0.4 });
}
nightBox(0, 2.4);
for (let i = 0; i < 10; i++) blip(0.5 + i * 0.11, 520 + ((i * 7) % 5) * 70, 0.09);   // "talking"
popSfx(0.05); popSfx(0.3, 0.12);
[0, 0.07, 0.14].forEach((d, i) => chime(1.6 + d, n(['E6', 'G6', 'C7'][i]), 0.1));     // fist pump sparkle

/* ---- EXPECTATION card ---- */
noise(2.36, 0.3, { vol: 0.16, decay: 6, lp: 0.05, lp1: 0.9, hp: 0.3 });               // whoosh
['C5', 'E5', 'G5', 'C6', 'E6'].forEach((s, i) => chime(2.42 + i * 0.075, n(s), 0.13, (i - 2) * 0.2));
kick(2.42, 0.45);

/* ---- upbeat "perfect morning" loop: 120 bpm, C | F | G ---- */
const U0 = 3.2, B = 0.5;
const bars = [
  { root: 'C2', ch: ['C4', 'E4', 'G4', 'C5'], mel: [[0, 'E5'], [2, 'G5'], [4, 'C6'], [6, 'G5'], [7, 'E5']] },
  { root: 'F2', ch: ['F4', 'A4', 'C5', 'F5'], mel: [[0, 'F5'], [2, 'A5'], [4, 'C6'], [6, 'A5'], [7, 'F5']] },
  { root: 'G2', ch: ['G4', 'B4', 'D5', 'G5'], mel: [[0, 'G5'], [2, 'B5'], [4, 'D6'], [5, 'E6'], [6, 'F6'], [7, 'G6']] },
];
if (MUSIC) bars.forEach((bar, bi) => {
  const t0 = U0 + bi * 4 * B;
  for (let e = 0; e < 8; e++) {
    const t = t0 + e * B / 2;
    if (e % 2 === 0) kick(t, 0.42);
    if (e % 4 === 2) snare(t);
    hat(t, e % 2 ? 0.08 : 0.045);
    tone(t, 0.2, n(bar.root) * (e % 2 ? 2 : 1), { type: 'tri', vol: 0.2, decay: 6 });
    pluck(t, n(bar.ch[[0, 1, 2, 3, 2, 1, 2, 3][e]]), 0.075, e % 2 ? 0.45 : -0.45);
  }
  bar.mel.forEach(([e, s], i) => {
    const next = bar.mel[i + 1] ? bar.mel[i + 1][0] : 8;
    tone(t0 + e * B / 2, (next - e) * B / 2 * 0.92, n(s), { type: 'reed', vol: 0.12, vib: 0.006, a: 0.01, r: 0.05 });
  });
});
tone(3.5, 0.28, 300, { f1: 950, vol: 0.14, type: 'tri', decay: 3 });                  // boing out of bed
[4.2, 4.6, 4.9].forEach((t, i) => tone(t, 0.1, 140, { f1: 70, vol: 0.2 - i * 0.05, decay: 20 }));
[5.2, 7.2].forEach(t => noise(t - 0.04, 0.26, { vol: 0.12, decay: 8, lp: 0.08, lp1: 0.8, hp: 0.3 }));  // scene whooshes
chime(6.8, n('G6'), 0.09); chime(7.5, n('E6'), 0.07, 0.4); chime(8.3, n('C7'), 0.06, -0.4);

/* ---- record scratch + REALITY slam ---- */
for (let i = 0; i < 3; i++) {
  tone(9.2 + i * 0.055, 0.06, 1400 - i * 300, { f1: 240, type: 'square', vol: 0.2, a: 0.002, r: 0.01 });
  noise(9.2 + i * 0.055, 0.06, { vol: 0.22, decay: 10, lp: 0.5, hp: 0.3 });
}
tone(9.4, 0.7, 95, { f1: 36, vol: 0.6, decay: 5, a: 0.001 });
noise(9.4, 0.4, { vol: 0.3, decay: 9, lp: 0.25 });
tone(9.4, 0.6, n('F2'), { type: 'tuba', vol: 0.2, decay: 4 }); tone(9.4, 0.6, n('B2'), { type: 'tuba', vol: 0.17, decay: 4 });

/* ---- lazy oom-pah for REALITY: ~92 bpm, Cm | Ab | G ---- */
const Z0 = 10.0, ZB = 0.62;
const lazy = [
  { bass: ['C2', 'G2'], ch: ['Eb3', 'G3', 'C4'], mel: [[0, 2, 'G4'], [2, 2, 'Eb4']] },
  { bass: ['Ab1', 'Eb2'], ch: ['Eb3', 'Ab3', 'C4'], mel: [[0, 1, 'F4'], [1, 1, 'Eb4'], [2, 2, 'C4']] },
  { bass: ['G1', 'D2'], ch: ['D3', 'G3', 'B3'], mel: [[0, 2, 'D4'], [2, 2, 'B3']] },
];
if (MUSIC) for (let bi = 0; bi < 3; bi++) {
  const bar = lazy[bi], t0 = Z0 + bi * 4 * ZB;
  for (let b = 0; b < 4; b++) {
    const t = t0 + b * ZB;
    if (t > 17.3) break;
    tone(t, ZB * 0.7, n(bar.bass[b % 2]), { type: 'tuba', vol: 0.3, decay: 3, a: 0.012, f1: n(bar.bass[b % 2]) * 0.985 });
    bar.ch.forEach((s, i) => tone(t + ZB / 2, 0.13, n(s), { type: 'tri', vol: 0.06, decay: 8, pan: (i - 1) * 0.4 }));
  }
  bar.mel.forEach(([b, len, s]) => {
    const t = t0 + b * ZB; if (t > 17.2) return;
    tone(t, len * ZB * 0.95, n(s), { type: 'reed', vol: 0.085, vib: 0.012, vibHz: 5, a: 0.03, r: 0.12, f1: n(s) * 0.972 });
  });
}

/* ---- R1: alarm vs snooze (slap times = SLAPS in reel.html + 10.0) ---- */
const SLAPS = [0.6, 1.05, 1.4, 1.66, 1.88, 2.06].map(t => t + 10.0);
let ringFrom = 10.12;
SLAPS.forEach((ts, i) => {
  for (let t = ringFrom; t < ts - 0.02; t += 0.11) { tone(t, 0.055, 2100, { type: 'square', vol: 0.075, a: 0.002, r: 0.006 }); tone(t, 0.055, 2640, { type: 'square', vol: 0.04, a: 0.002, r: 0.006 }); }
  tone(ts, 0.12, 320, { f1: 110, vol: 0.34, decay: 16, a: 0.001 });                    // bonk
  noise(ts, 0.07, { vol: 0.24, decay: 40, lp: 0.5 });
  tone(ts + 0.01, 0.16, 500 + i * 60, { f1: 900 + i * 60, type: 'tri', vol: 0.07, decay: 10 });
  ringFrom = ts + 0.1;
});
tone(12.25, 0.09, n('E6'), { type: 'reed', vol: 0.12 }); tone(12.36, 0.2, n('Bb6'), { type: 'reed', vol: 0.12, decay: 4 });  // "!"

/* ---- R2: doomscroll ---- */
noise(12.56, 0.26, { vol: 0.1, decay: 8, lp: 0.08, lp1: 0.8, hp: 0.3 });
for (let i = 0; i < 6; i++) popSfx(12.85 + i * 0.36, 0.12);
for (let t = 12.95, k = 0; t < 14.8; k++) { tone(t, 0.02, 1500 + k * 22, { type: 'square', vol: 0.03, a: 0.001, r: 0.004 }); t += Math.max(0.035, 0.13 - k * 0.004); }

/* ---- R3: the "workout" ---- */
noise(15.16, 0.26, { vol: 0.1, decay: 8, lp: 0.08, lp1: 0.8, hp: 0.3 });
tone(15.75, 0.7, 720, { f1: 150, type: 'tri', vol: 0.15, vib: 0.02, vibHz: 7, a: 0.02, r: 0.1 });   // deflating slide whistle
noise(15.8, 0.6, { vol: 0.05, decay: 3, lp: 0.3, lp1: 0.05 });
tone(16.5, 0.1, 160, { f1: 80, vol: 0.3, decay: 18 }); noise(16.5, 0.05, { vol: 0.15, decay: 50 });  // stamp
['C6', 'E6', 'G6'].forEach((s, i) => chime(16.56 + i * 0.07, n(s), 0.12));

/* ---- ending: back to the music box so the loop is seamless ---- */
nightBox(17.4, 2.6);
for (let i = 0; i < 9; i++) blip(17.9 + i * 0.12, 520 + ((i * 5) % 5) * 70, 0.09);
[0, 0.07, 0.14].forEach((d, i) => chime(18.98 + d, n(['E6', 'G6', 'C7'][i]), 0.1));
popSfx(19.1, 0.14);

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'));
