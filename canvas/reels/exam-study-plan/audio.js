// Soundtrack for "Studying for exams: expectation vs reality". Every time below matches the scene timeline in reel.html.
//
//   node reels/exam-study-plan/audio.js              music + sound effects -> out/audio.wav
//   node reels/exam-study-plan/audio.js --sfx-only   sound effects only    -> out/audio-sfx.wav
//
// Scene starts (reel.html SC): hook 0, EXPECTATION 2.4, E1 3.2, E2 5.2, E3 7.2, REALITY 9.2,
// R1 10.0, R2 12.6, R3 15.2, R4 17.6, end 20.2, DUR 23.
const path = require('path');
const DUR = 23;
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, kick, snare, hat, pluck, chime, blip, popSfx, whoosh } = S;
const MUSIC = !process.argv.includes('--sfx-only');

/* ---- night scenes (hook + ending): soft G major study-room arpeggio, same at both ends so the loop is seamless ---- */
function nightKeys(t0, len) {
  if (!MUSIC) return;
  const seq = ['G4', 'B4', 'D5', 'F#5', 'D5', 'B4', 'E5', 'D5', 'A4'];
  for (let i = 0; i * 0.3 < len - 0.2; i++) tone(t0 + 0.02 + i * 0.3, 0.9, n(seq[i % seq.length]), { type: 'bell', vol: 0.08, decay: 5, pan: i % 2 ? 0.3 : -0.3 });
  ['G2', 'D3', 'B3'].forEach((s, i) => tone(t0, len, n(s), { type: 'tri', vol: 0.045 - i * 0.008, a: 0.3, r: 0.4 }));
}
nightKeys(0, 2.4);
popSfx(0.05); popSfx(0.3, 0.12);
for (let i = 0; i < 10; i++) blip(0.5 + i * 0.11, 500 + ((i * 7) % 5) * 70, 0.09);        // "talking", one blip per word
noise(1.6, 0.12, { vol: 0.1, decay: 20, lp: 0.6, hp: 0.4 });                              // the plan flaps up
[0, 0.07, 0.14].forEach((d, i) => chime(1.62 + d, n(['D6', 'G6', 'B6'][i]), 0.1));

/* ---- EXPECTATION card (2.4) ---- */
noise(2.36, 0.3, { vol: 0.16, decay: 6, lp: 0.05, lp1: 0.9, hp: 0.3 });
['G4', 'B4', 'D5', 'G5', 'B5'].forEach((s, i) => chime(2.42 + i * 0.075, n(s), 0.13, (i - 2) * 0.2));
kick(2.42, 0.45);

/* ---- "perfect student" groove: 120 bpm, G | Em7-C | D, one bar per 2-second scene (3.2 to 9.2) ---- */
const U0 = 3.2, B = 0.5;
const bars = [
  { root: 'G2', ch: ['B4', 'D5', 'G5'], mel: [[0, 'D6'], [1.5, 'B5'], [3, 'G5'], [4, 'A5'], [5, 'B5'], [6, 'D6']] },
  { root: 'E2', root2: 'C2', ch: ['G4', 'B4', 'E5'], ch2: ['G4', 'C5', 'E5'], mel: [[0, 'E6'], [1.5, 'D6'], [3, 'B5'], [4, 'C6'], [5, 'E6'], [6, 'G6']] },
  { root: 'D2', ch: ['A4', 'D5', 'F#5'], mel: [[0, 'F#6'], [1, 'E6'], [2, 'D6'], [3, 'A5'], [4, 'D6'], [6, 'A6']], soft: true },
];
if (MUSIC) bars.forEach((bar, bi) => {
  const t0 = U0 + bi * 4 * B, v = bar.soft ? 0.6 : 1;      // third bar is the bedtime scene: same groove, gentler
  for (let e = 0; e < 8; e++) {
    const t = t0 + e * B / 2, second = e >= 4 && bar.root2;
    const root = n(second ? bar.root2 : bar.root), ch = second ? bar.ch2 : bar.ch;
    if (e % 2 === 0) kick(t, 0.4 * v);
    if (e % 4 === 2) { snare(t, 0.16 * v); noise(t + 0.012, 0.08, { vol: 0.1 * v, decay: 40, lp: 0.8, hp: 0.5 }); }   // clap-ish
    hat(t, (e % 2 ? 0.08 : 0.04) * v); if (!bar.soft) hat(t + B / 4, 0.03);
    tone(t, 0.2, root * (e % 4 === 3 ? 2 : 1), { type: 'tri', vol: 0.2 * v, decay: 6 });
    if (e % 2) ch.forEach((s, i) => pluck(t, n(s), 0.055 * v, (i - 1) * 0.5));                                        // off-beat stabs
  }
  bar.mel.forEach(([e, s], i) => {
    const next = bar.mel[i + 1] ? bar.mel[i + 1][0] : 8;
    tone(t0 + e * B / 2, (next - e) * B / 2 * 0.9, n(s), { type: bar.soft ? 'bell' : 'reed', vol: bar.soft ? 0.1 : 0.11, vib: 0.006, a: 0.01, r: 0.05, decay: bar.soft ? 3 : 0 });
  });
});
/* E1 (3.2): notes pop out, highlighter squeaks on every sweep */
whoosh(3.2, 0.1);
[3.4, 3.62, 3.84].forEach((t, i) => { popSfx(t, 0.13); noise(t, 0.08, { vol: 0.08, decay: 30, lp: 0.7, hp: 0.5 }); chime(t + 0.02, n(['B5', 'D6', 'G6'][i]), 0.06, (i - 1) * 0.5); });
for (let i = 0; i < 5; i++) { const t = 3.38 + i * 0.349; tone(t, 0.16, 1500 + (i % 2) * 260, { f1: 2100 + (i % 2) * 260, type: 'tri', vol: 0.035, a: 0.02, r: 0.05 }); noise(t, 0.16, { vol: 0.03, decay: 6, lp: 0.9, hp: 0.8 }); }
/* E2 (5.2): clock racing, finished books landing (BOOKT + 5.2), ding at 8h 00m */
whoosh(5.2);
for (let t = 5.45, k = 0; t < 6.78; k++) { tone(t, 0.018, k % 2 ? 1900 : 1500, { type: 'square', vol: 0.035, a: 0.001, r: 0.004 }); t += Math.max(0.045, 0.12 - k * 0.006); }
[0.5, 0.75, 1.0, 1.25, 1.5].forEach((b, i) => { const t = 5.2 + b; tone(t, 0.09, 170 + i * 14, { f1: 90, vol: 0.2, decay: 20, a: 0.001 }); noise(t, 0.04, { vol: 0.1, decay: 60, lp: 0.5 }); });
chime(6.82, n('D6'), 0.13); chime(6.9, n('G6'), 0.13); chime(6.98, n('B6'), 0.1);
/* E3 (7.2): sticker, dream bubble, two soft snores */
whoosh(7.2);
popSfx(7.3, 0.1); [7.45, 7.53].forEach(t => popSfx(t, 0.06)); chime(7.68, n('A6'), 0.08, 0.3); chime(8.5, n('D7'), 0.05, -0.4);
[7.9, 8.55].forEach(t => { noise(t, 0.34, { vol: 0.07, decay: 2, lp: 0.05, lp1: 0.14, a: 0.12 }); tone(t + 0.36, 0.2, 620, { f1: 760, type: 'sine', vol: 0.025, a: 0.05, r: 0.08 }); });

/* ---- record scratch (9.2) + REALITY slam (9.4) ---- */
for (let i = 0; i < 3; i++) {
  tone(9.2 + i * 0.055, 0.06, 1400 - i * 300, { f1: 240, type: 'square', vol: 0.2, a: 0.002, r: 0.01 });
  noise(9.2 + i * 0.055, 0.06, { vol: 0.22, decay: 10, lp: 0.5, hp: 0.3 });
}
tone(9.4, 0.7, 95, { f1: 36, vol: 0.6, decay: 5, a: 0.001 });
noise(9.4, 0.4, { vol: 0.3, decay: 9, lp: 0.25 });
tone(9.4, 0.6, n('Eb2'), { type: 'tuba', vol: 0.2, decay: 4 }); tone(9.4, 0.6, n('A2'), { type: 'tuba', vol: 0.17, decay: 4 });

/* ---- REALITY music (10.0 to 20.2): tiptoe pizzicato in G minor, then double-time panic from 2 AM on ---- */
const Z0 = 10.0, ZB = 0.6375;                       // 16 beats = 10.2 s
const sneaky = [
  { bass: ['G2', 'D2'], ch: ['Bb3', 'D4', 'G4'], mel: [[0, 1.5, 'D5'], [2, 2, 'Bb4']] },
  { bass: ['Eb2', 'Bb1'], ch: ['G3', 'Bb3', 'Eb4'], mel: [[0, 1, 'C5'], [1, 1, 'Bb4'], [2, 2, 'G4']] },
  { bass: ['C2', 'G2'], ch: ['G3', 'C4', 'Eb4'], mel: [[0, 0.5, 'G4'], [0.5, 0.5, 'Ab4'], [1, 0.5, 'G4'], [1.5, 0.5, 'Ab4'], [2, 0.5, 'Bb4'], [2.5, 0.5, 'C5'], [3, 0.5, 'Bb4'], [3.5, 0.5, 'C5']], fast: true },
  { bass: ['D2', 'A2'], ch: ['F#3', 'A3', 'D4'], mel: [[0, 0.5, 'D5'], [0.5, 0.5, 'Eb5'], [1, 0.5, 'D5'], [1.5, 0.5, 'Eb5'], [2, 0.5, 'F#5'], [2.5, 0.5, 'G5'], [3, 0.5, 'A5'], [3.5, 0.4, 'C6']], fast: true },
];
if (MUSIC) sneaky.forEach((bar, bi) => {
  const t0 = Z0 + bi * 4 * ZB;
  for (let b = 0; b < 4; b++) {
    const t = t0 + b * ZB, f = n(bar.bass[b % 2]);
    if (!bar.fast) {
      tone(t, ZB * 0.6, f, { type: 'tuba', vol: 0.28, decay: 4, a: 0.01, f1: f * 0.985 });
      bar.ch.forEach((s, i) => tone(t + ZB / 2, 0.12, n(s), { type: 'tri', vol: 0.06, decay: 9, pan: (i - 1) * 0.4 }));
    } else {
      for (let h = 0; h < 2; h++) tone(t + h * ZB / 2, ZB * 0.3, f * (h ? 2 : 1), { type: 'tuba', vol: 0.24, decay: 7, a: 0.006 });
      for (let h = 0; h < 4; h++) hat(t + h * ZB / 4, h % 2 ? 0.035 : 0.06);
      kick(t, 0.3); if (b % 2) snare(t, 0.12);
      bar.ch.forEach((s, i) => tone(t + ZB / 4, 0.1, n(s), { type: 'tri', vol: 0.05, decay: 10, pan: (i - 1) * 0.4 }));
      bar.ch.forEach((s, i) => tone(t + ZB * 3 / 4, 0.1, n(s), { type: 'tri', vol: 0.05, decay: 10, pan: (1 - i) * 0.4 }));
    }
  }
  bar.mel.forEach(([b, len, s]) => {
    const f = n(s);
    if (bar.fast) tone(t0 + b * ZB, len * ZB * 0.8, f, { type: 'square', vol: 0.05, decay: 5, a: 0.005, r: 0.03 });
    else tone(t0 + b * ZB, len * ZB * 0.95, f, { type: 'reed', vol: 0.085, vib: 0.012, vibHz: 5, a: 0.03, r: 0.12, f1: f * 0.972 });
  });
});

/* ---- R1 (10.0): desk reshuffle. SWAPS in reel.html start at 0.35, 0.78, 1.16, 1.5, 1.84 and take 0.34 s ---- */
popSfx(10.12, 0.1);
[0.35, 0.78, 1.16, 1.5, 1.84].forEach((s0, i) => {
  const t = 10.0 + s0;
  tone(t, 0.26, 360 + i * 40, { f1: 820 + i * 60, type: 'tri', vol: 0.07, a: 0.02, r: 0.06 });          // the toss
  noise(t, 0.3, { vol: 0.06, decay: 5, lp: 0.3, hp: 0.3 });                                             // the slide across the desk
  tone(t + 0.34, 0.08, 210, { f1: 120, vol: 0.2, decay: 22, a: 0.001 }); noise(t + 0.34, 0.04, { vol: 0.12, decay: 60, lp: 0.6 });   // both set down
});
tone(11.97, 0.16, n('Bb2'), { type: 'square', vol: 0.11, a: 0.004, r: 0.03 }); tone(12.16, 0.3, n('E2'), { type: 'square', vol: 0.11, a: 0.004, r: 0.08 });  // "STUDIED: 0 min" buzzer
noise(11.96, 0.05, { vol: 0.16, decay: 50 });
['G5', 'B5', 'D6'].forEach((s, i) => chime(12.24 + i * 0.07, n(s), 0.08));                               // proud of the tidy desk

/* ---- R2 (12.6): episodes tick over at EPS + 12.6 ---- */
whoosh(12.6, 0.1);
popSfx(12.75, 0.1);
[0.55, 0.95, 1.3, 1.58, 1.8].forEach((e, i) => {
  const t = 12.6 + e;
  tone(t, 0.07, 520 + i * 70, { type: 'tri', vol: 0.11, decay: 14 }); tone(t + 0.07, 0.13, 780 + i * 105, { type: 'tri', vol: 0.11, decay: 9 });   // "next episode" bloop, creeping up
});
for (let i = 0; i < 9; i++) noise(12.9 + i * 0.21 + (i % 2) * 0.04, 0.035, { vol: 0.05, decay: 70, lp: 0.9, hp: 0.6 });   // popcorn
popSfx(14.58, 0.13);                                                                                     // "ok LAST one"

/* ---- R3 (15.2): can crack, racing heartbeat, gulps ---- */
whoosh(15.2, 0.1);
noise(15.26, 0.03, { vol: 0.2, decay: 90, hp: 0.5 }); noise(15.3, 0.5, { vol: 0.07, decay: 5, lp: 1, hp: 0.85 });   // crack + fizz
for (let t = 15.42, k = 0; t < 17.5; k++) {                                                             // heartbeat speeding up
  tone(t, 0.09, 78, { f1: 52, vol: 0.2, decay: 18, a: 0.002 }); tone(t + 0.1, 0.08, 70, { f1: 48, vol: 0.13, decay: 20, a: 0.002 });
  t += Math.max(0.24, 0.42 - k * 0.03);
}
[15.55, 16.56].forEach(t => [0, 0.16].forEach(d => tone(t + d, 0.1, 190, { f1: 330, type: 'sine', vol: 0.12, a: 0.01, r: 0.03 })));   // gulp gulp
for (let i = 0; i < 6; i++) { const t = 15.45 + i * 0.34; if (i % 2) popSfx(t, 0.08); else { tone(t, 0.1, 1200, { f1: 300, type: 'square', vol: 0.05, a: 0.002, r: 0.02 }); noise(t, 0.06, { vol: 0.06, decay: 40, hp: 0.6 }); } }   // zaps and question marks

/* ---- R4 (17.6): textbooks slam down at DROPS + 17.6, countdown racing, dawn ---- */
whoosh(17.6, 0.1);
[0.25, 0.55, 0.85, 1.15, 1.45, 1.75].forEach((d, i) => {
  const t = 17.6 + d;
  tone(t, 0.16, 150 - i * 8, { f1: 55, vol: 0.34, decay: 14, a: 0.001 }); noise(t, 0.08, { vol: 0.2, decay: 35, lp: 0.4 });
  noise(t - 0.2, 0.2, { vol: 0.04, decay: 2, lp: 0.2, lp1: 0.7, hp: 0.3, a: 0.1 });                     // falling
});
for (let t = 17.8, k = 0; t < 19.9; k++) { tone(t, 0.016, k % 2 ? 2000 : 1600, { type: 'square', vol: 0.028, a: 0.001, r: 0.004 }); t += Math.max(0.04, 0.11 - k * 0.003); }
for (let i = 0; i < 10; i++) noise(17.75 + i * 0.2, 0.07, { vol: 0.045, decay: 30, lp: 0.9, hp: 0.7, pan: i % 2 ? 0.5 : -0.5 });   // pages flipping
[[19.72, 0.1, 'D5'], [19.84, 0.08, 'D5'], [19.94, 0.24, 'A5']].forEach(([t, d, s]) => tone(t, d, n(s), { type: 'reed', vol: 0.09, vib: 0.02, vibHz: 9, a: 0.01, r: 0.04, f1: n(s) * 1.04 }));   // dawn: a tiny rooster

/* ---- ending (20.2): back to the night arpeggio so the loop is seamless ---- */
nightKeys(20.2, 2.8);
popSfx(20.25, 0.12); popSfx(20.5, 0.12);
for (let i = 0; i < 9; i++) blip(20.7 + i * 0.12, 500 + ((i * 5) % 5) * 70, 0.09);
noise(21.78, 0.12, { vol: 0.1, decay: 20, lp: 0.6, hp: 0.4 });
[0, 0.07, 0.14].forEach((d, i) => chime(21.8 + d, n(['D6', 'G6', 'B6'][i]), 0.1));
popSfx(21.9, 0.14);                                                                                     // share sticker

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'));
