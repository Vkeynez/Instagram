// Soundtrack for "Beginner vs Champion": an original synthesized brass-and-drum fanfare bounce, crowd murmur and cheers
// (filtered noise), effects, and the voiceover (voice.js) with everything else ducked under it. Times come from
// timing.js, the same source reel.html uses.
//   node reels/beginner-vs-champion/audio.js   -> out/audio.wav
const path = require('path');
require('./voice')();
const TM = require('./timing')(), A = TM.T0, LEN = TM.LEN, B = TM.B, DUR = TM.DUR;
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, kick, snare, hat, chime, popSfx, whoosh } = S;
for (const id in A) S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), A[id] + TM.LEAD, { vol: 0.95 });

/* ---------- music: 64 beats over DUR (16 bars), so the loop lands on a bar line. Original tune. ---------- */
const BT = DUR / 64;
const brass = (t, d, s, v, pan = 0) => { tone(t, d, n(s), { type: 'reed', vol: v, a: 0.02, r: 0.05, vib: 0.006, pan }); tone(t, d, n(s) * 1.004, { type: 'tuba', vol: v * 0.6, a: 0.025, r: 0.05, pan: -pan }); };
const BARS = [
  { r: 'C2', f: 'G1', ch: ['E4', 'G4', 'C5'], mel: [[0, 'C5', .4], [.5, 'C5', .4], [1, 'G5', .9], [2.5, 'E5', .4], [3, 'F5', .4], [3.5, 'G5', .4]] },
  { r: 'F2', f: 'C2', ch: ['F4', 'A4', 'C5'], mel: [[0, 'A5', .9], [1.5, 'F5', .4], [2, 'C6', 1.2]] },
  { r: 'D2', f: 'A1', ch: ['F4', 'A4', 'D5'], mel: [[0, 'D5', .4], [.5, 'F5', .4], [1, 'A5', .9], [2, 'G5', .4], [2.5, 'F5', .4], [3, 'E5', .7]] },
  { r: 'G1', f: 'D2', ch: ['D4', 'G4', 'B4'], mel: [[0, 'D5', .9], [1, 'G5', .4], [1.5, 'B5', .4], [2, 'D6', .9], [3, 'B5', .4], [3.5, 'G5', .4]] },
];
const flop = A.swimB + B.flop, drop = A.jumpB + B.drop, fall = A.runB + B.fall;
const stops = [[flop - 0.55, flop + 0.8], [fall - 0.05, fall + 0.7], [drop + 0.1, drop + 0.7]];   // the band stops for the gags
const quiet = t => stops.some(([a, b]) => t >= a && t < b);
for (let bar = 0; bar < 16; bar++) {
  const P = BARS[bar % 4], t0 = bar * 4 * BT;
  for (let b = 0; b < 4; b++) {
    const t = t0 + b * BT; if (quiet(t)) continue;
    if (b % 2 === 0) kick(t, 0.34); else snare(t, 0.12);
    hat(t + BT / 2, 0.05);
    tone(t, BT * 0.5, n(b % 2 ? P.f : P.r), { type: 'tuba', vol: 0.2, decay: 5, a: 0.008 });
    P.ch.forEach((s, i) => brass(t + BT / 2, BT * 0.22, s, 0.022, (i - 1) * 0.4));
  }
  if (bar % 4 === 3) for (let k = 0; k < 4; k++) { const t = t0 + 3 * BT + k * BT / 4; if (!quiet(t)) snare(t, 0.05 + k * 0.02); }
  for (const [b, s, d] of P.mel) { const t = t0 + b * BT; if (!quiet(t)) brass(t, d * BT, s, 0.055, 0.1); }
}

/* ---------- crowd ---------- */
for (let t = 0, i = 0; t < DUR; t += 0.5, i++) noise(t, Math.min(0.9, DUR - t), { vol: 0.035 + 0.012 * Math.sin(i * 1.7), decay: 1.2, a: 0.35, lp: 0.09, hp: 0.05, pan: Math.sin(i) * 0.5 });
function cheer(t, d, v) {
  noise(t, d, { vol: v, decay: 2.2 / d, a: d * 0.3, lp: 0.22, hp: 0.08, pan: -0.4 });
  noise(t + 0.05, d - 0.05, { vol: v * 0.8, decay: 2.4 / d, a: d * 0.35, lp: 0.35, hp: 0.15, pan: 0.4 });
  for (let i = 0; i < 6; i++) tone(t + 0.1 + i * d * 0.1, 0.25, 700 + i * 130, { f1: 1000 + i * 120, type: 'tri', vol: v * 0.12, decay: 6, pan: (i % 2 ? 0.6 : -0.6) });
}

/* ---------- effects ---------- */
const beep = t => tone(t, 0.16, 1050, { type: 'square', vol: 0.11, a: 0.003 });
const boing = (t, f = 260, v = 0.22) => tone(t, 0.42, f, { f1: f * 2.1, type: 'tri', vol: v, vib: 0.12, vibHz: 16, decay: 6 });
const whistle = (t, d = 0.3, v = 0.07) => tone(t, d, 2300, { vol: v, vib: 0.04, vibHz: 28, a: 0.01 });
const thud = (t, v = 0.35) => { tone(t, 0.2, 140, { f1: 45, vol: v, decay: 14, a: 0.001 }); noise(t, 0.09, { vol: v * 0.45, decay: 35, lp: 0.4 }); };
function splash(t, v, d) {
  noise(t, d, { vol: v, decay: 4.5 / d, lp: 0.75, lp1: 0.1, hp: 0.12 });
  noise(t + 0.04, d * 0.8, { vol: v * 0.6, decay: 5 / d, lp: 0.3, pan: -0.5 });
  for (let i = 0; i < Math.round(d * 14); i++) tone(t + 0.12 + i * d * 0.05, 0.06, 900 + (i * 397) % 1300, { f1: 1800 + (i * 211) % 900, vol: v * 0.14, decay: 30, pan: (i % 2 ? 0.6 : -0.6) });
}

// hook
chime(0.03, n('G5'), 0.08); chime(0.12, n('C6'), 0.08);
popSfx(A.hook + B.champWord, 0.07); cheer(A.hook + B.gamesWord + 0.55, 0.9, 0.1);
// swim
whoosh(A.swimA, 0.1); beep(A.swimA + 0.04);
whoosh(A.swimA + B.launch, 0.1); splash(A.swimA + B.entry, 0.17, 0.55);
tone(A.swimB + 0.35, B.tip - 0.4, 500, { f1: 900, type: 'tri', vol: 0.035, vib: 0.25, vibHz: 7 });     // wobble
tone(A.swimB + B.tip, B.flop - B.tip, 1500, { f1: 350, vol: 0.06, vib: 0.02 });                           // falling slide whistle
splash(flop, 0.6, 0.9); splash(flop + 0.06, 0.3, 0.75); thud(flop, 0.5);
tone(flop, 0.6, 90, { f1: 32, vol: 0.4, decay: 5, a: 0.001 });
popSfx(flop + 0.55, 0.14);                                                                               // Sprout surfaces
// sprint
whoosh(A.runA, 0.16); beep(A.runA + 0.05);
whoosh(A.runA + B.gone, 0.17); whoosh(A.runA + B.gone + 0.12, 0.1);
whistle(A.runB - 0.12, 0.22);
tone(fall, 0.3, 900, { f1: 250, type: 'tri', vol: 0.11 }); thud(fall + 0.3, 0.4); boing(fall + 0.34, 240, 0.18);
// high jump
whoosh(A.jumpA, 0.14);
tone(A.jumpA + B.takeoff, B.land - B.takeoff, 420, { f1: 900, vol: 0.03, vib: 0.02 }); whoosh(A.jumpA + B.takeoff, 0.1);
thud(A.jumpA + B.land, 0.3); cheer(A.jumpA + B.land + 0.02, 0.8, 0.13);
for (let i = 0; i < 6; i++) popSfx(A.jumpB + 0.1 + i * 0.29, 0.035);                                      // strolling steps
chime(A.jumpB + B.pose, n('E6'), 0.05);
tone(drop, 0.2, 800, { f1: 300, type: 'tri', vol: 0.08 }); thud(drop + 0.2, 0.25); boing(drop + 0.2, 270, 0.3);
boing(drop + 0.45, 340, 0.12);
// podium
const P = A.podium;
whoosh(P, 0.13); cheer(P + 0.02, 0.7, 0.07);
chime(P + B.medalC, n('C6'), 0.08); chime(P + B.medalC + 0.06, n('G6'), 0.06);
boing(P + B.hop, 300, 0.07); thud(P + B.hop + 0.45, 0.14);
chime(P + B.medalS, n('C6'), 0.08); chime(P + B.medalS + 0.06, n('G6'), 0.06);
B.cards.forEach((c, i) => { popSfx(P + c, 0.1); chime(P + c + 0.02, n(['E6', 'G6', 'C7'][i]), 0.08); });
cheer(P + B.cards[2], LEN.podium - B.cards[2] + 0.5, 0.18);
whistle(A.cta - 0.45, 0.18, 0.05); whistle(A.cta - 0.2, 0.25, 0.06);
// cta
popSfx(A.cta + 0.25, 0.09); chime(A.cta + LEN.cta - 0.4, n('G5'), 0.09); cheer(A.cta + LEN.cta - 0.6, 0.6, 0.06);

S.write(path.join(__dirname, 'out', 'audio.wav'), { duck: 0.25, peak: 0.8 });
