// Soundtrack for "Why does Nandi always face Shiva?". Every time below matches the scene timeline in reel.html.
// All sound is synthesized here (lib/synth.js): no samples, nothing copyrighted.
//
//   node reels/nandi-faces-shiva/audio.js     music + sound effects + voiceover -> out/audio.wav
//
// Scenes: hook 0 | temple 5.0 | who 12.4 | gaze 20.5 | whisper 28.9 | cta 36.6 | end 41.9  (revoiced with en-IN-PrabhatNeural, 2026-12-12)
// Each scene = 0.3 s lead + trimmed voice clip (out/vo/durs.json) + about 0.5 s tail.
const path = require('path');
const DUR = 41.9;   // must equal DUR in reel.html (DUR * 44100 = 1847790, a whole number as lib/synth needs)
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, chime } = S;

/* ---- voiceover: each clip starts 0.3 s into its scene ---- */
const durs = require('./voice')();
const VO = { hook: 0, temple: 5.0, who: 12.4, gaze: 20.5, whisper: 28.9, cta: 36.6 };
for (const id in VO) S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), VO[id] + 0.3, { vol: 0.9 });
console.log('voice clips', durs);

/* ---- tanpura-style drone in D: Sa = D, Pa = A ----
   A held bed (low Sa, Pa, Sa) plus the classic four-string pluck cycle Pa - Sa' - Sa' - Sa (one pluck every 1.2 s,
   cycle 4.8 s). Each pluck is a stack of partials whose upper harmonics swell in late and fade slowly, which is a
   rough stand-in for the buzzing "jawari" bloom of a real tanpura. Low and warm; lib/synth ducks it under the voice. */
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

/* ---- damaru roll at the hook (0.02 - 0.6): alternating strikes on the two heads, swelling, then an accent ---- */
for (let k = 0, t = 0.02; t < 0.56; k++, t += 0.07) {
  const v = 0.06 + 0.12 * (t / 0.56), f = k % 2 ? 210 : 250;
  tone(t, 0.12, f, { f1: f * 0.72, vol: v, decay: 34, a: 0.001 });
  noise(t, 0.04, { vol: v * 0.4, decay: 90, lp: 0.35, pan: k % 2 ? 0.2 : -0.2 });
}
tone(0.6, 0.25, 230, { f1: 150, vol: 0.22, decay: 16, a: 0.001 }); noise(0.6, 0.05, { vol: 0.08, decay: 60, lp: 0.3 });

/* ---- bells on scene changes and key reveals ---- */
bell(0.62, n('D5'), 0.06);                     // hook: with the damaru accent
bell(5.0, n('A4'), 0.07, -0.2);                // -> temple
noise(9.9, 1.2, { vol: 0.02, decay: 1.5, lp: 0.05, lp1: 0.4, hp: 0.2 });   // temple: the golden beam draws 10.2 - 11.3
soft(10.25, ['D6', 'F#6', 'A6'], 0.035, 0.14);
bell(12.4, n('D5'), 0.07, 0.2);                // -> who
soft(14.85, ['A5', 'D6'], 0.04, 0.12);         // gold pill "Vahana = sacred mount" 14.85
soft(15.9, ['F#5', 'A5'], 0.03, 0.12);         // caption swaps to "Guardian of Mount Kailash" 15.9
bell(20.5, n('A4'), 0.07, -0.2);               // -> gaze
chime(24.8, n('D6'), 0.04, -0.3);              // "Calm."
chime(25.35, n('F#6'), 0.04, 0);               // "Patient."
chime(26.8, n('A6'), 0.04, 0.3);               // "Focused."
bell(28.9, n('D5'), 0.07, 0.2);                // -> whisper
// whisper: glowing wishes leave the ear 31.3 - 33.4 and reach the Shivling 33.5 - 35.6 (its glow swells 33.5 - 34.3)
['D6', 'E6', 'F#6', 'A6', 'B6', 'D7', 'B6', 'A6'].forEach((s, i) => chime(31.3 + i * 0.32, n(s), 0.022, -0.6 + i * 0.17));
bell(34.2, n('A5'), 0.05, 0.4);
bell(36.6, n('A4'), 0.07, -0.2);               // -> cta
soft(38.5, ['D6', 'F#6', 'A6'], 0.04, 0.1);    // gold pill "Follow for more temple traditions"

S.write(path.join(__dirname, 'out', 'audio.wav'), { duck: 0.3 });
