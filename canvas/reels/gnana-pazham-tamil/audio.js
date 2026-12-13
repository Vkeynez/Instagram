// TAMIL VERSION. Soundtrack for "Vinayagar, Murugan and the fruit of wisdom (Gnana Pazham)" (temple traditions series),
// same music and effects as reels/gnana-pazham, timed to the Tamil voice clips.
// All sound is synthesized here (lib/synth.js): a tanpura-style drone in D, soft temple bells on scene changes and
// reveals, a few veena-like plucks for Narada, gentle chimes. No samples, nothing copyrighted.
//
//   node reels/gnana-pazham-tamil/audio.js    music + effects + voiceover -> out/audio.wav
//
// The timeline comes from timing.js (out/vo/durs.json), exactly as reel.html computes it.
const path = require('path');
const durs = require('./voice')();
const TM = require('./timing')(durs);
const { ORDER, A, LEN, DUR } = TM;
if (!Number.isInteger(Math.round(DUR * 44100 * 1000) / 1000)) throw new Error('DUR * 44100 must be whole: ' + DUR);
const cue = (id, k) => A[id] + TM.cue(id, k);   // absolute time of a cue (same cues as reel.html)
console.log('scenes', A, 'DUR', DUR);

const S = require('../../lib/synth')(DUR);
const { n, tone, noise, chime, pluck } = S;

/* ---- voiceover: each clip starts 0.3 s into its scene ---- */
for (const id of ORDER) S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), A[id] + TM.LEAD, { vol: 0.9 });

/* ---- tanpura-style drone in D (Sa = D3, Pa = A2), same recipe as nandi-faces-shiva ---- */
function tanpura(t, f, v = 0.05, pan = 0) {
  const W8 = [1, 0.62, 0.48, 0.36, 0.3, 0.22, 0.16, 0.11];
  W8.forEach((w, i) => {
    const k = i + 1;
    tone(t, 4.6, f * k * (1 + (k % 2 ? 0.0006 : -0.0005)), {
      type: 'sine', vol: v * w / Math.sqrt(k), a: 0.008 + 0.06 * i, r: 0.6, decay: 0.42 + 0.1 * i,
      vib: 0.0015, vibHz: 0.35 + 0.07 * k, pan: pan + (k % 2 ? 0.08 : -0.08),
    });
  });
  noise(t, 0.04, { vol: v * 0.25, decay: 90, lp: 0.25, pan });
}
const SA = n('D3'), SA_LO = n('D2'), PA = n('A2');
tone(0, DUR, SA_LO, { type: 'tuba', vol: 0.03, a: 0.25, r: 0.4, vib: 0.002, vibHz: 0.3 });
tone(0, DUR, PA, { type: 'sine', vol: 0.016, a: 0.25, r: 0.4, vib: 0.002, vibHz: 0.23, pan: -0.25 });
tone(0, DUR, SA, { type: 'sine', vol: 0.012, a: 0.25, r: 0.4, vib: 0.003, vibHz: 0.17, pan: 0.25 });
for (let c = 0; c * 4.8 < DUR; c++) {
  [[PA, -0.3], [SA, 0.1], [SA, 0.2], [SA_LO, -0.05]].forEach(([f, pan], i) => {
    const t = c * 4.8 + i * 1.2; if (t < DUR - 0.4) tanpura(t, f, 0.05, pan);
  });
}

/* ---- bells and chimes ---- */
function bell(t, f = n('D5'), v = 0.07, pan = 0) {   // temple bell: inharmonic partials, long ring
  const P = [[0.5, 0.35, 0.9], [1, 1, 1.1], [1.004, 0.6, 1.1], [1.19, 0.45, 1.6], [1.5, 0.35, 1.9], [2.0, 0.3, 2.3], [2.74, 0.2, 3.2], [3.76, 0.12, 4.4]];
  for (const [r, w, d] of P) tone(t, 3.6, f * r, { type: 'sine', vol: v * w, a: 0.002, r: 0.5, decay: d, pan });
  noise(t, 0.03, { vol: v * 0.6, decay: 140, lp: 0.9, hp: 0.4, pan });
}
const soft = (t, notes, v = 0.04, step = 0.1) => notes.forEach((s, i) => chime(t + i * step, n(s), v, (i - (notes.length - 1) / 2) * 0.3));
// veena-like pluck: bright attack, slow decay, a little pitch bend (meend) on the last note
function vpluck(t, note, v = 0.05, pan = 0, bend = 0) {
  const f = n(note);
  tone(t, 1.8, f, { type: 'reed', vol: v * 0.5, a: 0.004, decay: 2.2, f1: bend ? f * bend : undefined, pan });
  tone(t, 1.8, f * 2, { type: 'sine', vol: v * 0.35, a: 0.003, decay: 3.0, pan });
  noise(t, 0.02, { vol: v * 0.4, decay: 160, hp: 0.5, pan });
}

/* hook: opening bell and a soft shimmer on the glowing fruit */
bell(0.02, n('D5'), 0.08);
soft(0.9, ['A5', 'B5', 'D6'], 0.03, 0.12);

/* scene-change bells (alternating pitch and side) */
ORDER.slice(1).forEach((id, i) => bell(A[id], i % 2 ? n('D5') : n('A4'), 0.065, i % 2 ? 0.2 : -0.2));

/* gift: veena phrase as the instrument glows in (Narada), chime as the fruit appears */
['D4', 'F#4', 'A4', 'D5', 'A4'].forEach((s, i) => vpluck(A.gift + 1.6 + i * 0.32, s, 0.05, 0.3, i === 4 ? 1.06 : 0));
soft(cue('gift', 'fruit'), ['D6', 'F#6', 'A6', 'D7'], 0.035, 0.14);
chime(cue('gift', 'mango'), n('A6'), 0.025, 0);

/* contest: soft rising shimmer as the globe appears */
['A5', 'B5', 'D6', 'E6'].forEach((s, i) => chime(cue('contest', 'world') - 0.3 + i * 0.16, n(s), 0.025, -0.3 + i * 0.2));

/* peacock: a calm airy swell (no comic whoosh) and a few chimes along the trail */
noise(A.peacock + 0.4, 4.0, { vol: 0.018, decay: 0.6, lp: 0.08, lp1: 0.3, hp: 0.15 });
['D6', 'E6', 'F#6', 'A6'].forEach((s, i) => chime(A.peacock + 0.8 + i * 1.0, n(s), 0.02, Math.sin(i * 2) * 0.5));

/* parents: one small bell each time the mouse completes a turn, warm chord when the fruit settles */
{ const t0 = TM.cue('parents', 'walk'), t1 = TM.cue('parents', 'end');   // same turn window as reel.html (Tamil)
  // turns = 3 * eInOut(u): find the moments turns crosses 1, 2, 3
  const eInOut = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  [1, 2, 3].forEach((k, i) => {
    let lo = 0, hi = 1; for (let it = 0; it < 40; it++) { const m = (lo + hi) / 2; if (3 * eInOut(m) < k - 0.04) lo = m; else hi = m; }
    bell(A.parents + t0 + lo * (t1 - t0), n(['A5', 'B5', 'D6'][i]), 0.035, -0.2 + i * 0.2);
  });
}
soft(cue('parents', 'won') + 0.6, ['D6', 'F#6', 'A6'], 0.035, 0.12);
tone(cue('parents', 'won') + 0.6, 2.4, n('D4'), { type: 'sine', vol: 0.025, a: 0.5, r: 0.8 });

/* palani: light from above (soft swell), bell on "Pazham Nee" */
tone(cue('palani', 'parents') - 0.4, 3.0, n('A4'), { type: 'sine', vol: 0.02, a: 1.0, r: 1.2 });
soft(cue('palani', 'parents'), ['A5', 'D6'], 0.03, 0.16);
bell(cue('palani', 'nee') - 0.25, n('D5'), 0.05, 0.1);

/* name: chimes on the two pills */
soft(cue('name', 'pazham'), ['D6', 'F#6'], 0.03, 0.12);
soft(cue('name', 'palani'), ['A6', 'D7'], 0.03, 0.12);

/* cta: gentle shimmer on the follow pill; the drone fades in the last 0.3 s and loops into the hook bell */
soft(A.cta + 0.4, ['D6', 'F#6', 'A6'], 0.035, 0.1);

S.write(path.join(__dirname, 'out', 'audio.wav'), { duck: 0.3 });
