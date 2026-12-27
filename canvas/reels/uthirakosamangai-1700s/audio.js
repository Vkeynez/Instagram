// Soundtrack for "If This Temple Tree Could Talk" (temple traditions series). Original, code-synthesized only:
// tanpura-style drone (Sa/Pa in D), soft temple bells on scene changes, a soft tone on every year, low wind and rain for
// the 1709 cyclone, and the voiceover with the music ducked under it (synth.mixWav).
//   node reels/uthirakosamangai-1700s/audio.js   -> out/audio.wav
// All times come from timing.js (out/vo/durs.json) and words.js, the same sources reel.html uses.
const path = require('path');
const durs = require('./voice')();                 // (re)writes out/vo/*.wav and durs.json from the cached clips
const TM = require('./timing')(durs), A = TM.T0, DUR = TM.DUR, L = TM.LEAD;
if (Math.abs(DUR * 44100 - Math.round(DUR * 44100)) > 1e-6) throw new Error('DUR * 44100 must be whole');
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, chime } = S;
// word times from words.js (seconds from the start of each clip), same lookup as sayAt() in lib/karaoke.js
global.window = {}; require('./words.js'); const VO = global.window.VO_WORDS;
const norm = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '');
function at(id, word, frac) {
  const ws = (VO && VO.lines[id] && VO.lines[id].words) || [];
  const w = ws.find(w => norm(w[0]).includes(norm(word)));
  return A[id] + L + (w ? w[1] : frac * durs[id]);
}
console.log('DUR', DUR, 'scene starts', A);

/* ---- voiceover: each clip starts 0.3 s into its scene ---- */
for (const id of TM.ORDER) S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), A[id] + L, { vol: 0.9 });

/* ---- tanpura-style drone in D (Sa = D3, Pa = A2) ---- */
const SA = n('D3'), PA = n('A2'), SA_LO = n('D2');
tone(0, DUR, SA_LO, { vol: 0.05, a: 1.5, r: 0.5, vib: 0.002, vibHz: 0.3, pan: -0.15 });
tone(0, DUR, SA, { type: 'reed', vol: 0.016, a: 2.0, r: 0.5, vib: 0.003, vibHz: 0.21, pan: 0.15 });
tone(0, DUR, PA, { vol: 0.03, a: 2.0, r: 0.5, vib: 0.002, vibHz: 0.27 });
function tanpura(t, f, v, pan) {
  for (let k = 1; k <= 9; k++) tone(t, 3.6, f * k * (1 + 0.0008 * k), { vol: v / Math.pow(k, 0.9), a: 0.01 + 0.004 * k, r: 0.4, decay: 0.55 + 0.32 * k, vib: 0.0015, vibHz: 4 + k * 0.3, pan });
}
for (let c = 0; c * 3.2 < DUR - 0.2; c++) {
  const t = c * 3.2;
  [[PA, 0.045, -0.3], [SA * 2, 0.03, 0.1], [SA * 2, 0.03, 0.2], [SA, 0.05, -0.1]].forEach(([f, v, p], i) => {
    if (t + i * 0.8 < DUR - 0.3) tanpura(t + i * 0.8, f, v, p);
  });
}

/* ---- effects ---- */
function bell(t, f, v = 0.1, pan = 0) {            // temple bell: bright strike, inharmonic partials, slow beating hum
  tone(t, 4.2, f, { type: 'bell', vol: v, a: 0.002, decay: 1.0, pan });
  tone(t, 4.2, f * 1.004, { vol: v * 0.45, a: 0.002, decay: 0.8, pan });
  tone(t, 2.4, f * 2.01, { vol: v * 0.22, a: 0.002, decay: 1.8, pan });
  tone(t, 1.0, f * 3.98, { vol: v * 0.08, a: 0.001, decay: 5, pan });
  noise(t, 0.03, { vol: v * 0.5, decay: 140, hp: 0.5, pan });
}
const shimmer = (t, notes, gap = 0.09, v = 0.05) => notes.forEach((s, i) => chime(t + i * gap, n(s), v, (i / (notes.length - 1 || 1) - 0.5) * 0.8));
function chirp(t, v = 0.03, pan = 0.4) { for (let k = 0; k < 2; k++) tone(t + k * 0.09, 0.07, 4200, { f1: 5600, vol: v, a: 0.005, r: 0.03, pan }); }

/* hook: opening bell, the timeline draws itself, a chime on "1700s" */
bell(0.02, n('D5'), 0.11);
for (let k = 0; k < 8; k++) chime(0.35 + k * 0.26, n(['D6', 'E6', 'F#6', 'A6', 'B6', 'D7', 'E7', 'F#7'][k]), 0.008, k / 4 - 0.9);
chime(at('hook', '1700s', 0.8), n('A6'), 0.02);

/* tree: scene bell, leaf rustle, soft chimes as the two labels appear */
bell(A.tree, n('A4'), 0.07, -0.2);
for (let t = A.tree + 0.6; t < A.tree + TM.LEN.tree - 0.6; t += 1.7) noise(t, 0.5, { vol: 0.005, decay: 5, hp: 0.6, a: 0.15, pan: 0.3 });
chime(at('tree', 'three', 0.4), n('D6'), 0.018, -0.3);
chime(at('tree', 'no', 0.75), n('A5'), 0.018, 0.3);

/* every year lands with a soft gong-like tone and a high chime (quiet, under the voice) */
function land(t, f = 'D6') { tone(t, 0.5, n('D3'), { vol: 0.045, a: 0.004, decay: 7 }); chime(t, n(f), 0.024); }

/* cyclone: wind and rain swell (kept low), dies down before the famine words */
bell(A.cyclone, n('D4'), 0.06, 0.2);
land(at('cyclone', '1709', 0.08), 'A5');
const c0 = at('cyclone', 'cyclone', 0.3) - 0.4, c1 = at('cyclone', 'Worse', 0.74);
for (let t = c0; t < c1; t += 0.45) { const u = Math.sin(Math.PI * (t - c0 + 0.2) / (c1 - c0 + 0.4)); noise(t, 0.8, { vol: 0.02 * u, decay: 1.5, lp: 0.05, lp1: 0.16, a: 0.3, pan: Math.sin(t * 2) * 0.5 }); noise(t, 0.5, { vol: 0.004 * u, decay: 3, hp: 0.6, a: 0.15 }); }

/* plate: lamplight bell, landing year, a small shimmer on the gifts */
bell(A.plate, n('A4'), 0.07, -0.2);
land(at('plate', '1742', 0.2));
shimmer(at('plate', 'royal', 0.6), ['D6', 'F#6', 'A6'], 0.12, 0.016);
chime(at('plate', 'Friday', 0.85), n('B6'), 0.014, 0.3);

/* village gifts: the three timeline points */
bell(A.repeat_gifts, n('D5'), 0.06, 0.2);
[['1732', 'D6', 0.6], ['1742', 'E6', 0.75], ['1760', 'F#6', 0.9]].forEach(([w, f, fr]) => land(at('repeat_gifts', w, fr), f));

/* king: a low, calm bell; the two years */
bell(A.repeat_king, n('A3'), 0.08, -0.2);
land(at('repeat_king', '1772', 0.65), 'A5');
land(at('repeat_king', '1795', 0.85), 'E5');

/* festival: present day, temple bell and lamp shimmer */
bell(A.festival, n('D5'), 0.08, 0.2);
chime(at('festival', 'yearly', 0.1), n('A6'), 0.016, -0.3);
chime(at('festival', '1700s', 0.62), n('F#6'), 0.014, 0.3);

/* cta: soft bell, gentle shimmer; fades into the hook's opening bell */
bell(A.cta, n('A4'), 0.07);
shimmer(A.cta + TM.LEN.cta - 0.8, ['A5', 'D6', 'F#6'], 0.12, 0.022);

S.write(path.join(__dirname, 'out', 'audio.wav'), { duck: 0.3 });
