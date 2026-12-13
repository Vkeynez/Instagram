// Soundtrack for "Same jump, four styles" (style-swap). Every time below matches the scene timeline in reel.html.
//
//   node reels/style-swap/audio.js              music + sound effects -> out/audio.wav
//   node reels/style-swap/audio.js --sfx-only   sound effects only    -> out/audio-sfx.wav
//
// 141 bpm (beat 0.425 s). Scenes: hook 0 | 1 flat 1.7 | 2 comic 5.1 | 3 neon 8.5 | 4 pixel 11.9 | grid 15.3 | end 20.5
// In each style scene the jump starts 0.85 s in: crouch, take-off +0.42, spin +0.62..+1.30, landing +1.50.
// The same 8-beat tune (C Am F G) is played four times, each time in that style's own instrument flavour.
const path = require('path');
const DUR = 20.5;                                  // must equal DUR in reel.html
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, kick, snare, hat, pluck, chime, blip, popSfx, whoosh } = S;
const MUSIC = !process.argv.includes('--sfx-only');

const B = 0.425, T1 = 1.7, T2 = 5.1, T3 = 8.5, T4 = 11.9, TG = 15.3, ACT = 0.85, LAUNCH = 0.42, LAND = 1.5;
const CH = [['C3', 'E4', 'G4', 'C5'], ['A2', 'C4', 'E4', 'A4'], ['F2', 'A3', 'C4', 'F4'], ['G2', 'B3', 'D4', 'G4']];
const MEL = ['E5', 'G5', 'A5', 'G5', 'E5', 'C5', 'D5', 'G4', 'A4', 'C5', 'F5', 'E5', 'D5', 'B4', 'D5', 'G5'];   // 16 eighth notes

/* ---------- music, one 8-beat block per style ---------- */
function flatMusic(t0) {          // ukulele-ish plucks, round bass, kick + clap
  for (let b = 0; b < 8; b++) {
    const t = t0 + b * B, c = CH[Math.floor(b / 2)];
    kick(t, b % 2 ? 0.25 : 0.38); if (b % 2) { snare(t, 0.12); noise(t, 0.06, { vol: 0.08, decay: 40, hp: 0.5 }); }
    hat(t + B / 2, 0.05);
    if (b % 2 === 0) tone(t, B * 0.9, S.n(c[0]), { type: 'tri', vol: 0.22, decay: 4 });
    else tone(t, B * 0.6, S.n(c[0]) * 1.5, { type: 'tri', vol: 0.15, decay: 6 });
    c.slice(1).forEach((s, i) => tone(t + B / 2 + i * 0.012, 0.25, n(s), { type: 'tri', vol: 0.045, decay: 9, pan: (i - 1) * 0.4 }));
    for (let k = 0; k < 2; k++) tone(t + k * B / 2, B / 2 * 0.9, n(MEL[b * 2 + k]), { type: 'tri', vol: 0.085, decay: 7, a: 0.004 });
  }
}
function comicMusic(t0) {         // swingy brass stabs, walking tuba, crashy drums
  for (let b = 0; b < 8; b++) {
    const t = t0 + b * B, c = CH[Math.floor(b / 2)];
    kick(t, 0.36); snare(t + B * 0.66, b % 2 ? 0.16 : 0.08); hat(t, 0.05);
    tone(t, B * 0.8, n(c[0]) * (b % 2 ? 1.5 : 1), { type: 'tuba', vol: 0.26, decay: 3, a: 0.01 });
    if (b % 2) c.slice(1).forEach((s, i) => tone(t, 0.16, n(s), { type: 'reed', vol: 0.07, decay: 10, a: 0.006, pan: (i - 1) * 0.5 }));
    for (let k = 0; k < 2; k++) tone(t + k * B * 0.62, B * (k ? 0.36 : 0.58), n(MEL[b * 2 + k]), { type: 'reed', vol: 0.08, a: 0.01, r: 0.04, vib: 0.008 });
  }
}
function neonMusic(t0) {          // synthwave: slow pads, pulsing octave bass, gated arp
  for (let h = 0; h < 4; h++) {
    const t = t0 + h * 2 * B, c = CH[h];
    c.slice(1).forEach((s, i) => { tone(t, 2 * B + 0.1, n(s), { type: 'square', vol: 0.03, a: 0.18, r: 0.2, pan: (i - 1) * 0.6, vib: 0.004, vibHz: 4 }); tone(t, 2 * B + 0.1, n(s) * 1.006, { type: 'tri', vol: 0.035, a: 0.2, r: 0.2, pan: (1 - i) * 0.6 }); });
  }
  for (let b = 0; b < 8; b++) {
    const t = t0 + b * B, c = CH[Math.floor(b / 2)];
    kick(t, 0.42); if (b % 2) { snare(t, 0.15); noise(t, 0.5, { vol: 0.04, decay: 5, hp: 0.4 }); }
    for (let k = 0; k < 4; k++) {
      tone(t + k * B / 4, B / 4 * 0.8, n(c[0]) * (k % 2 ? 2 : 1), { type: 'tri', vol: 0.15, decay: 9 });
      const arp = [c[1], c[2], c[3], c[2]][k]; tone(t + k * B / 4, 0.09, n(arp) * 2, { type: 'square', vol: 0.03, decay: 20, pan: k % 2 ? 0.5 : -0.5 });
      tone(t + k * B / 4 + 0.16, 0.09, n(arp) * 2, { type: 'square', vol: 0.012, decay: 20, pan: k % 2 ? -0.5 : 0.5 });   // echo
    }
    for (let k = 0; k < 2; k++) tone(t + k * B / 2, B / 2, n(MEL[b * 2 + k]), { type: 'bell', vol: 0.06, decay: 4 });
  }
}
function chipMusic(t0) {          // chiptune: square lead, triangle bass, noise hats
  for (let b = 0; b < 8; b++) {
    const t = t0 + b * B, c = CH[Math.floor(b / 2)];
    for (let k = 0; k < 2; k++) tone(t + k * B / 2, B / 2 * 0.85, n(c[0]) * (k ? 2 : 1), { type: 'tri', vol: 0.2, a: 0.002, r: 0.01 });
    noise(t, 0.04, { vol: b % 2 ? 0.14 : 0.05, decay: 70, hp: b % 2 ? 0.3 : 0.8 });
    noise(t + B / 2, 0.02, { vol: 0.05, decay: 120, hp: 0.8 });
    for (let k = 0; k < 4; k++) tone(t + k * B / 4, 0.06, n([c[1], c[2], c[3], c[2]][k]), { type: 'square', vol: 0.025, a: 0.001, r: 0.01 });
    for (let k = 0; k < 2; k++) tone(t + k * B / 2, B / 2 * 0.7, n(MEL[b * 2 + k]), { type: 'square', vol: 0.06, a: 0.002, r: 0.01, vib: 0.01, vibHz: 7 });
  }
}

/* ---------- jump sound effects in each flavour (a = the scene start) ---------- */
function flatJump(a, v = 1) {
  const j = a + ACT;
  tone(j, 0.4, 260, { f1: 200, type: 'tri', vol: 0.07 * v, a: 0.05, r: 0.05 });                         // crouch creak down
  tone(j + LAUNCH, 0.32, 300, { f1: 1100, type: 'tri', vol: 0.15 * v, a: 0.005, r: 0.06 });             // slide-whistle up
  whoosh(j + 0.7, 0.13 * v);                                                                             // spin
  tone(j + LAND, 0.18, 160, { f1: 60, vol: 0.32 * v, decay: 14, a: 0.001 }); popSfx(j + LAND + 0.02, 0.12 * v);   // landing thud
  ['C6', 'E6', 'G6'].forEach((s, i) => chime(j + LAND + 0.08 + i * 0.06, n(s), 0.09 * v, (i - 1) * 0.3));       // ta-da
}
function comicJump(a, v = 1) {
  const j = a + ACT;
  tone(j + 0.05, 0.35, 180, { f1: 120, type: 'tuba', vol: 0.1 * v, a: 0.03, r: 0.05 });                  // squish
  tone(j + LAUNCH, 0.55, 180, { f1: 520, type: 'sine', vol: 0.22 * v, vib: 0.09, vibHz: 17, a: 0.004, r: 0.12 });   // BOING spring
  tone(j + LAUNCH, 0.55, 360, { f1: 1040, type: 'tri', vol: 0.06 * v, vib: 0.09, vibHz: 17, a: 0.004, r: 0.12 });
  noise(j + 0.66, 0.3, { vol: 0.14 * v, decay: 9, lp: 0.15, lp1: 0.9, hp: 0.35 });                       // whip whoosh
  tone(j + LAND, 0.22, 140, { f1: 45, vol: 0.42 * v, decay: 11, a: 0.001 }); noise(j + LAND, 0.1, { vol: 0.25 * v, decay: 30, lp: 0.5 });   // POW thud
  noise(j + LAND + 0.01, 0.9, { vol: 0.09 * v, decay: 4, hp: 0.6 });                                      // crash cymbal
}
function neonJump(a, v = 1) {
  const j = a + ACT;
  tone(j, 0.42, 70, { f1: 110, type: 'tuba', vol: 0.12 * v, a: 0.2, r: 0.05 });                          // charge hum
  tone(j + 0.05, 0.38, 400, { f1: 1600, type: 'square', vol: 0.03 * v, a: 0.2, r: 0.04 });
  tone(j + LAUNCH, 0.25, 2000, { f1: 300, type: 'square', vol: 0.07 * v, a: 0.002, r: 0.04 });           // laser zap
  for (let i = 0; i < 6; i++) tone(j + 0.62 + i * 0.11, 0.4, n(['C6', 'E6', 'G6', 'B6', 'D7', 'E7'][i]), { type: 'bell', vol: 0.05 * v, decay: 6, pan: (i % 2 ? 0.5 : -0.5) });   // shimmer spin
  for (let e = 0; e < 4; e++) tone(j + LAND + e * 0.16, 0.4, 90, { f1: 40, vol: 0.38 * v * Math.pow(0.45, e), decay: 8, a: 0.002 });   // bwom + echoes
  noise(j + LAND, 0.6, { vol: 0.08 * v, decay: 5, lp: 0.6, lp1: 0.05, hp: 0.2 });
}
function chipJump(a, v = 1) {
  const j = a + ACT;
  tone(j + 0.1, 0.06, 220, { type: 'square', vol: 0.06 * v, a: 0.001, r: 0.01 });                        // crouch tick
  tone(j + LAUNCH, 0.16, 330, { f1: 990, type: 'square', vol: 0.11 * v, a: 0.001, r: 0.02 });            // classic jump bleep
  for (let i = 0; i < 8; i++) tone(j + 0.64 + i * 0.08, 0.06, n(['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7', 'G6'][i]), { type: 'square', vol: 0.05 * v, a: 0.001, r: 0.01 });   // spin arpeggio
  noise(j + LAND, 0.08, { vol: 0.18 * v, decay: 40, lp: 0.35 });                                          // 8-bit thump
  tone(j + LAND + 0.04, 0.08, n('B5'), { type: 'square', vol: 0.09 * v, a: 0.001, r: 0.01 });             // two-note prize jingle
  tone(j + LAND + 0.12, 0.3, n('E6'), { type: 'square', vol: 0.09 * v, a: 0.001, r: 0.03, decay: 4 });
}

/* ---------- hook 0-1.7: grid, four badges hop in turn ---------- */
popSfx(0.02, 0.1);
[0.15, 0.37, 0.59, 0.81].forEach((t, i) => tone(t + 0.1, 0.1, [520, 620, 740, 880][i], { f1: [520, 620, 740, 880][i] * 1.5, type: ['tri', 'reed', 'bell', 'square'][i], vol: 0.11, decay: 14 }));   // one blip per style
if (MUSIC) {
  for (let b = 0; b < 4; b++) { const t = b * B; hat(t + B / 2, 0.05); if (b < 3) kick(t, 0.25); tone(t, B * 0.9, n('C3'), { type: 'tri', vol: 0.12, decay: 5 }); }
  for (let i = 0; i < 6; i++) snare(1.275 + i * 0.07, 0.05 + i * 0.025);                                // fill into style 1
}
noise(T1 - 0.25, 0.3, { vol: 0.1, decay: 4, lp: 0.05, lp1: 0.8, hp: 0.3 });                              // iris opens

/* ---------- styles ---------- */
const scene = (a, music, jump) => { popSfx(a + 0.14, 0.13); popSfx(a + 0.1, 0.08); if (MUSIC) music(a); jump(a); };
scene(T1, flatMusic, flatJump);
whoosh(T2, 0.14); scene(T2, comicMusic, comicJump);
noise(T3 - 0.2, 0.3, { vol: 0.12, decay: 5, lp: 0.05, lp1: 0.9, hp: 0.3 }); tone(T3, 0.3, 1600, { f1: 200, type: 'square', vol: 0.04 }); scene(T3, neonMusic, neonJump);
whoosh(T4, 0.14); tone(T4, 0.12, 880, { f1: 440, type: 'square', vol: 0.05, a: 0.001, r: 0.01 }); scene(T4, chipMusic, chipJump);

/* ---------- grid 15.3-20.5: all four jump together, twice (jumps start 16.15 and 18.15, land 17.65 and 19.65) ---------- */
whoosh(TG, 0.15);
[0.1, 0.18, 0.26, 0.34].forEach(t => popSfx(TG + t, 0.08)); popSfx(TG + 0.12, 0.12);
for (const off of [0, 2.0]) { const a = TG + off, v = 0.55; flatJump(a, v); comicJump(a, v * 0.8); neonJump(a, v * 0.8); chipJump(a, v); }
if (MUSIC) {
  // everything at once: flat drums + chip lead + neon pads for 8 beats, then a soft tag that leads back into the hook
  for (let b = 0; b < 8; b++) {
    const t = TG + b * B, c = CH[Math.floor(b / 2)];
    kick(t, 0.36); if (b % 2) snare(t, 0.14); hat(t + B / 2, 0.06);
    tone(t, B * 0.85, n(c[0]), { type: 'tuba', vol: 0.18, decay: 3 });
    for (let k = 0; k < 2; k++) { tone(t + k * B / 2, B / 2 * 0.7, n(MEL[b * 2 + k]), { type: 'square', vol: 0.04, a: 0.002, r: 0.01 }); tone(t + k * B / 2, B / 2, n(MEL[b * 2 + k]), { type: 'bell', vol: 0.045, decay: 4 }); }
    if (b % 2 === 0) c.slice(1).forEach((s, i) => tone(t, 2 * B, n(s), { type: 'tri', vol: 0.035, a: 0.15, r: 0.2, pan: (i - 1) * 0.6 }));
  }
  const tag = TG + 8 * B;                                                                                  // 18.7 to 20.5
  for (let b = 0; b < 4; b++) { const t = tag + b * B; hat(t + B / 2, 0.04); tone(t, B * 0.9, n('C3'), { type: 'tri', vol: 0.11, decay: 5 }); if (b < 3) kick(t, 0.2); }
  ['C5', 'E5', 'G5', 'C6'].forEach((s, i) => tone(tag + 0.02 + i * 0.1, 0.5, n(s), { type: ['tri', 'reed', 'bell', 'square'][i], vol: 0.06, decay: 5, pan: (i - 1.5) * 0.4 }));
}
popSfx(TG + 4.62, 0.1);                                                                                     // "1 · 2 · 3 · 4" chip pops back

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'));
