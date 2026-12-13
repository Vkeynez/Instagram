// Soundtrack for "Meal prep Sunday: expectation vs reality". No voiceover: synthesized music + sound effects.
// Every time below is copied from the scene timeline (SC) in reel.html.
//
//   node reels/meal-prep-sunday/audio.js              music + sound effects -> out/audio.wav
//   node reels/meal-prep-sunday/audio.js --sfx-only   sound effects only    -> out/audio-sfx.wav
//
// Scenes: hook 0 | EXPECTATION 2.4 | chop 3.2 | boxes 5.4 | fridge 7.5 | REALITY 9.1 (slam 9.3) | MON 10.3 |
//         WED 12.6 | takeout 15.5 | end 17.9 | loop 20.5
// Music: bright 120 bpm groove (hook to fridge), record scratch, lazy C-minor oom-pah (Monday), sparse sad tuba
// (Wednesday), "thinking" bass on the phone, and the bright groove again from the order (16.5) to the end, so the
// end flows back into the hook. All music is behind the MUSIC flag.
const path = require('path');
const DUR = 20.5;                                  // must equal DUR in reel.html (SR*DUR must be a whole number: 20.6 is not in floating point)
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, kick, snare, hat, pluck, chime, blip, popSfx, whoosh } = S;
const MUSIC = !process.argv.includes('--sfx-only');

/* ---------- bright groove: 120 bpm, C | Am | F | G, one bar = 2 s ---------- */
const BARS = [
  { r: 'C2', ch: ['C4', 'E4', 'G4'], mel: [[0, 'E5'], [1, 'G5'], [2, 'C6'], [3, 'G5'], [5, 'A5'], [6, 'G5']] },
  { r: 'A1', ch: ['A3', 'C4', 'E4'], mel: [[0, 'C6'], [2, 'B5'], [3, 'A5'], [4, 'E5'], [6, 'A5']] },
  { r: 'F1', ch: ['F3', 'A3', 'C4'], mel: [[0, 'A5'], [1, 'C6'], [2, 'F6'], [4, 'E6'], [5, 'D6'], [6, 'C6']] },
  { r: 'G1', ch: ['G3', 'B3', 'D4'], mel: [[0, 'B5'], [2, 'D6'], [4, 'G5'], [5, 'A5'], [6, 'B5'], [7, 'D6']] },
];
function groove(t0, t1, bar0 = 0, vol = 1) {
  if (!MUSIC) return;
  const B = 0.5;
  for (let e = 0; ; e++) {                         // e = eighth-note index
    const t = t0 + e * B / 2; if (t > t1 - 0.05) break;
    const bar = BARS[(bar0 + Math.floor(e / 8)) % 4], k = e % 8;
    if (k % 2 === 0) kick(t, 0.36 * vol);
    if (k === 2 || k === 6) snare(t, 0.13 * vol);
    hat(t, (k % 2 ? 0.06 : 0.035) * vol);
    tone(t, 0.18, n(bar.r) * (k % 2 ? 4 : 2), { type: 'tri', vol: (k % 2 ? 0.12 : 0.2) * vol, decay: 7 });   // bouncy octave bass
    pluck(t, n(bar.ch[k % 3]) * 2, 0.045 * vol, k % 2 ? 0.4 : -0.4);
    for (const [m, s] of bar.mel) if (m === k) tone(t, 0.3, n(s), { type: 'bell', vol: 0.07 * vol, decay: 6, pan: 0.15 });
  }
}

const slam = (t, v = 1) => { tone(t, 0.14, 170, { f1: 60, vol: 0.3 * v, decay: 16, a: 0.001 }); noise(t, 0.06, { vol: 0.16 * v, decay: 45, lp: 0.5 }); };
const boing = (t, f = 300, v = 0.12) => tone(t, 0.22, f, { f1: f * 2.2, type: 'tri', vol: v, vib: 0.08, vibHz: 18, decay: 9 });

/* ---- 0.0 hook ---- */
groove(0, 2.4, 0);
popSfx(0.02, 0.12);                                                                    // caption already up on frame 0
for (let i = 0; i < 7; i++) popSfx(0.45 + i * 0.09, 0.07 + i * 0.005);                 // MON..SUN chips (HOOK_CHIP)
for (let i = 0; i < 7; i++) tone(0.45 + i * 0.09, 0.07, n('C5') * Math.pow(2, [0, 2, 4, 5, 7, 9, 11][i] / 12), { type: 'tri', vol: 0.06, decay: 18, pan: (i - 3) * 0.2 });
slam(1.2, 0.6); popSfx(1.22, 0.12);                                                    // "7 days. 7 boxes."
['E6', 'G6', 'C7'].forEach((s, i) => chime(0.42 + i * 0.07, n(s), 0.06));             // spoon sparkle

/* ---- 2.4 EXPECTATION card ---- */
whoosh(2.4, 0.14);
['C5', 'E5', 'G5', 'C6', 'E6'].forEach((s, i) => chime(2.45 + i * 0.075, n(s), 0.11, (i - 2) * 0.2));
kick(2.45, 0.45); popSfx(2.64, 0.12);
if (MUSIC) noise(2.75, 0.45, { vol: 0.07, decay: 0.5, lp: 0.03, lp1: 0.8, hp: 0.4, a: 0.35 });   // riser into the groove

/* ---- 3.2 chop montage ---- */
groove(3.2, 9.1, 0, 0.85);
whoosh(3.2, 0.1); slam(3.32, 0.4); popSfx(3.3, 0.1); popSfx(3.45, 0.12);               // day tag, caption, CHOP CHOP!
[0.2, 0.33, 0.46, 0.65, 0.78, 0.91, 1.1, 1.23, 1.36, 1.55, 1.68, 1.81].forEach((c, i) => {   // CHOPS
  const t = 3.2 + c;
  noise(t, 0.05, { vol: 0.2, decay: 55, lp: 0.45, hp: 0.15 });                         // knife on board
  tone(t, 0.07, 240 - (i % 3) * 20, { f1: 120, vol: 0.18, decay: 30, a: 0.001 });
});
for (let v = 0; v < 4; v++) {                                                          // slices hop into the bowl
  const t = 3.2 + 0.12 + (v + 1) * 0.45 - 0.05;
  tone(t, 0.2, 500, { f1: 1100, type: 'tri', vol: 0.06, decay: 8 });
  for (let j = 0; j < 3; j++) tone(t + 0.24 + j * 0.03, 0.05, 900 + j * 150, { f1: 500, vol: 0.05, decay: 30 });   // plop plop plop
}

/* ---- 5.4 seven boxes ---- */
whoosh(5.4, 0.12); slam(5.52, 0.4);
for (let i = 0; i < 7; i++) {
  const t = 5.4 + 0.25 + i * 0.2;                                                      // BOX_T
  popSfx(t, 0.11);
  tone(t + 0.12, 0.05, n('C5') * Math.pow(2, [0, 2, 4, 5, 7, 9, 12][i] / 12) * 2, { type: 'square', vol: 0.05, decay: 30 });   // lid click, rising
  noise(t + 0.12, 0.03, { vol: 0.08, decay: 90, hp: 0.5 });
}
slam(7.15, 0.7); ['C6', 'E6', 'G6', 'C7'].forEach((s, i) => chime(7.17 + i * 0.05, n(s), 0.1));   // 7/7 READY

/* ---- 7.5 fridge ---- */
whoosh(7.5, 0.12); popSfx(7.58, 0.1);
for (let i = 0; i < 7; i++) {
  const t = 7.5 + 0.12 + i * 0.13;                                                     // FILL_T
  tone(t, 0.18, 400 + i * 40, { f1: 800 + i * 60, type: 'tri', vol: 0.05, decay: 9 });
  tone(t + 0.28, 0.08, 160, { f1: 90, vol: 0.16, decay: 24, a: 0.001 });               // box lands on the shelf
}
boing(8.6, 280, 0.12);                                                                 // happy jump
for (let i = 0; i < 8; i++) chime(8.6 + i * 0.06, n(['C6', 'E6', 'G6', 'C7', 'E7', 'G6', 'C7', 'E7'][i]), 0.07, (i % 2 ? 0.4 : -0.4));   // sparkle

/* ---- 9.1 record scratch + 9.3 REALITY slam ---- */
[9.1, 9.17, 9.24].forEach((t, i) => { noise(t, 0.06, { vol: 0.22, decay: 20, lp: 0.6, lp1: 0.2, hp: 0.2 }); tone(t, 0.06, i % 2 ? 900 : 500, { f1: i % 2 ? 300 : 1400, type: 'square', vol: 0.08, decay: 12 }); });
tone(9.3, 0.6, 120, { f1: 34, vol: 0.5, decay: 5, a: 0.001 });                        // sub drop
noise(9.3, 0.12, { vol: 0.2, decay: 25, lp: 0.6 });
if (MUSIC) { tone(9.3, 0.55, n('C2'), { type: 'tuba', vol: 0.24, decay: 4, a: 0.005 }); tone(9.3, 0.55, n('F#2'), { type: 'tuba', vol: 0.18, decay: 4, a: 0.005 }); }
if (MUSIC) [[9.85, 'G2'], [10.05, 'C2']].forEach(([t, k]) => tone(t, 0.22, n(k), { type: 'tuba', vol: 0.16, decay: 6, a: 0.01, f1: n(k) * 0.96 }));   // dun... dun (into Monday)
popSfx(9.46, 0.1); popSfx(9.52, 0.08); popSfx(9.58, 0.08);                            // "the actual week", skull, pizza

/* ---- 10.3 MONDAY night: lazy oom-pah, C minor ---- */
slam(10.42, 0.5); popSfx(10.4, 0.1);
if (MUSIC) {
  const B = 0.575, bass = ['C2', 'G1', 'Ab1', 'G1'];
  for (let b = 0; b < 4; b++) {
    const t = 10.3 + b * B;
    tone(t, B * 0.6, n(bass[b]), { type: 'tuba', vol: 0.26, decay: 3, a: 0.01, f1: n(bass[b]) * 0.97 });
    ['Eb3', 'G3', 'C4'].forEach((s, i) => tone(t + B / 2, 0.12, n(s), { type: 'tri', vol: 0.05, decay: 9, pan: (i - 1) * 0.4 }));
    tone(t + 0.03, B * 0.45, n(['G4', 'Ab4', 'G4', 'F4'][b]), { type: 'reed', vol: 0.06, vib: 0.01, a: 0.03, r: 0.06 });
  }
}
for (let t = 10.5; t < 12.5; t += 0.26) noise(t, 0.07, { vol: 0.06, decay: 30, lp: 0.25, hp: 0.1 });   // munch munch
[0.75, 1.35, 1.9].forEach((e, i) => {                                                  // EAT: a box is gone
  const t = 10.3 + e;
  tone(t, 0.16, 520, { f1: 180, type: 'tri', vol: 0.12, decay: 10 });                  // gulp
  for (let k = 0; k <= i; k++) blip(t + 0.03 + k * 0.08, 380 + k * 60, 0.08);          // NOM (NOM NOM)
  popSfx(t + 0.01, 0.08);
});

/* ---- 12.6 WEDNESDAY: fuzzy friends, fridge closes slowly ---- */
whoosh(12.6, 0.12); slam(12.72, 0.4);
for (let i = 3; i < 7; i++) boing(12.6 + 0.25 + (i - 3) * 0.15 + 0.05, 420 + (i - 3) * 70, 0.09);   // MOULD puffs pop up
tone(13.15, 0.3, 1200, { f1: 1500, type: 'square', vol: 0.05, a: 0.003, r: 0.05 }); slam(13.15, 0.6);   // "!" shock
if (MUSIC) [[13.4, 0.35, 'Bb2'], [13.8, 0.35, 'A2'], [14.2, 0.9, 'Ab2']].forEach(([t, d, s]) => {
  tone(t, d, n(s), { type: 'tuba', vol: 0.2, vib: 0.02, vibHz: 6, a: 0.03, r: 0.08, f1: n(s) * (d > 0.5 ? 0.9 : 0.98) });
  tone(t, d, n(s) * 2, { type: 'reed', vol: 0.05, vib: 0.02, vibHz: 6, a: 0.03, r: 0.08, f1: n(s) * 2 * (d > 0.5 ? 0.9 : 0.98) });
});
popSfx(14.22, 0.1);                                                                    // "*closes fridge slowly*"
tone(14.1, 1.1, 210, { f1: 150, type: 'reed', vol: 0.045, vib: 0.05, vibHz: 9, a: 0.2, r: 0.1 });   // door creak
tone(15.25, 0.18, 110, { f1: 50, vol: 0.4, decay: 14, a: 0.001 }); noise(15.25, 0.08, { vol: 0.16, decay: 40, lp: 0.4 });   // thunk

/* ---- 15.5 takeout ---- */
whoosh(15.5, 0.12); popSfx(15.6, 0.12); slam(15.62, 0.4);
if (MUSIC) for (let i = 0; i < 4; i++) { const t = 15.5 + i * 0.25; pluck(t, n(['A3', 'C4', 'E4', 'C4'][i]), 0.05, i % 2 ? 0.3 : -0.3); tone(t, 0.12, n('A1') * 2, { type: 'tri', vol: 0.12, decay: 9 }); }
tone(16.38, 0.03, 1800, { type: 'square', vol: 0.06, a: 0.001, r: 0.01 }); noise(16.38, 0.02, { vol: 0.06, decay: 120, hp: 0.5 });   // tap ORDER
['G5', 'C6', 'E6'].forEach((s, i) => chime(16.5 + i * 0.06, n(s), 0.09));             // ORDERED
groove(16.5, DUR, 2);                                                                  // bright groove returns (F 16.5, G 18.5, then loops into the C of the hook)
tone(17.25, 0.6, n('E5'), { type: 'bell', vol: 0.2, decay: 4 }); tone(17.55, 0.8, n('C5'), { type: 'bell', vol: 0.2, decay: 3 });   // DING DONG
popSfx(17.27, 0.1);

/* ---- 17.9 end: pizza night ---- */
whoosh(17.9, 0.1);
['E6', 'G6', 'C7', 'E7'].forEach((s, i) => chime(18.1 + i * 0.07, n(s), 0.07, (i - 1.5) * 0.3));   // sparkles
popSfx(18.26, 0.1); slam(18.3, 0.4);                                                  // caption + day tag (after the 0.35 s fade)
popSfx(18.5, 0.1); boing(18.5, 360, 0.07);                                             // "4 fuzzy boxes"
popSfx(18.9, 0.13);                                                                    // tag-a-friend sticker

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'));
