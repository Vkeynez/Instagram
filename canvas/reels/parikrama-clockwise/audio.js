// Soundtrack for "Why do we walk around the temple clockwise?". Every time below matches the scene timeline in reel.html.
// All sound is synthesized here (lib/synth.js): no samples, nothing copyrighted.
//
//   node reels/parikrama-clockwise/audio.js     music + sound effects + voiceover -> out/audio.wav
//
// Scenes: hook 0 | name 3.5 | right 11.5 | auspicious 17.3 | centre 26.0 | cta 36.2 | end 45.6
// Each scene = 0.3 s lead + trimmed voice clip (out/vo/durs.json) + about 0.45 s tail (the end card holds a little longer).
const path = require('path');
const DUR = 45.6;   // must equal DUR in reel.html (DUR * 44100 = 2010960, a whole number as lib/synth needs)
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, chime } = S;

/* ---- voiceover: each clip starts 0.3 s into its scene ---- */
const durs = require('./voice')();
const VO = { hook: 0, name: 3.5, right: 11.5, auspicious: 17.3, centre: 26.0, cta: 36.2 };
for (const id in VO) S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), VO[id] + 0.3, { vol: 0.9 });
console.log('voice clips', durs);

/* ---- tanpura-style drone in D (same voicing as nandi-faces-shiva): Sa = D, Pa = A ----
   Held bed (low Sa, Pa, Sa) plus the four-string pluck cycle Pa - Sa' - Sa' - Sa, one pluck every 1.2 s (cycle 4.8 s).
   Upper partials swell in late and fade slowly, a rough stand-in for the buzzing jawari bloom. Ducked under the voice. */
function tanpura(t, f, v = 0.05, pan = 0) {
  const W8 = [1, 0.62, 0.48, 0.36, 0.3, 0.22, 0.16, 0.11];
  W8.forEach((w, i) => {
    const k = i + 1;
    tone(t, 4.6, f * k * (1 + (k % 2 ? 0.0006 : -0.0005)), {
      type: 'sine', vol: v * w / Math.sqrt(k), a: 0.008 + 0.06 * i, r: 0.6, decay: 0.42 + 0.1 * i,
      vib: 0.0015, vibHz: 0.35 + 0.07 * k, pan: pan + (k % 2 ? 0.08 : -0.08),
    });
  });
  noise(t, 0.04, { vol: v * 0.25, decay: 90, lp: 0.25, pan });   // soft finger pluck
}
const SA = n('D3'), SA_LO = n('D2'), PA = n('A2');
tone(0, DUR, SA_LO, { type: 'tuba', vol: 0.03, a: 0.25, r: 0.4, vib: 0.002, vibHz: 0.3 });
tone(0, DUR, PA, { type: 'sine', vol: 0.016, a: 0.25, r: 0.4, vib: 0.002, vibHz: 0.23, pan: -0.25 });
tone(0, DUR, SA, { type: 'sine', vol: 0.012, a: 0.25, r: 0.4, vib: 0.003, vibHz: 0.17, pan: 0.25 });
for (let c = 0; c * 4.8 < DUR; c++) {
  const t0 = c * 4.8;
  [[PA, -0.3], [SA, 0.1], [SA, 0.2], [SA_LO, -0.05]].forEach(([f, pan], i) => {
    const t = t0 + i * 1.2; if (t < DUR - 0.4) tanpura(t, f, 0.05, pan);
  });
}

/* ---- temple bell: inharmonic partials, long ring, slight beating between the two strongest ---- */
function bell(t, f = n('D5'), v = 0.07, pan = 0) {
  const P = [[0.5, 0.35, 0.9], [1, 1, 1.1], [1.004, 0.6, 1.1], [1.19, 0.45, 1.6], [1.5, 0.35, 1.9], [2.0, 0.3, 2.3], [2.74, 0.2, 3.2], [3.76, 0.12, 4.4]];
  for (const [r, w, d] of P) tone(t, 3.6, f * r, { type: 'sine', vol: v * w, a: 0.002, r: 0.5, decay: d, pan });
  noise(t, 0.03, { vol: v * 0.6, decay: 140, lp: 0.9, hp: 0.4, pan });   // the clapper strike
}
const soft = (t, notes, v = 0.045, step = 0.09) => notes.forEach((s, i) => chime(t + i * step, n(s), v, (i - (notes.length - 1) / 2) * 0.3));

/* ---- bells on scene changes, soft chimes on reveals ---- */
bell(0.05, n('D5'), 0.065);                    // hook: the question appears
bell(3.5, n('A4'), 0.07, -0.2);                // -> name (top-down courtyard)
soft(4.35, ['D6', 'A6'], 0.03, 0.14);          // clockwise arrow fades in (4.3)
soft(7.25, ['F#5', 'A5', 'D6'], 0.035, 0.12);  // Tamil pill "valam varudhal" (7.2)
noise(9.0, 1.4, { vol: 0.018, decay: 1.4, lp: 0.05, lp1: 0.4, hp: 0.2 });   // the path glows up, 9.2 - 10.3
soft(9.25, ['D6', 'F#6', 'A6', 'D7'], 0.03, 0.16);
bell(11.5, n('D5'), 0.07, 0.2);                // -> right
soft(14.05, ['A5', 'D6', 'F#6'], 0.035, 0.12); // the sanctum lights up on the devotee's right (14.0)
bell(17.3, n('A4'), 0.07, -0.2);               // -> auspicious
bell(22.15, n('D6'), 0.035, 0.3);              // the devotee bows: "a gesture of respect" (22.1)
bell(26.0, n('D5'), 0.07, 0.2);                // -> centre (legend)
['D6', 'E6', 'F#6', 'A6', 'B6', 'A6', 'F#6', 'E6', 'D6'].forEach((s, i) => chime(27.2 + i * 0.42, n(s), 0.02, -0.6 + i * 0.15));   // peacock's flight 27.1 - 30.9
bell(31.1, n('A4'), 0.05, -0.2);               // legend part two fades in (31.0 - 31.7)
['D6', 'F#6', 'A6', 'B6', 'A6', 'F#6', 'D6'].forEach((s, i) => chime(31.6 + i * 0.6, n(s), 0.018, 0.5 - i * 0.16));   // Mooshika circles 31.5 - 35.6
bell(35.5, n('A5'), 0.05, 0.3);                // the circle closes, rays (35.4 - 35.9)
bell(36.2, n('A4'), 0.07, -0.2);               // -> cta (back to the opening look)
soft(42.25, ['D6', 'F#6', 'A6'], 0.04, 0.1);   // gold pill "Follow for more temple traditions" (42.2)

S.write(path.join(__dirname, 'out', 'audio.wav'), { duck: 0.3 });
