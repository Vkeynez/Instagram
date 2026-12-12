// Soundtrack for the cozy rain loop. Times match reel.html (one 12 s scene, everything periodic).
//
//   node reels/cozy-rain-loop/audio.js              lofi music + rain + effects -> out/audio.wav
//   node reels/cozy-rain-loop/audio.js --sfx-only   rain + effects, no music    -> out/audio-sfx.wav
//
// SEAMLESS LOOP: lib/synth.js fades the start and end of whatever it writes, which would leave a dip at the loop point.
// So the score is laid out three times in a row (3 x DUR), written to a temporary file, and only the MIDDLE copy is kept.
// The kept slice therefore begins with the ringing tails of the copy before it and ends exactly where it began,
// and its first 60 ms are cross-faded with what would have followed its last sample so the rain noise joins up too.
const fs = require('fs');
const path = require('path');
const DUR = 12;                                   // must equal DUR in reel.html
const LOOPS = 3;
const S = require('../../lib/synth')(DUR * LOOPS);
const { n, tone, noise, kick, hat, chime } = S;
const MUSIC = !process.argv.includes('--sfx-only');
const OUT = path.join(__dirname, 'out');

let seed = 2468;
const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

/* ---- rain bed: continuous over all three copies (sound effect, kept in both versions) ---- */
const RV = MUSIC ? 1 : 1.5;                       // without music the rain is the whole track, so it sits higher
noise(0, DUR * LOOPS, { vol: 0.060 * RV, decay: 0, lp: 0.45, hp: 0.35, pan: -0.8 });   // hiss on the glass, left
noise(0, DUR * LOOPS, { vol: 0.060 * RV, decay: 0, lp: 0.38, hp: 0.30, pan: 0.8 });    // hiss, right
noise(0, DUR * LOOPS, { vol: 0.16 * RV, decay: 0, lp: 0.035 });                        // low roar of rain on the roof

for (let k = 0; k < LOOPS; k++) {
  const T0 = k * DUR;
  seed = 97531;                                   // same "random" drips in every copy

  /* ---- sound effects (both versions) ---- */
  // single drops ticking on the window sill
  for (let i = 0; i < 26; i++) {
    const t = T0 + rand() * (DUR - 0.2), f = 1300 + rand() * 1500, pan = rand() * 1.6 - 0.8;
    tone(t, 0.05, f, { f1: f * 0.62, vol: (0.035 + rand() * 0.03) * RV, decay: 55, a: 0.001, pan });
  }
  // the sleeper: one breath every 4 s (reel.html: inhale during the first half of each 4 s, mouth "o")
  for (let b = 0; b < 3; b++) {
    noise(T0 + b * 4 + 0.15, 1.7, { vol: 0.05 * RV, decay: 1.1, a: 0.7, lp: 0.05, lp1: 0.16, hp: 0.2 });    // in
    noise(T0 + b * 4 + 2.1, 1.8, { vol: 0.04 * RV, decay: 1.4, a: 0.35, lp: 0.14, lp1: 0.04, hp: 0.2 });    // out
  }
  // cat tail swish: one soft brush per 3 s sway (reel.html: tail = cyc(4))
  for (let s = 0; s < 4; s++) noise(T0 + s * 3 + 0.75, 0.5, { vol: 0.012 * RV, decay: 5, a: 0.15, lp: 0.2, hp: 0.5, pan: -0.6 });
  // distant lightning at 7.0 (flash peaks 7.05 and 7.24), thunder rolls in at 7.45
  noise(T0 + 7.45, 3.6, { vol: 0.5 * RV, decay: 0.95, a: 0.25, lp: 0.012 });
  noise(T0 + 7.6, 1.6, { vol: 0.12 * RV, decay: 2.2, a: 0.1, lp: 0.05, lp1: 0.015 });
  tone(T0 + 7.5, 2.4, 46, { f1: 34, vol: 0.14 * RV, decay: 1.3, a: 0.2, r: 0.5 });
  // cat ears twitch at 7.16: a tiny questioning "mrrp?"
  tone(T0 + 7.2, 0.16, 520, { f1: 760, type: 'reed', vol: 0.045 * RV, a: 0.02, r: 0.06, vib: 0.03, vibHz: 28, pan: -0.5 });

  /* ---- lofi loop: 80 bpm, 4 bars of 3 s = 12 s, Fmaj7 | Em7 | Dm7 | Cmaj7 ---- */
  if (!MUSIC) continue;
  const B = 0.75;
  const bars = [
    { root: 'F2', ch: ['F3', 'A3', 'C4', 'E4'], mel: [[0.5, 'E5'], [1.5, 'C5'], [2.5, 'A4']] },
    { root: 'E2', ch: ['E3', 'G3', 'B3', 'D4'], mel: [[0.5, 'D5'], [2, 'B4'], [3, 'G4']] },
    { root: 'D2', ch: ['D3', 'F3', 'A3', 'C4'], mel: [[0.5, 'C5'], [1.5, 'A4'], [2.5, 'F4'], [3.5, 'A4']] },
    { root: 'C2', ch: ['C3', 'E3', 'G3', 'B3'], mel: [[0.5, 'B4'], [2, 'G4'], [3, 'E5']] },
  ];
  bars.forEach((bar, bi) => {
    const t0 = T0 + bi * 4 * B;
    // soft electric-piano chord, lazily strummed, with a little tape wobble; second hit on the "and" of beat 3
    for (const [beat, v, len] of [[0, 1, 2.0], [2.5, 0.6, 1.0]]) bar.ch.forEach((s, i) => {
      const t = t0 + beat * B + i * 0.035, pan = (i - 1.5) * 0.3;
      tone(t, len, n(s), { type: 'tri', vol: 0.075 * v, decay: 1.6, a: 0.012, r: 0.3, vib: 0.0035, vibHz: 0.9, pan });
      tone(t, len, n(s) * 2, { vol: 0.022 * v, decay: 3, a: 0.01, r: 0.2, vib: 0.0035, vibHz: 0.9, pan });
    });
    // round bass
    for (const [beat, len] of [[0, 1.3], [1.5, 0.45], [2.5, 1.2]]) tone(t0 + beat * B, len * B, n(bar.root), { vol: 0.26, decay: 1.8, a: 0.015, r: 0.12 });
    // dusty drums with swung hats
    kick(t0, 0.36); kick(t0 + 2.5 * B, 0.28);
    for (const beat of [1, 3]) {                                                             // soft rim/snare on 2 and 4
      noise(t0 + beat * B + 0.012, 0.14, { vol: 0.11, decay: 30, lp: 0.35, hp: 0.3 });
      tone(t0 + beat * B + 0.012, 0.06, 330, { f1: 250, vol: 0.05, decay: 40 });
    }
    for (let e = 0; e < 8; e++) hat(t0 + e * B / 2 + (e % 2 ? 0.07 : 0), e % 2 ? 0.035 : 0.022);
    // sparse bell melody (original, pentatonic-ish), a touch behind the beat
    bar.mel.forEach(([beat, s], i) => chime(t0 + beat * B + 0.02, n(s), 0.07, i % 2 ? 0.35 : -0.35));
  });
  // vinyl crackle
  seed = 13579;
  for (let i = 0; i < 70; i++) noise(T0 + rand() * DUR, 0.004 + rand() * 0.004, { vol: 0.03 + rand() * 0.05, decay: 300, hp: 0.6, pan: rand() * 2 - 1 });
}

/* ---- write all three copies, then keep the middle one ---- */
const tmp = path.join(OUT, MUSIC ? '_full.wav' : '_full-sfx.wav');
S.write(tmp);
const src = fs.readFileSync(tmp), SR = S.SR, N = SR * DUR, HEAD = 44, a0 = HEAD + N * 4, b0 = HEAD + 2 * N * 4;
const out = Buffer.alloc(HEAD + N * 4);
src.copy(out, 0, 0, HEAD);
out.writeUInt32LE(36 + N * 4, 4); out.writeUInt32LE(N * 4, 40);
src.copy(out, HEAD, a0, a0 + N * 4);
const XF = Math.floor(SR * 0.06);
for (let i = 0; i < XF; i++) for (let c = 0; c < 2; c++) {
  const u = i / XF, o = (i * 2 + c) * 2;
  // start of the slice morphs from "what follows the slice's last sample" into the slice itself (linear: the music in both is identical, only the rain noise differs)
  out.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(src.readInt16LE(b0 + o) * (1 - u) + src.readInt16LE(a0 + o) * u))), HEAD + o);
}
const file = path.join(OUT, MUSIC ? 'audio.wav' : 'audio-sfx.wav');
fs.writeFileSync(file, out);
fs.unlinkSync(tmp);
console.log(`wrote ${file} (${DUR}s loop cut from the middle of ${DUR * LOOPS}s)`);
