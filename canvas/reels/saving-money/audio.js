// Soundtrack for "Saving money this month: expectation vs reality". No voiceover: original synthesized music plus
// sound effects, every time below copied from the scene timeline in reel.html. All sound is made here with
// lib/synth.js: no samples, nothing copyrighted.
//
//   node reels/saving-money/audio.js              music + sound effects -> out/audio.wav
//   node reels/saving-money/audio.js --sfx-only   effects only (for checking) -> out/audio-sfx.wav
//
// Scenes: hook 0 | EXPECTATION 2.6 | piggy fills 3.4 | chart 5.6 | REALITY 7.9 | coffee 8.7 | sale 13.0 | empty piggy 17.1 | end 20.3 | 23.0
const path = require('path');
const DUR = 23.0;   // must equal the duration in reel.html (23.0 * 44100 = 1014300, exact in floating point)
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, kick, snare, hat, pluck, chime, blip, popSfx, whoosh } = S;
const MUSIC = !process.argv.includes('--sfx-only');

const clink = (t, k = 0, v = 0.08) => { tone(t, 0.35, n('E6') * Math.pow(2, k / 12), { type: 'bell', vol: v, decay: 9 }); tone(t, 0.2, n('B6') * Math.pow(2, k / 12), { type: 'sine', vol: v * 0.5, decay: 14 }); };
const thud = (t, v = 0.3) => { tone(t, 0.14, 140, { f1: 60, vol: v, decay: 18, a: 0.001 }); noise(t, 0.06, { vol: v * 0.5, decay: 45, lp: 0.3 }); };

/* ---- home theme (hook + ending): plucky C major sway at 100 bpm, identical start so the loop is seamless ---- */
function homeTheme(t0, len) {
  if (!MUSIC) return;
  const B = 0.3, chords = [['C4', 'E4', 'G4'], ['G3', 'B3', 'D4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4']], roots = ['C2', 'G1', 'A1', 'F1'];
  const mel = ['E5', 'G5', 'C6', 'G5', 'D5', 'G5', 'B5', 'G5', 'C5', 'E5', 'A5', 'E5', 'F5', 'A5', 'C6', 'A5'];
  for (let i = 0; i * B < len - 0.15; i++) {
    const t = t0 + i * B, c = Math.floor(i / 4) % 4;
    if (i % 4 === 0) tone(t, 1.1, n(roots[c]) * 2, { type: 'tri', vol: 0.18, decay: 2.5 });
    pluck(t + 0.15, n(chords[c][i % 3]), 0.075, i % 2 ? 0.35 : -0.35);
    tone(t, 0.5, n(mel[i % 16]), { type: 'bell', vol: 0.09, decay: 6, pan: 0.1 });
    if (i % 2 === 1) hat(t, 0.05);
  }
}
homeTheme(0, 2.6);
popSfx(0.0, 0.1); popSfx(0.2, 0.1);                                 // caption + bubble
for (let i = 0; i < 7; i++) blip(0.35 + i * 0.12, 520 + ((i * 7) % 5) * 70, 0.08);     // speech bubble words
[0, 0.07, 0.14].forEach((d, i) => chime(1.3 + d, n(['E6', 'G6', 'C7'][i]), 0.08));   // coin held up, sparkle

/* ---- EXPECTATION card (2.6) ---- */
whoosh(2.58, 0.12);
['C5', 'E5', 'G5', 'C6', 'E6'].forEach((s, i) => chime(2.62 + i * 0.075, n(s), 0.11, (i - 2) * 0.2));
kick(2.62, 0.45);
for (let i = 0; i < 6; i++) clink(2.7 + i * 0.06, i * 2, 0.04);    // coins popping in

/* ---- upbeat "rich era" loop, 120 bpm from 3.4 to 7.9: C | F | G (one bar = 2 s) ---- */
whoosh(3.4, 0.12);
const U0 = 3.4, B = 0.5;
const bars = [
  { root: 'C2', ch: ['C4', 'E4', 'G4', 'C5'], mel: [[0, 'E5'], [2, 'G5'], [4, 'C6'], [6, 'G5'], [7, 'E5']] },
  { root: 'F2', ch: ['F4', 'A4', 'C5', 'F5'], mel: [[0, 'F5'], [2, 'A5'], [4, 'C6'], [6, 'A5'], [7, 'F5']] },
  { root: 'G2', ch: ['G4', 'B4', 'D5', 'G5'], mel: [[0, 'G5'], [2, 'B5'], [4, 'D6'], [5, 'E6'], [6, 'F6'], [7, 'G6']] },
];
if (MUSIC) bars.forEach((bar, bi) => {
  const t0 = U0 + bi * 4 * B;
  for (let e = 0; e < 8; e++) {
    const t = t0 + e * B / 2;
    if (t > 7.86) break;
    if (e % 2 === 0) kick(t, 0.4);
    if (e % 4 === 2) snare(t, 0.18);
    hat(t, e % 2 ? 0.07 : 0.04);
    tone(t, 0.2, n(bar.root) * (e % 2 ? 2 : 1), { type: 'tri', vol: 0.18, decay: 6 });
    pluck(t, n(bar.ch[[0, 1, 2, 3, 2, 1, 2, 3][e]]), 0.06, e % 2 ? 0.45 : -0.45);
  }
  bar.mel.forEach(([e, s], i) => {
    const t = t0 + e * B / 2; if (t > 7.8) return;
    const next = bar.mel[i + 1] ? bar.mel[i + 1][0] : 8;
    tone(t, (next - e) * B / 2 * 0.92, n(s), { type: 'reed', vol: 0.1, vib: 0.006, a: 0.01, r: 0.05 });
  });
});
// E1: twelve coins land in the slot, rising pitch (landing = 3.4 + 0.25 + i * 0.13 + 0.4)
for (let i = 0; i < 12; i++) clink(4.05 + i * 0.13, i, 0.075);
// E2 (5.6): the savings line climbs 5.9 - 7.4, then "+300%"
whoosh(5.6, 0.12);
tone(5.9, 1.5, 260, { f1: 1040, type: 'tri', vol: 0.05, a: 0.05, r: 0.1 });
popSfx(7.4, 0.14); ['G6', 'C7'].forEach((s, i) => chime(7.42 + i * 0.08, n(s), 0.09));

/* ---- record scratch at 7.9 + REALITY slam at 8.1 ---- */
for (let i = 0; i < 3; i++) {
  tone(7.9 + i * 0.055, 0.06, 1400 - i * 300, { f1: 240, type: 'square', vol: 0.18, a: 0.002, r: 0.01 });
  noise(7.9 + i * 0.055, 0.06, { vol: 0.2, decay: 10, lp: 0.5, hp: 0.3 });
}
tone(8.1, 0.7, 95, { f1: 36, vol: 0.55, decay: 5, a: 0.001 });
noise(8.1, 0.4, { vol: 0.28, decay: 9, lp: 0.25 });
tone(8.1, 0.6, n('F2'), { type: 'tuba', vol: 0.18, decay: 4 }); tone(8.1, 0.6, n('B2'), { type: 'tuba', vol: 0.15, decay: 4 });

/* ---- lazy oom-pah for REALITY: about 92 bpm, Cm | Ab | G | Cm, 8.7 to 20.2 ---- */
const Z0 = 8.7, ZB = 0.65;
const lazy = [
  { bass: ['C2', 'G2'], ch: ['Eb3', 'G3', 'C4'], mel: [[0, 2, 'G4'], [2, 2, 'Eb4']] },
  { bass: ['Ab1', 'Eb2'], ch: ['Eb3', 'Ab3', 'C4'], mel: [[0, 1, 'F4'], [1, 1, 'Eb4'], [2, 2, 'C4']] },
  { bass: ['G1', 'D2'], ch: ['D3', 'G3', 'B3'], mel: [[0, 2, 'D4'], [2, 2, 'B3']] },
  { bass: ['C2', 'G2'], ch: ['Eb3', 'G3', 'C4'], mel: [[0, 2, 'Eb4'], [2, 2, 'C4']] },
];
if (MUSIC) for (let bi = 0; Z0 + bi * 4 * ZB < 20.1; bi++) {
  const bar = lazy[bi % 4], t0 = Z0 + bi * 4 * ZB;
  for (let b = 0; b < 4; b++) {
    const t = t0 + b * ZB; if (t > 20.0) break;
    tone(t, ZB * 0.7, n(bar.bass[b % 2]), { type: 'tuba', vol: 0.26, decay: 3, a: 0.012, f1: n(bar.bass[b % 2]) * 0.985 });
    bar.ch.forEach((s, i) => tone(t + ZB / 2, 0.13, n(s), { type: 'tri', vol: 0.05, decay: 8, pan: (i - 1) * 0.4 }));
  }
  bar.mel.forEach(([b, len, s]) => {
    const t = t0 + b * ZB; if (t > 19.7) return;
    tone(t, len * ZB * 0.95, n(s), { type: 'reed', vol: 0.07, vib: 0.012, vibHz: 5, a: 0.03, r: 0.12, f1: n(s) * 0.972 });
  });
}

/* ---- R1 coffee (8.7): a cup pops in, a winged coin flutters away (cup times = CUPS in reel.html + 8.7) ---- */
[0.45, 1.6, 2.65, 3.0, 3.35].map(t => t + 8.7).forEach((t, i) => {
  popSfx(t, 0.15); thud(t + 0.15, 0.12);
  clink(t + 0.02, -i, 0.06);
  for (let k = 0; k < 6; k++) noise(t + 0.1 + k * 0.07, 0.04, { vol: 0.05, decay: 60, lp: 0.6, hp: 0.4, pan: 0.5 });   // wing flaps
  tone(t + 0.1, 0.5, 1500, { f1: 2400, type: 'sine', vol: 0.04, vib: 0.03, vibHz: 12, pan: 0.6 });                  // "bye" whistle
});

/* ---- R2 sale (13.0) ---- */
whoosh(13.0, 0.12);
for (let t = 13.1; t < 14.1; t += 0.2) tone(t, 0.12, 110, { type: 'square', vol: 0.09, a: 0.004, r: 0.02 });        // phone buzz
['E6', 'A6'].forEach((s, i) => tone(13.25 + i * 0.12, 0.25, n(s), { type: 'bell', vol: 0.09, decay: 8 }));            // SALE banner ding-ding
whoosh(14.2, 0.08);                                                                                                  // phone shrinks to the corner
popSfx(14.35, 0.12);                                                                                                 // cart pops in
[14.9, 15.15, 15.4, 15.65, 15.9].forEach((t, i) => { popSfx(t, 0.12); tone(t, 0.08, 600 + i * 90, { type: 'tri', vol: 0.05, decay: 20 }); });   // items fly into the cart
[15.7, 16.05, 16.35, 16.65, 16.9].forEach((t, i) => thud(t, 0.26 - i * 0.02));                                       // boxes land

/* ---- R3 empty piggy (17.1) ---- */
whoosh(17.1, 0.12);
noise(17.15, 0.25, { vol: 0.06, decay: 6, lp: 0.1, lp1: 0.5, hp: 0.2 });                                            // flip
for (let t = 17.42; t < 18.2; t += 0.075) tone(t, 0.04, 380 + (Math.round(t * 40) % 3) * 40, { type: 'tri', vol: 0.05, decay: 40 });   // hollow rattle
thud(18.08, 0.3); tone(18.09, 0.12, 900, { f1: 500, type: 'square', vol: 0.05, decay: 20 });                        // EMPTY stamp
noise(18.2, 0.5, { vol: 0.04, decay: 5, lp: 0.15 });                                                                 // dust puff
for (let t = 18.25; t < 20.2; t += 0.045) noise(t, 0.03, { vol: 0.025 * Math.min(1, (20.2 - t) / 0.6), decay: 70, lp: 0.4, hp: 0.3, pan: -0.3 });   // moth flutter
['G3', 'F#3', 'F3', 'E3'].forEach((s, i) => tone(18.3 + i * 0.32, i === 3 ? 1.2 : 0.3, n(s), { type: 'tuba', vol: 0.12, vib: i === 3 ? 0.02 : 0.005, vibHz: 6, a: 0.02, r: 0.08 }));   // sad wah-wah

/* ---- ending (20.3): back to the home theme so the loop is seamless ---- */
whoosh(20.3, 0.08);
homeTheme(20.3, 2.7);
popSfx(20.55, 0.1); popSfx(20.65, 0.1);                                                                              // caption + bubble
for (let i = 0; i < 6; i++) blip(20.8 + i * 0.15, 480 + ((i * 5) % 4) * 60, 0.07);                                 // speech bubble words
clink(20.9, 0, 0.05);                                                                                               // "coins left: 1"
[0, 0.07, 0.14].forEach((d, i) => chime(21.55 + d, n(['E6', 'G6', 'C7'][i]), 0.07));                                 // eyes sparkle: "NEXT month"
popSfx(22.3, 0.13);                                                                                                  // share sticker

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'));
