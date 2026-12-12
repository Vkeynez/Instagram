// Soundtrack for "My week in 7 moods" (monday-vs-friday). Every time below matches the scene timeline in reel.html.
//
//   node reels/monday-vs-friday/audio.js              music + sound effects -> out/audio.wav
//   node reels/monday-vs-friday/audio.js --sfx-only   sound effects only    -> out/audio-sfx.wav
//
// Scenes: intro 0 | MON 1.2 | TUE 4.2 | WED 7.0 | THU 9.8 | FRI 12.4 (party from 12.9) | SAT 15.6 | SUN 18.4 | end 21.5
// The music changes mood with each day; all of it is behind the MUSIC flag so --sfx-only keeps only the effects.
const path = require('path');
const DUR = 21.5;                                  // must equal DUR in reel.html
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, kick, snare, hat, pluck, chime, blip, popSfx, whoosh } = S;
const MUSIC = !process.argv.includes('--sfx-only');

// day-sticker slam: a thud + a click, at the start of every day
const slam = (t, v = 1) => { tone(t, 0.14, 170, { f1: 60, vol: 0.34 * v, decay: 16, a: 0.001 }); noise(t, 0.06, { vol: 0.2 * v, decay: 45, lp: 0.5 }); popSfx(t + 0.02, 0.1 * v); };

/* ---- 0.0 intro: title slam, seven chips popping up the scale ---- */
slam(0.02, 1.2);
noise(0.0, 0.3, { vol: 0.12, decay: 7, lp: 0.9, lp1: 0.1, hp: 0.3 });
for (let i = 0; i < 7; i++) tone(0.25 + i * 0.09, 0.08, 520 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11][i] / 12), { type: 'tri', vol: 0.12, decay: 16, pan: (i - 3) * 0.2 });
popSfx(0.18, 0.12); popSfx(0.3, 0.1); popSfx(0.42, 0.1);
if (MUSIC) {
  ['C4', 'E4', 'G4', 'C5'].forEach((s, i) => tone(0.02, 0.3, n(s), { type: 'square', vol: 0.07, decay: 6, pan: (i - 1.5) * 0.3 }));
  kick(0.02, 0.4);
  for (let i = 0; i < 6; i++) snare(0.62 + i * 0.09, 0.08 + i * 0.03);    // fill into Monday
  kick(0.62, 0.3); kick(0.89, 0.3);
}

/* ---- 1.2 MONDAY: sagging tuba oom-pah, 80 bpm, C minor ---- */
slam(1.2);
if (MUSIC) {
  const B = 0.75, bass = ['C2', 'G1', 'Ab1', 'G1'], mel = ['G4', 'Eb4', 'D4', 'C4'];
  for (let b = 0; b < 4; b++) {
    const t = 1.2 + b * B;
    tone(t, B * 0.75, n(bass[b]), { type: 'tuba', vol: 0.3, decay: 3, a: 0.012, f1: n(bass[b]) * 0.97 });
    ['Eb3', 'G3', 'C4'].forEach((s, i) => tone(t + B / 2, 0.14, n(s), { type: 'tri', vol: 0.06, decay: 8, pan: (i - 1) * 0.4 }));
    tone(t + 0.02, B * 0.95, n(mel[b]), { type: 'reed', vol: 0.085, vib: 0.012, vibHz: 5, a: 0.03, r: 0.12, f1: n(mel[b]) * 0.96 });
  }
}
tone(1.65, 0.7, 700, { f1: 140, type: 'tri', vol: 0.15, vib: 0.02, vibHz: 7, a: 0.02, r: 0.1 });       // melting slide whistle (1.65-2.35)
noise(1.7, 0.65, { vol: 0.05, decay: 3, lp: 0.3, lp1: 0.05 });
for (let i = 0; i < 22; i++) noise(1.5 + i * 0.118 + (i % 3) * 0.02, 0.03, { vol: 0.035, decay: 90, hp: 0.6, pan: (i % 5 - 2) * 0.3 });   // rain patter
[2.5, 2.68].forEach((t, i) => tone(t, 0.12, i ? 440 : 587, { type: 'square', vol: 0.09, a: 0.003, r: 0.02 }));   // battery hits 1%
tone(3.05, 0.12, 380, { f1: 760, type: 'tri', vol: 0.13, decay: 10 }); popSfx(3.08, 0.1);                 // white flag pops up

/* ---- 4.2 TUESDAY: jittery caffeine climb, 171 bpm, key creeping up ---- */
whoosh(4.2); slam(4.24, 0.8);
const SIPS = [0.45, 0.88, 1.26, 1.6, 1.9, 2.16].map(t => t + 4.2);
if (MUSIC) {
  const B = 0.35;
  for (let b = 0; b < 8; b++) {
    const t = 4.2 + b * B, up = Math.pow(2, Math.floor(b / 2) / 12), arp = ['G4', 'B4', 'D5', 'G5'];
    kick(t, 0.36); if (b % 2) snare(t, 0.14);
    const div = b < 4 ? 2 : 4;
    for (let k = 0; k < div; k++) { hat(t + k * B / div, k ? 0.07 : 0.045); pluck(t + k * B / div, n(arp[(b * div + k) % 4]) * up, 0.07, k % 2 ? 0.45 : -0.45); }
    tone(t, 0.16, n('G2') * up, { type: 'tri', vol: 0.2, decay: 7 });
  }
}
SIPS.forEach((ts, i) => {
  noise(ts - 0.16, 0.17, { vol: 0.12, decay: 2, lp: 0.15, lp1: 0.7, hp: 0.4 });                           // slurp
  tone(ts - 0.16, 0.17, 300 + i * 40, { f1: 700 + i * 80, type: 'tri', vol: 0.08, a: 0.02, r: 0.02 });
  popSfx(ts + 0.01, 0.13);                                                                                // counter ticks up
  tone(ts + 0.2, 0.05, 900, { f1: 500, vol: 0.07, decay: 30 });                                           // empty cup lands
});
for (let i = 0; i < 9; i++) { const t = 5.85 + i * 0.12; tone(t, 0.05, 1800 + (i % 3) * 500, { f1: 600, type: 'square', vol: 0.045, a: 0.001, r: 0.01 }); noise(t, 0.04, { vol: 0.06, decay: 60, hp: 0.6 }); }   // zaps

/* ---- 7.0 WEDNESDAY: tiptoe pizzicato, then NOPE ---- */
whoosh(7.0); slam(7.04, 0.8);
if (MUSIC) {
  const seq = ['F4', 'A4', 'C5', 'A4', 'F4', 'A4', 'D5', 'C5'];
  for (let i = 0; i < 7; i++) { const t = 7.0 + i * 0.175 + 0.09; if (t > 8.3) break; pluck(t, n(seq[i % 8]), 0.09, i % 2 ? 0.3 : -0.3); if (i % 2 === 0) tone(t, 0.1, n('F2'), { type: 'tri', vol: 0.16, decay: 10 }); }
  // sad "wah wah waaah" after the stamp
  [[8.62, 0.3, 'Bb3'], [8.95, 0.3, 'A3'], [9.28, 0.5, 'Ab3']].forEach(([t, d, s]) => {
    tone(t, d, n(s), { type: 'tuba', vol: 0.2, vib: 0.02, vibHz: 6, a: 0.03, r: 0.08, f1: n(s) * (d > 0.4 ? 0.9 : 0.98) });
    tone(t, d, n(s) * 2, { type: 'reed', vol: 0.06, vib: 0.02, vibHz: 6, a: 0.03, r: 0.08, f1: n(s) * 2 * (d > 0.4 ? 0.9 : 0.98) });
  });
}
popSfx(7.25, 0.12);
for (let i = 0; i < 4; i++) blip(7.35 + i * 0.13, 560 + [0, 1, 3, 5][i] * 60, 0.1);                       // "Is it Friday yet?" (rising, a question)
tone(8.35, 0.2, 150, { f1: 50, vol: 0.45, decay: 12, a: 0.001 }); noise(8.35, 0.1, { vol: 0.28, decay: 30, lp: 0.5 });   // stamp
tone(8.37, 0.22, 147, { type: 'square', vol: 0.12, a: 0.004, r: 0.03 }); tone(8.37, 0.22, 156, { type: 'square', vol: 0.1, a: 0.004, r: 0.03 });  // buzzer
popSfx(9.05, 0.12);

/* ---- 9.8 THURSDAY: hopeful rising bells ---- */
noise(9.76, 0.3, { vol: 0.1, decay: 6, lp: 0.05, lp1: 0.9, hp: 0.3 }); slam(9.84, 0.7);
if (MUSIC) {
  const B = 0.325, ch = [['C4', 'E4', 'G4', 'C5'], ['F4', 'A4', 'C5', 'F5'], ['G4', 'B4', 'D5', 'G5'], ['C5', 'E5', 'G5', 'C6']];
  for (let b = 0; b < 8; b++) {
    const t = 9.8 + b * B, c = ch[Math.floor(b / 2)];
    for (let k = 0; k < 2; k++) chime(t + k * B / 2, n(c[(b % 2) * 2 + k]) * 2, 0.08, k ? 0.35 : -0.35);
    if (b % 2 === 0) { tone(t, B * 2, n(c[0]) / 2, { type: 'tri', vol: 0.13, a: 0.02, r: 0.1 }); c.slice(0, 3).forEach((s, i) => tone(t, B * 2, n(s), { vol: 0.03 + b * 0.004, a: 0.08, r: 0.15, pan: (i - 1) * 0.4 })); kick(t, 0.26); }
    hat(t + B / 2, 0.04);
  }
}
for (let i = 0; i < 12; i++) tone(10.05 + i * 0.105, 0.03, 700 + i * 60, { type: 'square', vol: 0.035, a: 0.001, r: 0.006 });   // loading ticks (bar fills 10.05-11.3)
['E6', 'G6', 'C7'].forEach((s, i) => chime(11.3 + i * 0.07, n(s), 0.11));                                // 80%!
tone(10.1, 0.22, 320, { f1: 820, type: 'tri', vol: 0.11, decay: 4 });                                     // arms go up

/* ---- 12.4 FRIDAY: 4:59 hush, then 133 bpm dance drop at 12.9 ---- */
slam(12.4, 0.8);
[12.5, 12.7].forEach((t, i) => { tone(t, 0.03, i ? 1500 : 1900, { type: 'square', vol: 0.09, a: 0.001, r: 0.008 }); noise(t, 0.02, { vol: 0.06, decay: 120, hp: 0.5 }); });   // tick... tock
if (MUSIC) { tone(12.4, 0.5, n('A1'), { type: 'tuba', vol: 0.12, a: 0.05, r: 0.05 }); noise(12.55, 0.36, { vol: 0.1, decay: 0.5, lp: 0.02, lp1: 0.9, hp: 0.4, a: 0.3 }); }
const FB = 0.45, F0 = 12.9;
tone(F0, 0.5, 110, { f1: 38, vol: 0.5, decay: 6, a: 0.001 });                                             // the drop
noise(F0, 0.7, { vol: 0.16, decay: 5, hp: 0.6 });                                                         // crash / confetti burst
['C6', 'E6', 'G6', 'C7'].forEach((s, i) => chime(F0 + 0.02 + i * 0.05, n(s), 0.1, (i - 1.5) * 0.3));
for (let i = 0; i < 6; i++) popSfx(F0 + 0.1 + i * 0.075, 0.07);                                           // confetti pops
tone(F0 + 0.05, 1.25, 300, { f1: 1500, type: 'tri', vol: 0.05, a: 0.05, r: 0.1 });                        // energy meter runs up
if (MUSIC) {
  const prog2 = [{ r: 'A1', c: ['A3', 'C4', 'E4'] }, { r: 'F1', c: ['F3', 'A3', 'C4'] }, { r: 'G1', c: ['G3', 'B3', 'D4'] }];
  const lead = ['E5', 'A5', 'G5', 'E5', 'C5', 'F5', 'A5', 'C6', 'D5', 'G5', 'B5', 'D6'];
  for (let b = 0; b < 6; b++) {
    const t = F0 + b * FB, P = prog2[Math.floor(b / 2)];
    kick(t, 0.5); hat(t + FB / 2, 0.1); hat(t + FB / 4, 0.04); hat(t + FB * 3 / 4, 0.04);
    if (b % 2) { snare(t, 0.2); noise(t, 0.09, { vol: 0.1, decay: 30, hp: 0.5 }); }                       // clap
    tone(t, 0.15, n(P.r) * 2, { type: 'tri', vol: 0.24, decay: 6 }); tone(t + FB / 2, 0.15, n(P.r) * 4, { type: 'tri', vol: 0.2, decay: 6 });
    P.c.forEach((s, i) => tone(t + FB / 2, 0.16, n(s), { type: 'square', vol: 0.055, decay: 7, pan: (i - 1) * 0.5 }));
    for (let k = 0; k < 2; k++) tone(t + k * FB / 2, FB / 2 * 0.85, n(lead[b * 2 + k]), { type: 'reed', vol: 0.1, a: 0.008, r: 0.04, vib: 0.006 });
  }
}

/* ---- 15.6 SATURDAY: two more party beats, tape-stop, lullaby ---- */
whoosh(15.6); slam(15.64, 0.8);
tone(15.75, 0.45, 520, { f1: 760, type: 'reed', vol: 0.1, vib: 0.03, vibHz: 14, a: 0.01, r: 0.05 });      // party horn
if (MUSIC) {
  for (let b = 0; b < 2; b++) { const t = 15.6 + b * 0.375; kick(t, 0.45); hat(t + 0.19, 0.09); ['A3', 'C4', 'E4'].forEach((s, i) => tone(t + 0.19, 0.14, n(s), { type: 'square', vol: 0.05, decay: 7, pan: (i - 1) * 0.5 })); tone(t, 0.14, n('A2'), { type: 'tri', vol: 0.22, decay: 6 }); }
  tone(16.35, 0.55, 440, { f1: 55, type: 'reed', vol: 0.14, a: 0.005, r: 0.1 });                          // the party runs out of power
  tone(16.35, 0.55, 220, { f1: 30, type: 'tri', vol: 0.16, a: 0.005, r: 0.1 });
  ['E5', 'G5', 'C6', 'G5', 'E5'].forEach((s, i) => tone(16.95 + i * 0.29, 0.9, n(s), { type: 'bell', vol: 0.085, decay: 5, pan: i % 2 ? 0.3 : -0.3 }));   // lullaby
  tone(16.9, 1.5, n('C3'), { vol: 0.05, a: 0.3, r: 0.4 }); tone(16.9, 1.5, n('G3'), { vol: 0.035, a: 0.3, r: 0.4 });
}
tone(16.5, 0.35, 420, { f1: 170, type: 'tri', vol: 0.09, vib: 0.02, a: 0.02, r: 0.08 });                  // slumping over
slam(16.8, 0.9);                                                                                          // 9:01 PM
[17.15, 17.8].forEach(t => { noise(t, 0.4, { vol: 0.1, decay: 2, lp: 0.06, a: 0.15 }); tone(t, 0.4, 95, { f1: 80, type: 'tuba', vol: 0.07, vib: 0.06, vibHz: 22, a: 0.12, r: 0.1 }); tone(t + 0.42, 0.22, 900, { f1: 1300, vol: 0.025, a: 0.05, r: 0.08 }); });   // snore + whistle

/* ---- 18.4 SUNDAY: cosy for a moment, then the 6 PM dread ---- */
if (MUSIC) {
  ['E5', 'G5', 'C6'].forEach((s, i) => chime(18.45 + i * 0.18, n(s), 0.08, (i - 1) * 0.3));
  tone(18.4, 0.65, n('C3'), { vol: 0.06, a: 0.1, r: 0.1 });
  // dread: tritone drone swelling, tremolo cluster creeping up
  tone(19.05, 2.4, n('D2'), { type: 'tuba', vol: 0.2, a: 0.25, r: 0.25, vib: 0.004, vibHz: 4 });
  tone(19.05, 2.4, n('Ab2'), { type: 'tuba', vol: 0.13, a: 0.5, r: 0.25 });
  tone(19.3, 2.2, n('Eb5'), { type: 'reed', vol: 0.045, a: 0.6, r: 0.2, vib: 0.02, vibHz: 11, f1: n('G5') });
  tone(19.3, 2.2, n('D5'), { type: 'reed', vol: 0.04, a: 0.6, r: 0.2, vib: 0.02, vibHz: 9, f1: n('F#5') });
  noise(20.3, 1.15, { vol: 0.12, decay: 0.2, lp: 0.02, lp1: 0.7, hp: 0.4, a: 0.9 });                      // riser into the loop
}
slam(18.4, 0.5);
tone(19.05, 1.6, n('D3'), { type: 'bell', vol: 0.3, decay: 2.2, a: 0.002 }); tone(19.05, 0.2, 90, { f1: 45, vol: 0.4, decay: 10, a: 0.001 });   // the clock strikes six
tone(19.07, 0.3, 500, { f1: 180, type: 'tri', vol: 0.08, a: 0.01, r: 0.05 }); tone(19.55, 0.05, 1200, { vol: 0.08, decay: 40 }); noise(19.55, 0.06, { vol: 0.1, decay: 50, hp: 0.5 });   // tea goes flying, lands
tone(19.2, 0.85, 50, { f1: 85, type: 'tuba', vol: 0.22, a: 0.3, r: 0.1 }); noise(19.2, 0.85, { vol: 0.1, decay: 0.3, lp: 0.04, lp1: 0.2, a: 0.5 });      // MONDAY rises (19.2-20.05)
for (let t = 19.5, k = 0; t < 21.3; k++) { tone(t, 0.12, 70, { f1: 44, vol: 0.34, decay: 16, a: 0.001 }); tone(t + 0.13, 0.1, 62, { f1: 40, vol: 0.22, decay: 18, a: 0.001 }); t += Math.max(0.3, 0.55 - k * 0.05); }   // heartbeat, speeding up
popSfx(20.25, 0.14);                                                                                      // share sticker

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'));
