// Soundtrack for "Me trying to sleep vs my brain at 2 AM". No voiceover.
// Every time below is copied from the scene list (SC) in reel.html; retime both together.
//
//   node reels/brain-at-2am/audio.js              music + sound effects -> out/audio.wav
//   node reels/brain-at-2am/audio.js --sfx-only   sound effects only    -> out/audio-sfx.wav
//
// Scenes: hook 0-2.3 | brain pops in 2.3-4.3 | awkward wave 4.3-6.8 | cymbals 6.8-8.8 | fish 8.8-11.3
//         clock 11.3-13.3 | 7:00 alarm 13.3-17.4 | the next night 17.4-20.0
const path = require('path');
const S = require('../../lib/synth')(20);
const { n, tone, noise, kick, snare, hat, pluck, chime, blip, popSfx, whoosh } = S;
const MUSIC = !process.argv.includes('--sfx-only');

/* ---- lullaby music box: the opening and the ending use the same phrase so the loop is seamless ---- */
function lullaby(t0, len) {
  if (!MUSIC) return;
  const seq = ['E5', 'G5', 'C6', 'G5', 'D5', 'G5', 'B5', 'G5'];
  for (let i = 0; i * 0.32 < len - 0.2; i++) tone(t0 + 0.02 + i * 0.32, 0.9, n(seq[i % seq.length]), { type: 'bell', vol: 0.08, decay: 5, pan: i % 2 ? 0.3 : -0.3 });
  tone(t0, len, n('C3'), { vol: 0.05, a: 0.3, r: 0.4 }); tone(t0, len, n('G3'), { vol: 0.035, a: 0.3, r: 0.4 });
}
lullaby(0, 2.3);
for (let i = 0; i < 3; i++) tone(0.6 + i * 0.6, 0.5, 180, { f1: 150, type: 'sine', vol: 0.03, a: 0.2, r: 0.2 });   // soft breathing
popSfx(0.02, 0.1);

/* ---- the brain's party theme: sneaky staccato, 120 bpm (beat 0.5 s), 2.3 to 13.3 ---- */
const P0 = 2.3, B = 0.5;
const prog4 = [
  { root: 'D2', ch: ['D4', 'F4', 'A4'] }, { root: 'Bb1', ch: ['D4', 'F4', 'Bb4'] },
  { root: 'G1', ch: ['D4', 'G4', 'Bb4'] }, { root: 'A1', ch: ['C#4', 'E4', 'A4'] },
];
const sneak = ['D5', 'F5', 'A5', 'G5', 'F5', 'E5', 'D5', 'C#5'];
if (MUSIC) for (let bar = 0; bar < 11; bar++) {
  const t0 = P0 + bar * 2 * B;   // one chord per 2 beats (1 s)
  const hb = prog4[bar % 4];
  const thin = t0 >= 8.8 && t0 < 11.3;   // the fish scene: drop the drums, leave the bass ticking
  for (let e = 0; e < 4; e++) {
    const t = t0 + e * B / 2;
    if (t >= 13.3) break;
    if (!thin) { if (e % 2 === 0) kick(t, 0.32); if (e === 2) snare(t, 0.14); hat(t + B / 4, 0.05); }
    tone(t, 0.16, n(hb.root) * (e % 2 ? 2 : 1), { type: 'tri', vol: thin ? 0.13 : 0.18, decay: 9 });
    if (!thin) pluck(t + B / 4, n(hb.ch[e % 3]), 0.05, e % 2 ? 0.4 : -0.4);
  }
  if (!thin) sneak.slice((bar % 2) * 4, (bar % 2) * 4 + 4).forEach((s, i) => {
    const t = t0 + i * B / 2; if (t < 13.3) tone(t, 0.12, n(s), { type: 'reed', vol: 0.07, decay: 10, pan: 0.15 });
  });
}

/* ---- brain pops in (scene 2.3) ---- */
whoosh(2.3, 0.12); popSfx(2.3, 0.14);                                   // caption swap
tone(2.5, 0.3, 260, { f1: 880, type: 'tri', vol: 0.16, decay: 4 });     // boing as it springs up
[0, 0.06, 0.12].forEach((d, i) => chime(2.52 + d, n(['A5', 'D6', 'F6'][i]), 0.08, (i - 1) * 0.3));
for (let i = 0; i < 8; i++) noise(3.1 + i * 0.09, 0.06, { vol: 0.05, decay: 30, lp: 0.4, hp: 0.2, pan: i % 2 ? 0.3 : -0.3 });  // hand rubbing

/* ---- awkward wave (scene 4.3) ---- */
[0, 0.07, 0.14].forEach((d, i) => tone(4.42 + d, 0.08, 500 + i * 180, { f1: 800 + i * 180, vol: 0.12, decay: 20 }));   // thought bubble bloops
for (let i = 0; i < 6; i++) blip(4.45 + i * 0.12, 600 + ((i * 3) % 4) * 60, 0.06);   // brain "talking"
// eyes snap open at 4.3 + 1.15
tone(5.45, 0.08, 1800, { f1: 2600, type: 'square', vol: 0.09, a: 0.001 });
tone(5.45, 0.5, n('E5'), { type: 'reed', vol: 0.1, decay: 3 }); tone(5.45, 0.5, n('Bb5'), { type: 'reed', vol: 0.1, decay: 3 });
noise(5.45, 0.08, { vol: 0.12, decay: 40 });
tone(6.05, 0.5, 520, { f1: 430, type: 'tri', vol: 0.08, vib: 0.04, vibHz: 9 });   // cringe wobble

/* ---- cymbals (scene 6.8, clashes = CLASH in reel.html + 6.8) ---- */
[0.2, 0.7, 1.2, 1.45, 1.7].map(t => t + 6.8).forEach((t, i) => {
  noise(t, 0.9, { vol: 0.34, decay: 4.5, lp: 0.9, hp: 0.55, pan: i % 2 ? 0.25 : -0.25 });
  noise(t, 0.05, { vol: 0.25, decay: 60, lp: 1 });
  tone(t, 0.6, 3150, { type: 'bell', vol: 0.03, decay: 6 });
});

/* ---- fish (scene 8.8) ---- */
[0, 0.07, 0.14].forEach((d, i) => tone(8.92 + d, 0.08, 500 + i * 180, { f1: 800 + i * 180, vol: 0.12, decay: 20 }));
for (let i = 0; i < 5; i++) blip(8.95 + i * 0.13, 640 + ((i * 2) % 3) * 70, 0.06);
[9.5, 9.75].forEach(t => tone(t, 0.12, 300, { f1: 900, vol: 0.1, decay: 12 }));   // bubble bloops
for (let c = 0; c < 4; c++) for (let k = 0; k < 3; k++) tone(9.8 + c * 0.38 + k * 0.045, 0.03, 4400, { vol: 0.035, a: 0.002, r: 0.01, pan: 0.5 });   // crickets
[9.7, 9.95, 10.2].forEach(t => popSfx(t, 0.06));   // the three dots

/* ---- clock flips 2:00 -> 4:37 (scene 11.3, flips = FLIP_T + 11.3) ---- */
whoosh(11.3, 0.1);
[0.35, 0.6, 0.8, 0.97, 1.12, 1.25, 1.36, 1.46].map(t => t + 11.3).forEach((t, i) => {
  tone(t, 0.03, 2200 + i * 90, { type: 'square', vol: 0.06, a: 0.001, r: 0.006 });
  noise(t, 0.03, { vol: 0.08, decay: 90, hp: 0.5 });
});
tone(11.4, 1.35, 300, { f1: 900, type: 'tri', vol: 0.05, a: 0.1, r: 0.05 });   // rising time-warp
tone(12.85, 0.6, n('A3'), { type: 'tuba', vol: 0.14, decay: 3 }); tone(12.85, 0.6, n('Eb4'), { type: 'tuba', vol: 0.1, decay: 3 });

/* ---- 7:00 alarm (scene 13.3, ringing from 13.5 to 16.4) ---- */
noise(13.25, 0.4, { vol: 0.12, decay: 6, lp: 0.08, lp1: 0.8, hp: 0.3 });   // iris whoosh
for (let t = 13.5; t < 16.4; t += 0.24) {
  for (let k = 0; k < 2; k++) { tone(t + k * 0.06, 0.04, 2100, { type: 'square', vol: 0.09, a: 0.002, r: 0.006 }); tone(t + k * 0.06, 0.04, 2640, { type: 'square', vol: 0.045, a: 0.002, r: 0.006 }); }
}
for (let i = 0; i < 6; i++) {   // the brain snores (cycle about 1.85 s, matches the bubble)
  const t = 13.4 + i * 1.85;   // mouth "o" phase of sin(lt * 3.4) in reel.html
  if (t > 17.2) break;
  noise(t, 0.5, { vol: 0.07, decay: 1.5, lp: 0.05, a: 0.15 });
  tone(t, 0.5, 90, { f1: 70, type: 'tuba', vol: 0.08, a: 0.15, r: 0.15 });
}
popSfx(13.9, 0.12);                                                     // "Brain: fully rested"
popSfx(15.1, 0.14);                                                     // "Me: 0 hours of sleep"
if (MUSIC) [['G3', 0.0], ['F#3', 0.32], ['F3', 0.64], ['E3', 0.96]].forEach(([s, d], i) =>   // sad trombone
  tone(15.2 + d, i === 3 ? 0.9 : 0.3, n(s), { type: 'tuba', vol: 0.16, vib: i === 3 ? 0.02 : 0, vibHz: 5, a: 0.02, r: 0.08, f1: i === 3 ? n(s) * 0.97 : null }));

/* ---- the next night (scene 17.4): back to the lullaby, then the brain peeks ---- */
noise(17.36, 0.35, { vol: 0.08, decay: 6, lp: 0.06, lp1: 0.5, hp: 0.3 });
lullaby(17.4, 2.6);
tone(18.55, 0.3, 240, { f1: 700, type: 'tri', vol: 0.12, decay: 5 });   // peek boing
noise(18.95, 0.18, { vol: 0.06, decay: 12, lp: 0.9, hp: 0.6 });         // "psst"
noise(19.15, 0.12, { vol: 0.04, decay: 14, lp: 0.9, hp: 0.6 });
popSfx(18.95, 0.1);
popSfx(17.72, 0.1);                                                     // "The next night:" caption pops after the fade

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'));
