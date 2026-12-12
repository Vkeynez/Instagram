// Soundtrack for the kids counting reel. Every time below matches the scene timeline in reel.html.
//
//   node reels/kids-counting/audio.js              music + sound effects + voiceover -> out/audio.wav
//   node reels/kids-counting/audio.js --sfx-only   sound effects + voiceover, no music -> out/audio-sfx.wav
//
// Timeline: 8 scenes of 3.0 s (hook, one, two, three, four, five, recap, ending) = 24 s.
// Music is a gentle nursery waltz at 120 BPM (beat 0.5 s, bar 1.5 s), so every scene is exactly two bars.
const path = require('path');
const DUR = 24;
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, hat, pluck, chime, popSfx, whoosh, mixWav } = S;
const MUSIC = !process.argv.includes('--sfx-only');
const durs = require('./voice')();          // neural text-to-speech (cached) -> out/vo/*.wav
console.log('voice clip lengths', durs);
const vo = id => path.join(__dirname, 'out', 'vo', id + '.wav');
const BEAT = 0.5, BAR = 1.5;
const SCALE = ['C5', 'D5', 'E5', 'F5', 'G5'];          // one step up the scale for every number

/* ---- music: nursery waltz in C, oom-pah-pah + music-box tune ---- */
const CH = {
  C: { bass: 'C3', ch: ['E4', 'G4', 'C5'] },
  F: { bass: 'F2', ch: ['F4', 'A4', 'C5'] },
  G: { bass: 'G2', ch: ['D4', 'G4', 'B4'] },
};
const BARS = [                       // [chord, tune (one note per beat, '-' = hold/rest)]
  ['C', 'E5 G5 C6'], ['G', 'B5 A5 G5'],      // hook
  ['C', 'C5 E5 G5'], ['F', 'A5 G5 F5'],      // one   (tune starts on C)
  ['G', 'D5 G5 B5'], ['C', 'C6 G5 E5'],      // two   (starts on D)
  ['C', 'E5 G5 C6'], ['F', 'A5 F5 A5'],      // three (starts on E)
  ['F', 'F5 A5 C6'], ['G', 'B5 G5 D5'],      // four  (starts on F)
  ['C', 'G5 E5 G5'], ['G', 'D6 B5 G5'],      // five  (starts on G)
  ['C', '- - -'], ['G', '- - -'],            // recap: the counting chimes are the tune
  ['C', 'C6 G5 E5'], ['G', 'G5 B5 D6'],      // ending, leads back into bar 1
];
if (MUSIC) BARS.forEach(([c, tune], bi) => {
  const t0 = bi * BAR, k = CH[c];
  tone(t0, 0.42, n(k.bass), { type: 'tri', vol: 0.34, decay: 4, a: 0.01 });
  tone(t0, 0.42, n(k.bass) * 2, { type: 'sine', vol: 0.1, decay: 5 });
  for (const b of [1, 2]) {
    k.ch.forEach((s, i) => pluck(t0 + b * BEAT, n(s), 0.075, (i - 1) * 0.4));
    hat(t0 + b * BEAT, 0.04);
  }
  tune.split(' ').forEach((s, b) => { if (s !== '-') tone(t0 + b * BEAT + 0.01, 0.9, n(s), { type: 'bell', vol: 0.16, decay: 5, pan: b % 2 ? 0.25 : -0.25 }); });
});

/* ---- sound-effect helpers ---- */
const ding = (t, i, v = 0.13) => { chime(t, n(SCALE[i]), v); chime(t, n(SCALE[i]) * 2, v * 0.5); };       // numeral appears
const sparkle = (t, v = 0.08) => ['E6', 'G6', 'C7'].forEach((s, i) => chime(t + i * 0.07, n(s), v, (i - 1) * 0.4));   // mascot cheers
const boing = (t, v = 0.1) => tone(t, 0.22, 260, { f1: 620, type: 'tri', vol: v, decay: 6 });
const thud = (t, v = 0.16) => tone(t, 0.1, 150, { f1: 75, vol: v, decay: 20 });
const quack = (t, v = 0.11, f = 520) => { for (const d of [0, 0.13]) tone(t + d, 0.09, f, { f1: f * 0.72, type: 'reed', vol: v, a: 0.004, r: 0.02, vib: 0.03, vibHz: 40 }); };
const scene = i => { if (i) whoosh(i * 3, 0.1); };

/* ---- 0-3 hook: "Let's count to five, with the blob!" ---- */
mixWav(vo('hook'), 0.27);       // speech 0.30-2.49
for (let i = 0; i < 5; i++) { popSfx(0.15 + i * 0.16, 0.12); chime(0.15 + i * 0.16, n(SCALE[i]), 0.07, (i - 2) * 0.3); }   // 1 2 3 4 5 pop in
popSfx(0.3, 0.1);                 // caption
popSfx(1.8, 0.14);                // "with the blob!" sticker
sparkle(2.5); boing(2.7, 0.08);   // mascot cheer

/* ---- the five number scenes (scene start = 3, 6, 9, 12, 15) ---- */
// T1 = when the phrase starts and the first item pops, G = gap between items, C = cheer (all copied from reel.html)
const NUM = [
  { id: 'n1', T1: 0.85, G: 0, C: 2.0 },
  { id: 'n2', T1: 0.91, G: 0.55, C: 2.4 },
  { id: 'n3', T1: 0.95, G: 0.35, C: 2.2 },
  { id: 'n4', T1: 0.98, G: 0.3, C: 2.5 },
  { id: 'n5', T1: 1.07, G: 0.25, C: 2.6 },
];
NUM.forEach((v, k) => {
  const s0 = 3 + k * 3;
  scene(k + 1);
  mixWav(vo(v.id), s0 + 0.27);     // trimmed clip: speech starts at s0 + 0.30
  ding(s0 + 0.3, k); popSfx(s0 + 0.3, 0.1);          // big numeral
  popSfx(s0 + 0.42, 0.08);                           // number-word sticker
  for (let i = 0; i <= k; i++) {
    const t = s0 + v.T1 + i * v.G, pan = k ? (i / k - 0.5) * 0.8 : 0;
    if (k === 0) {                                   // sun: warm shimmer
      ['C5', 'E5', 'G5', 'C6', 'E6'].forEach((s, j) => chime(t + j * 0.06, n(s), 0.09, (j - 2) * 0.25));
      popSfx(t, 0.14);
    } else if (k === 1) {                            // balloons: rubbery rise, then pop into place
      tone(t, 0.4, 300 + i * 60, { f1: 900 + i * 120, type: 'tri', vol: 0.1, a: 0.02, r: 0.08, vib: 0.02, vibHz: 18, pan });
      popSfx(t + 0.35, 0.13);
    } else if (k === 2) {                            // ducks: splash and quack
      noise(t, 0.25, { vol: 0.09, decay: 12, lp: 0.35, hp: 0.2, pan });
      quack(t + 0.12, 0.11, 500 + i * 45);
      popSfx(t + 0.3, 0.1);
    } else if (k === 3) {                            // stars: twinkle
      chime(t, n(['G6', 'A6', 'B6', 'D7'][i]), 0.1, pan); chime(t + 0.06, n(['D7', 'E7', 'G7', 'A7'][i]) / 2, 0.06, -pan);
      popSfx(t + 0.25, 0.09);
    } else {                                         // cupcakes: plop onto the shelf, cherry ding
      thud(t + 0.3, 0.17); noise(t + 0.3, 0.05, { vol: 0.07, decay: 50, lp: 0.5, pan });
      chime(t + 0.3, n(SCALE[i]) * 2, 0.07, pan);
    }
  }
  sparkle(s0 + v.C); boing(s0 + v.C + 0.05, 0.08);    // mascot happy dance
  if (k === 2) { quack(s0 + 2.3, 0.07, 560); quack(s0 + 2.6, 0.07, 500); }
});

/* ---- 18-21 recap: "One, two, three, four, five!" one per beat ---- */
scene(6);
[0.25, 0.75, 1.25, 1.75, 2.25].forEach((ct, i) => {
  const t = 18 + ct;
  mixWav(vo('c' + (i + 1)), t - 0.03, { vol: 1 });
  ding(t, i, 0.15); popSfx(t, 0.1);
  boing(t, 0.07);                  // mascot jumps on every count
  thud(t + 0.42, 0.1);             // and lands
});
['C6', 'E6', 'G6', 'C7'].forEach((s, i) => chime(20.4 + i * 0.07, n(s), 0.08, (i - 1.5) * 0.3));

/* ---- 21-24 ending: "Hooray! Can you count again?" ---- */
mixWav(vo('end'), 21.27);        // speech 21.30-21.75, pause, 22.98-23.71
whoosh(21, 0.1);
['C5', 'E5', 'G5', 'C6', 'E6', 'G6'].forEach((s, i) => tone(21.05 + i * 0.07, 0.35, n(s), { type: 'reed', vol: 0.09, decay: 6, pan: (i - 2.5) * 0.2 }));   // little fanfare
for (let i = 0; i < 7; i++) popSfx(21.1 + i * 0.13, 0.07);                                    // confetti
noise(21.05, 0.9, { vol: 0.05, decay: 3, lp: 0.6, hp: 0.5 });
popSfx(21.3, 0.13);              // HOORAY sticker
popSfx(22.7, 0.12);              // caption "Can you count again?"
sparkle(23.3, 0.06);
for (let i = 0; i < 4; i++) popSfx(23.6 + i * 0.07, 0.06);   // numerals, sticker and caption pop away (23.58-23.96) before the loop

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'));
