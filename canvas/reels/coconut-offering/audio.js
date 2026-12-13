// Soundtrack for "Why is a coconut broken at the temple?". Every time below matches the scene timeline in reel.html.
// Original, code-synthesized only: a tanpura-style drone (Sa and Pa with a slow pluck cycle, as in shiva-crescent-moon),
// soft temple bells on scene changes and reveals, one calm crack with a gentle splash, and a few chimes. Voice via synth.mixWav.
//
//   node reels/coconut-offering/audio.js   music + effects + voiceover -> out/audio.wav
//
// Scenes: hook 0 | common 3.9 | shell 10.1 | break 15.1 | inside 21.0 | prasad 28.3 | cta 35.8 | end 40.9
const path = require('path');
const DUR = 40.9;   // must equal DUR in reel.html (DUR * 44100 is a whole number)
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, chime } = S;
const A = { hook: 0, common: 3.9, shell: 10.1, break: 15.1, inside: 21.0, prasad: 28.3, cta: 35.8 };

/* ---- voiceover: each clip starts 0.3 s into its scene ---- */
const durs = require('./voice')();
for (const id in A) S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), A[id] + 0.3, { vol: 0.9 });
console.log('voice clips', durs);

/* ---- tanpura-style drone in D (Sa = D3, Pa = A2) ---- */
const SA = n('D3'), PA = n('A2'), SA_LO = n('D2');
tone(0, DUR, SA_LO, { vol: 0.05, a: 1.5, r: 0.5, vib: 0.002, vibHz: 0.3, pan: -0.15 });
tone(0, DUR, SA, { type: 'reed', vol: 0.016, a: 2.0, r: 0.5, vib: 0.003, vibHz: 0.21, pan: 0.15 });
tone(0, DUR, PA, { vol: 0.03, a: 2.0, r: 0.5, vib: 0.002, vibHz: 0.27 });
function tanpura(t, f, v, pan) {
  for (let k = 1; k <= 9; k++) {
    tone(t, 3.6, f * k * (1 + 0.0008 * k), { vol: v / Math.pow(k, 0.9), a: 0.01 + 0.004 * k, r: 0.4, decay: 0.55 + 0.32 * k, vib: 0.0015, vibHz: 4 + k * 0.3, pan });
  }
}
for (let c = 0; c * 3.2 < DUR - 0.2; c++) {
  const t = c * 3.2;
  [[PA, 0.045, -0.3], [SA * 2, 0.03, 0.1], [SA * 2, 0.03, 0.2], [SA, 0.05, -0.1]].forEach(([f, v, p], i) => {
    if (t + i * 0.8 < DUR - 0.3) tanpura(t + i * 0.8, f, v, p);
  });
}

/* ---- effects ---- */
function bell(t, f, v = 0.1, pan = 0) {
  tone(t, 4.2, f, { type: 'bell', vol: v, a: 0.002, decay: 1.0, pan });
  tone(t, 4.2, f * 1.004, { vol: v * 0.45, a: 0.002, decay: 0.8, pan });
  tone(t, 2.4, f * 2.01, { vol: v * 0.22, a: 0.002, decay: 1.8, pan });
  tone(t, 1.0, f * 3.98, { vol: v * 0.08, a: 0.001, decay: 5, pan });
  noise(t, 0.03, { vol: v * 0.5, decay: 140, hp: 0.5, pan });
}
const shimmer = (t, notes, gap = 0.09, v = 0.05) => notes.forEach((s, i) => chime(t + i * gap, n(s), v, (i / (notes.length - 1 || 1) - 0.5) * 0.8));

/* hook (0 - 3.9): bell at the start, "?" shimmer at 0.9 */
bell(0.02, n('D5'), 0.12);
shimmer(0.9, ['A5', 'B5', 'D6'], 0.1, 0.04);

/* common (3.9 - 10.1): scene bell, thali lifted 4.5 - 6.3 (rising shimmer), "in Hindu temples" 8.55 */
bell(A.common, n('A4'), 0.07, -0.2);
shimmer(A.common + 0.8, ['D5', 'E5', 'F#5', 'A5'], 0.3, 0.025);
chime(A.common + 4.65, n('D6'), 0.03, 0.2);

/* shell (10.1 - 15.1): scene bell, gold outline traced 11.1 - 11.9, "ego" label 14.0 */
bell(A.shell, n('D5'), 0.06, 0.2);
tone(A.shell + 1.0, 1.4, n('A5'), { f1: n('D6'), type: 'bell', vol: 0.014, a: 0.3, r: 0.6, decay: 0.4 });
bell(A.shell + 3.9, n('A4'), 0.06, -0.15);
shimmer(A.shell + 3.95, ['F#5', 'A5', 'D6'], 0.1, 0.03);

/* break (15.1 - 21.0): scene bell, raise 15.4 - 16.7, calm single crack at 17.85 with a gentle splash, "before the divine" 19.95 */
bell(A.break, n('A4'), 0.06);
tone(A.break + 0.3, 1.4, n('D4'), { f1: n('A4'), type: 'tri', vol: 0.02, a: 0.4, r: 0.5 });          // soft rise with the raise
const CR = A.break + 2.75;
tone(CR, 0.5, n('D2'), { vol: 0.16, a: 0.003, decay: 7 });                                            // low wooden knock
noise(CR, 0.07, { vol: 0.14, decay: 70, lp: 0.25 });                                                  // the crack
noise(CR + 0.012, 0.05, { vol: 0.05, decay: 90, hp: 0.4 });
for (let k = 0; k < 9; k++) noise(CR + 0.06 + k * 0.05 + (k % 3) * 0.013, 0.08, { vol: 0.03 * (1 - k / 10), decay: 45, hp: 0.25, lp: 0.6, pan: (k % 2 ? 0.3 : -0.3) });  // splash droplets
bell(CR + 0.05, n('D5'), 0.1);
shimmer(CR + 0.25, ['D6', 'F#6', 'A6', 'D7'], 0.09, 0.03);
chime(A.break + 4.85, n('A5'), 0.03);

/* inside (21.0 - 28.3): scene bell, labels 22.0 / 23.3, heart of light 26.2 */
bell(A.inside, n('D5'), 0.06, -0.2);
chime(A.inside + 1.0, n('F#6'), 0.022, -0.3); chime(A.inside + 2.3, n('A6'), 0.022, 0.3);
bell(A.inside + 5.2, n('D5'), 0.1);
shimmer(A.inside + 5.25, ['D6', 'F#6', 'A6', 'D7'], 0.1, 0.03);

/* prasad (28.3 - 35.8): scene bell, three hands take a piece at 31.5, 32.3, 33.1 (soft tinkle each), "a blessing" 33.1 */
bell(A.prasad, n('A4'), 0.06, 0.2);
[3.2, 4.0, 4.8].forEach((t, i) => chime(A.prasad + t + 0.8, n(['F#6', 'A6', 'D7'][i]), 0.022, [-0.4, 0.4, 0][i]));
bell(A.prasad + 4.8, n('D5'), 0.07);

/* cta (35.8 - 40.9): soft bell, gentle shimmer; drone continues and fades in the last 0.3 s (loops into the hook bell) */
bell(A.cta, n('D5'), 0.07);
shimmer(A.cta + 0.5, ['A5', 'D6', 'F#6'], 0.12, 0.03);

S.write(path.join(__dirname, 'out', 'audio.wav'), { duck: 0.3 });
