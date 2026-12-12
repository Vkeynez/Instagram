// Soundtrack for "My holiday plans: expectation vs reality". Every time below matches the scene timeline in reel.html.
//
//   node reels/holiday-plans/audio.js              music + sound effects -> out/audio.wav
//   node reels/holiday-plans/audio.js --sfx-only   sound effects only    -> out/audio-sfx.wav
//
// All of it is synthesized here. The tunes are original (no carol or song is quoted); the festive feel comes from
// the sleigh-bell percussion, bells and a major key.
const path = require('path');
const DUR = 20;                                   // must equal DUR in reel.html
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, kick, snare, hat, pluck, chime, blip, popSfx, whoosh } = S;
const MUSIC = !process.argv.includes('--sfx-only');

// one shake of sleigh bells: a few inharmonic high partials plus a bright noise tick
function sleigh(t, v = 0.05, pan = 0) {
  [2850, 3760, 4630, 5900].forEach((f, i) => tone(t + i * 0.004, 0.12, f, { vol: v * (0.5 - i * 0.08), decay: 30, a: 0.001, pan }));
  noise(t, 0.07, { vol: v * 0.9, decay: 55, hp: 0.8, pan });
}

/* ---- hook + ending: music box in F with a soft jingle, same at both ends so the loop is seamless ---- */
function nightBox(t0, len) {
  if (!MUSIC) return;
  const seq = ['F5', 'A5', 'C6', 'F6', 'D6', 'C6', 'A5', 'Bb5', 'G5'];
  for (let i = 0; i * 0.29 < len - 0.2; i++) tone(t0 + 0.02 + i * 0.29, 0.9, n(seq[i % seq.length]), { type: 'bell', vol: 0.085, decay: 5, pan: i % 2 ? 0.3 : -0.3 });
  for (let i = 0; i * 0.58 < len - 0.2; i++) sleigh(t0 + 0.02 + i * 0.58, 0.028, i % 2 ? 0.4 : -0.4);
  tone(t0, len, n('F3'), { vol: 0.05, a: 0.3, r: 0.4 }); tone(t0, len, n('C4'), { vol: 0.035, a: 0.3, r: 0.4 });
}
nightBox(0, 2.4);
for (let i = 0; i < 6; i++) blip(0.5 + i * 0.16, 520 + ((i * 7) % 5) * 70, 0.09);          // "talking", one per word
popSfx(0.12, 0.12);                                                                        // bubble pops in (caption is already up at 0 for the loop)
[0, 0.07, 0.14].forEach((d, i) => chime(1.5 + d, n(['A6', 'C7', 'F7'][i]), 0.1));           // fist pump sparkle (1.46)

/* ---- EXPECTATION card (2.4) ---- */
noise(2.36, 0.3, { vol: 0.16, decay: 6, lp: 0.05, lp1: 0.9, hp: 0.3 });
['F5', 'A5', 'C6', 'F6', 'A6'].forEach((s, i) => chime(2.42 + i * 0.075, n(s), 0.13, (i - 2) * 0.2));
kick(2.42, 0.45);
for (let i = 0; i < 5; i++) sleigh(2.45 + i * 0.13, 0.06, i % 2 ? 0.3 : -0.3);

/* ---- festive loop: 120 bpm, F | Bb | C, one bar per 2-second scene ---- */
const U0 = 3.2, B = 0.5;
const bars = [
  { root: 'F2', ch: ['F4', 'A4', 'C5', 'F5'], mel: [[0, 'A5'], [1, 'C6'], [3, 'F6'], [4, 'D6'], [6, 'C6']] },
  { root: 'Bb1', ch: ['F4', 'Bb4', 'D5', 'F5'], mel: [[0, 'D6'], [1, 'F6'], [3, 'Bb5'], [4, 'D6'], [6, 'F6'], [7, 'G6']] },
  { root: 'C2', ch: ['E4', 'G4', 'C5', 'E5'], mel: [[0, 'E6'], [2, 'G6'], [3, 'E6'], [4, 'C6'], [5, 'D6'], [6, 'E6'], [7, 'G6']] },
];
if (MUSIC) bars.forEach((bar, bi) => {
  const t0 = U0 + bi * 4 * B;
  for (let e = 0; e < 8; e++) {
    const t = t0 + e * B / 2;
    if (e % 2 === 0) kick(t, 0.36);
    if (e % 4 === 2) snare(t, 0.16);
    sleigh(t, e % 2 ? 0.045 : 0.075, e % 2 ? 0.35 : -0.35);                                // the jingle on every eighth
    tone(t, 0.2, n(bar.root) * (e % 2 ? 2 : 1), { type: 'tri', vol: 0.2, decay: 6 });
    pluck(t, n(bar.ch[[0, 1, 2, 3, 2, 1, 2, 3][e]]), 0.065, e % 2 ? 0.45 : -0.45);
  }
  bar.mel.forEach(([e, s], i) => {
    const next = bar.mel[i + 1] ? bar.mel[i + 1][0] : 8;
    tone(t0 + e * B / 2, (next - e) * B / 2 * 0.92, n(s), { type: 'reed', vol: 0.1, vib: 0.006, a: 0.01, r: 0.05 });
    tone(t0 + e * B / 2, 0.5, n(s) * 2, { type: 'bell', vol: 0.035, decay: 7 });
  });
});
// E1 (3.2): bow tied at 3.65, three gifts land at 4.06 / 4.31 / 4.56, counter hits 12/12 at 4.65
popSfx(3.65, 0.16); chime(3.67, n('C7'), 0.09, -0.3);
[4.06, 4.31, 4.56].forEach((t, i) => { tone(t, 0.1, 150 + i * 30, { f1: 80 + i * 20, vol: 0.2, decay: 20 }); popSfx(t + 0.01, 0.07); });
chime(4.66, n('F6'), 0.08, 0.4); chime(4.73, n('A6'), 0.08, 0.4);
// E2 (5.2): remote click at 5.75, lights run up the tree until 6.45, star glows at 6.5
whoosh(5.2);
tone(5.75, 0.03, 1800, { type: 'square', vol: 0.12, a: 0.001, r: 0.01 }); noise(5.75, 0.03, { vol: 0.12, decay: 90 });
for (let i = 0; i < 9; i++) tone(5.78 + i * 0.075, 0.25, n(['F5', 'A5', 'C6', 'D6', 'F6', 'A6', 'C7', 'D7', 'F7'][i]), { type: 'bell', vol: 0.06, decay: 12, pan: (i % 3 - 1) * 0.5 });
['C6', 'F6', 'A6', 'C7'].forEach((s, i) => chime(6.5 + i * 0.03, n(s), 0.1, (i - 1.5) * 0.3));
// E3 (7.2): tray lifted at 7.4, six cookies pop from 7.7, "10/10" at 8.3
whoosh(7.2);
tone(7.4, 0.24, 320, { f1: 900, vol: 0.12, type: 'tri', decay: 3 });
for (let i = 0; i < 6; i++) popSfx(7.7 + i * 0.09, 0.09);
tone(8.3, 0.9, n('C7'), { type: 'bell', vol: 0.14, decay: 4 }); tone(8.3, 0.9, n('E7'), { type: 'bell', vol: 0.07, decay: 5 });   // oven "ding"

/* ---- record scratch (9.2) + REALITY slam (9.4) ---- */
for (let i = 0; i < 3; i++) {
  tone(9.2 + i * 0.055, 0.06, 1400 - i * 300, { f1: 240, type: 'square', vol: 0.2, a: 0.002, r: 0.01 });
  noise(9.2 + i * 0.055, 0.06, { vol: 0.22, decay: 10, lp: 0.5, hp: 0.3 });
}
tone(9.4, 0.7, 95, { f1: 36, vol: 0.6, decay: 5, a: 0.001 });
noise(9.4, 0.4, { vol: 0.3, decay: 9, lp: 0.25 });
tone(9.4, 0.6, n('F2'), { type: 'tuba', vol: 0.2, decay: 4 }); tone(9.4, 0.6, n('B2'), { type: 'tuba', vol: 0.17, decay: 4 });

/* ---- lazy oom-pah for REALITY: ~92 bpm, Fm | Db | C, each note sagging; one tired jingle per bar ---- */
const Z0 = 10.0, ZB = 0.62;
const lazy = [
  { bass: ['F2', 'C2'], ch: ['Ab3', 'C4', 'F4'], mel: [[0, 2, 'C5'], [2, 2, 'Ab4']] },
  { bass: ['Db2', 'Ab2'], ch: ['Ab3', 'Db4', 'F4'], mel: [[0, 1, 'Bb4'], [1, 1, 'Ab4'], [2, 2, 'F4']] },
  { bass: ['C2', 'G2'], ch: ['G3', 'C4', 'E4'], mel: [[0, 2, 'G4'], [2, 2, 'E4']] },
];
if (MUSIC) for (let bi = 0; bi < 3; bi++) {
  const bar = lazy[bi], t0 = Z0 + bi * 4 * ZB;
  for (let b = 0; b < 4; b++) {
    const t = t0 + b * ZB;
    if (t > 17.3) break;
    tone(t, ZB * 0.7, n(bar.bass[b % 2]), { type: 'tuba', vol: 0.3, decay: 3, a: 0.012, f1: n(bar.bass[b % 2]) * 0.985 });
    bar.ch.forEach((s, i) => tone(t + ZB / 2, 0.13, n(s), { type: 'tri', vol: 0.06, decay: 8, pan: (i - 1) * 0.4 }));
    if (b === 3) sleigh(t + ZB / 2, 0.03, 0.3);
  }
  bar.mel.forEach(([b, len, s]) => {
    const t = t0 + b * ZB; if (t > 17.2) return;
    tone(t, len * ZB * 0.95, n(s), { type: 'reed', vol: 0.085, vib: 0.012, vibHz: 5, a: 0.03, r: 0.12, f1: n(s) * 0.972 });
  });
}

/* ---- R1 (10.0): twelve strips of tape, one every 0.14 s from 10.35; "(it's a book)" at 12.0 ---- */
for (let i = 0; i < 12; i++) {
  const t = 10.35 + i * 0.14;
  noise(t - 0.09, 0.1, { vol: 0.17, decay: 4, lp: 0.25, lp1: 0.95, hp: 0.45, a: 0.02, pan: i % 2 ? 0.3 : -0.3 });   // tape ripping off the roll
  tone(t - 0.09, 0.1, 500 + i * 35, { f1: 1100 + i * 50, type: 'square', vol: 0.035, a: 0.01, r: 0.01 });
  tone(t, 0.06, 240, { f1: 130, vol: 0.16, decay: 30, a: 0.001 });                                                 // slap
}
tone(12.0, 0.14, n('E5'), { type: 'reed', vol: 0.11 }); tone(12.16, 0.3, n('C5'), { type: 'reed', vol: 0.11, f1: n('C5') * 0.96, decay: 2 });
popSfx(12.0, 0.1);

/* ---- R2 (12.5): hopping in the lights, dead bulbs fizz, trip at 14.12, plop at 14.45 and everything lights up ---- */
noise(12.46, 0.26, { vol: 0.1, decay: 8, lp: 0.08, lp1: 0.8, hp: 0.3 });
for (let k = 1; 12.5 + k * Math.PI / 9 < 14.1; k++) { const t = 12.5 + k * Math.PI / 9; tone(t, 0.08, 170, { f1: 90, vol: 0.15, decay: 24 }); tone(t + 0.02, 0.1, 380, { f1: 620, type: 'tri', vol: 0.05, decay: 14 }); }
[12.75, 13.1, 13.32, 13.7, 13.95].forEach((t, i) => { noise(t, 0.07, { vol: 0.07, decay: 30, hp: 0.6 }); tone(t, 0.06, 110, { type: 'square', vol: 0.035, a: 0.002, r: 0.01, vib: 0.2, vibHz: 50 }); });  // electrical fizz
tone(14.12, 0.32, 420, { f1: 980, type: 'tri', vol: 0.13, vib: 0.02, vibHz: 9, a: 0.01, r: 0.03 });                 // "whoa"
tone(14.45, 0.14, 130, { f1: 55, vol: 0.36, decay: 14, a: 0.001 }); noise(14.45, 0.08, { vol: 0.2, decay: 35, lp: 0.4 });   // plop
['F5', 'A5', 'C6', 'F6', 'A6', 'C7'].forEach((s, i) => chime(14.47 + i * 0.035, n(s), 0.085, (i % 3 - 1) * 0.5));        // every bulb on
popSfx(14.53, 0.13);

/* ---- R3 (15.0): smoke alarm, rock-hard cookie knocks at 15.65 / 15.95 / 16.25, stamp at 16.6 ---- */
noise(14.96, 0.26, { vol: 0.1, decay: 8, lp: 0.08, lp1: 0.8, hp: 0.3 });
for (let t = 15.25; t < 17.3; t += 0.25) {                                                // alarm is "on" for the first half of every quarter second
  const v = t > 16.5 ? 0.04 : 0.06;                                                        // eases off under the stamp
  tone(t, 0.115, 3150, { type: 'square', vol: v, a: 0.002, r: 0.006 }); tone(t, 0.115, 3190, { type: 'square', vol: v * 0.6, a: 0.002, r: 0.006 });
}
for (let i = 0; i < 26; i++) noise(15.05 + i * 0.085 + ((i * 37) % 7) * 0.006, 0.02, { vol: 0.03 + ((i * 13) % 5) * 0.008, decay: 120, hp: 0.5, pan: 0.5 });   // oven crackle
[15.65, 15.95, 16.25].forEach((t, i) => { tone(t, 0.09, 880 - i * 30, { type: 'tri', vol: 0.22, decay: 30, a: 0.001 }); tone(t, 0.07, 1320, { vol: 0.1, decay: 40, a: 0.001 }); noise(t, 0.03, { vol: 0.14, decay: 90 }); });   // clonk
tone(16.6, 0.1, 160, { f1: 80, vol: 0.3, decay: 18 }); noise(16.6, 0.05, { vol: 0.15, decay: 50 });                    // stamp
['C6', 'E6', 'G6'].forEach((s, i) => chime(16.66 + i * 0.07, n(s), 0.12));

/* ---- ending (17.4): back to the music box so the loop is seamless ---- */
nightBox(17.4, 2.6);
for (let i = 0; i < 6; i++) blip(17.9 + i * 0.16, 500 + ((i * 5) % 5) * 60, 0.09);
[0, 0.07, 0.14].forEach((d, i) => chime(18.9 + d, n(['A6', 'C7', 'F7'][i]), 0.1));         // perks up again (18.86)
popSfx(19.1, 0.14);                                                                        // share sticker

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'));
