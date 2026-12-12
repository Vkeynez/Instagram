// Soundtrack for "Be kind to small things" (plant twist story). Every time below is copied from the timeline in reel.html.
//
//   node reels/plant-twist-story/audio.js              music + sound effects -> out/audio.wav
//   node reels/plant-twist-story/audio.js --sfx-only   sound effects only    -> out/audio-sfx.wav
//
// Music: soft music box over a lofi beat, 60 BPM felt in half time (beat = 0.5 s, bar = 2 s, 12 bars), C major.
// It thins out to a few low notes when the blob has nothing left (10.4 s) and comes back warm on the twist (15.0 s).
const path = require('path');
const DUR = 24;
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, kick, hat, chime, popSfx } = S;
const MUSIC = !process.argv.includes('--sfx-only');
const rnd = seed => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ================= music ================= */
const CH = {
  C: { bass: 'C2', arp: ['C5', 'E5', 'G5', 'C6', 'G5', 'E5', 'G5', 'E5'], pad: ['C4', 'E4', 'G4'] },
  Am: { bass: 'A1', arp: ['A4', 'C5', 'E5', 'A5', 'E5', 'C5', 'E5', 'C5'], pad: ['A3', 'C4', 'E4'] },
  F: { bass: 'F2', arp: ['F4', 'A4', 'C5', 'F5', 'C5', 'A4', 'C5', 'A5'], pad: ['F3', 'A3', 'C4'] },
  G: { bass: 'G1', arp: ['G4', 'B4', 'D5', 'G5', 'D5', 'B4', 'D5', 'B5'], pad: ['G3', 'B3', 'D4'] },
  Dm: { bass: 'D2', arp: ['D4', 'F4', 'A4', 'D5', 'A4', 'F4', 'A4', 'F4'], pad: ['D3', 'F3', 'A3'] },
};
function bar(t0, name, o = {}) {
  if (!MUSIC) return;
  const { from = 0, to = 8, drums = true, vol = 1, sparse = false } = o;
  const c = CH[name];
  if (from === 0) {
    c.pad.forEach((s, i) => tone(t0, 2.0, n(s), { vol: 0.03 * vol, a: 0.25, r: 0.5, pan: (i - 1) * 0.4 }));
    tone(t0, 1.6, n(c.bass) * 2, { type: 'tri', vol: 0.11 * vol, a: 0.02, r: 0.4, decay: 1.2 });
  }
  for (let e = from; e < to; e++) {
    const t = t0 + e * 0.25;
    if (sparse && e % 4 !== 0) continue;
    tone(t + 0.012 * (e % 2), sparse ? 1.6 : 0.9, n(c.arp[e]) * (sparse ? 0.5 : 1), { type: 'bell', vol: (sparse ? 0.075 : 0.07) * vol, decay: sparse ? 2.2 : 5, pan: e % 2 ? 0.35 : -0.35 });
    if (!drums) continue;
    if (e === 0 || e === 5) kick(t, 0.26);
    if (e === 4) { noise(t, 0.12, { vol: 0.07, decay: 30, lp: 0.5, hp: 0.3 }); tone(t, 0.05, 330, { vol: 0.05, decay: 40 }); }   // soft rim
    if (e % 2 === 0) hat(t, 0.022); else hat(t + 0.03, 0.014);                                                           // lazy swing
    if (e === 6) tone(t, 0.3, n(c.bass) * 2, { type: 'tri', vol: 0.08, decay: 5 });
  }
}
bar(0, 'C'); bar(2, 'Am'); bar(4, 'F'); bar(6, 'G');
bar(8, 'C'); if (MUSIC) [['E6', 9.0], ['G6', 9.25], ['C7', 9.5]].forEach(([s, t]) => tone(t, 0.8, n(s), { type: 'bell', vol: 0.05, decay: 5 }));
bar(10, 'Am', { sparse: true, drums: false, vol: 0.8 });      // nothing left: slow, low, no beat
bar(12, 'Dm', { sparse: true, drums: false, vol: 0.8 });
bar(14, 'G', { sparse: true, drums: false, vol: 0.7, to: 4 });
bar(15 - 1, 'F', { from: 4, vol: 1.1 });                        // 15.0: the plant waters the blob, warmth returns
bar(16, 'G', { vol: 1.1 });
bar(18, 'C', { vol: 1.15 }); bar(20, 'F', { vol: 1.15 });
bar(22, 'G', { vol: 1.0 });                                      // leads back into bar 1 (C) for the loop
if (MUSIC) {                                                     // a small tune over the ending
  [['E6', 18.0, 0.5], ['G6', 18.5, 0.5], ['C7', 19.0, 1.0], ['A6', 20.0, 0.5], ['C7', 20.5, 0.5], ['A6', 21.0, 1.0], ['G6', 22.0, 0.75], ['D6', 22.75, 1.0]]
    .forEach(([s, t, d]) => tone(t, d + 0.5, n(s), { type: 'bell', vol: 0.06, decay: 3.2 }));
  // vinyl-ish hiss, very low
  noise(0, DUR, { vol: 0.006, decay: 0, lp: 0.6, hp: 0.5 });
}

/* ================= sound effects ================= */
// water sprinkling: soft hiss plus tiny random plinks
function sprinkle(t0, t1, v = 1, seed = 1) {
  noise(t0, t1 - t0, { vol: 0.035 * v, decay: 0, lp: 0.9, hp: 0.75, a: 0.05 });
  for (let t = t0, i = 0; t < t1; t += 0.045 + rnd(seed + i) * 0.04, i++) {
    const f = 1500 + rnd(seed * 3 + i * 1.7) * 2200;
    tone(t, 0.05, f, { f1: f * 1.35, vol: (0.03 + rnd(i + seed) * 0.03) * v, decay: 40, pan: rnd(i * 2 + seed) - 0.5 });
  }
}
// growth "bloop": a round rising note
const bloop = (t, f, v = 0.2) => { tone(t, 0.2, f, { f1: f * 1.7, vol: v, decay: 9, a: 0.004 }); tone(t, 0.14, f * 2, { f1: f * 3.2, vol: v * 0.25, decay: 14 }); };
const tick = (t, v = 0.06) => tone(t, 0.03, 1700, { type: 'square', vol: v, a: 0.001, r: 0.01 });

/* ---- Day 1 (0 to 2.7) ---- */
popSfx(0.06, 0.12); popSfx(0.17, 0.1);                          // caption + day sticker
tone(0.4, 0.3, 500, { f1: 760, type: 'tri', vol: 0.06, decay: 5 });   // the can tips
sprinkle(0.75, 2.45, 1, 1);
bloop(1.3, 330);                                                 // the sprout perks up
popSfx(1.47, 0.08); popSfx(1.77, 0.08);                          // two little hearts

/* ---- the day counter: a tick, a splash and a bloop that climbs every day (3.0, 3.5 ... 6.5) ---- */
const SCALE = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5'];
popSfx(2.96, 0.1);
for (let i = 0; i < 8; i++) {
  const T = 3.0 + i * 0.5;
  tick(T); tone(T, 0.06, 880, { type: 'tri', vol: 0.05, decay: 30 });
  sprinkle(T + 0.08, T + 0.38, 0.9, 10 + i);
  bloop(T + 0.2, n(SCALE[i]), 0.17);
}
// rain on days 13 and 21 (4.9 to 6.2) + the umbrella popping open
noise(4.85, 1.45, { vol: 0.075, decay: 0.25, lp: 0.55, hp: 0.35, a: 0.2 });
for (let t = 4.95, i = 0; t < 6.15; t += 0.05, i++) tone(t, 0.03, 900 + rnd(i + 80) * 1800, { vol: 0.018, decay: 60, pan: rnd(i + 5) - 0.5 });
tone(4.9, 0.12, 300, { f1: 620, type: 'tri', vol: 0.1, decay: 12 }); noise(4.9, 0.1, { vol: 0.07, decay: 30, lp: 0.4 });
popSfx(4.96, 0.1); popSfx(6.21, 0.1);

/* ---- Day 100: it shoots up (7.1 to 10.4) ---- */
tone(7.4, 0.09, n('E6'), { type: 'reed', vol: 0.08 }); tone(7.5, 0.16, n('A6'), { type: 'reed', vol: 0.08, decay: 5 });   // "!"
tone(7.82, 0.1, 620, { f1: 420, type: 'square', vol: 0.07, decay: 25 }); noise(7.82, 0.06, { vol: 0.12, decay: 50, lp: 0.6 });     // can lands
tone(8.08, 0.07, 560, { f1: 400, type: 'square', vol: 0.04, decay: 30 });
tone(7.4, 1.6, 110, { f1: 520, type: 'tri', vol: 0.09, a: 0.2, r: 0.1, vib: 0.01, vibHz: 9 });                               // rising growth
noise(7.4, 1.6, { vol: 0.05, decay: 0.3, lp: 0.12, lp1: 0.5, a: 0.3 });                                                    // rumble
for (let i = 0; i < 8; i++) bloop(7.5 + i * 0.17, 200 * Math.pow(1.122, i * 1.5), 0.13);                                  // leaves popping, rising
for (let t = 7.35, k = 0; t < 8.95; k++) { tick(t, 0.03); t += Math.max(0.04, 0.12 - k * 0.004); }                          // counter running to 100
tone(9.0, 0.3, 120, { f1: 60, vol: 0.3, decay: 10, a: 0.001 });                                                           // lands at full height
['C6', 'E6', 'G6', 'C7'].forEach((s, i) => chime(9.0 + i * 0.07, n(s), 0.1, (i - 1.5) * 0.3));
popSfx(8.26, 0.1); bloop(9.1, 520, 0.14);                                                                                // caption, eyes open
[9.7, 10.05].forEach((t, i) => tone(t, 0.1, 140, { f1: 70, vol: 0.16 - i * 0.05, decay: 20 }));                           // happy hops

/* ---- nothing left (10.4 to 13.2) ---- */
popSfx(10.53, 0.08);
noise(10.85, 0.6, { vol: 0.06, decay: 4, lp: 0.25, lp1: 0.06, a: 0.08 }); tone(10.85, 0.6, 330, { f1: 200, vol: 0.05, a: 0.06, r: 0.2 });   // sigh
[11.2, 12.15].forEach(t => { tone(t, 0.12, 1250, { f1: 620, vol: 0.09, decay: 22 }); });                                 // last drips from the empty can
tone(11.6 + 0.02, 0.08, n('E5'), { type: 'tri', vol: 0.07 }); tone(11.72, 0.2, n('A5'), { type: 'tri', vol: 0.07, decay: 5 });      // the plant: "?"

/* ---- twist (13.2 to 18.0) ---- */
popSfx(13.31, 0.09);
noise(13.35, 0.55, { vol: 0.05, decay: 3, lp: 0.1, lp1: 0.5, hp: 0.3, a: 0.1 });                                           // vine reaches down
popSfx(13.9, 0.13);                                                                                                       // takes the can
tone(14.05, 0.75, 260, { f1: 660, type: 'tri', vol: 0.08, a: 0.05, r: 0.1, vib: 0.008 });                                 // lifts it
// 15.0: the warm chime, then the shower
[['F4', 0], ['A4', 0.05], ['C5', 0.1], ['F5', 0.15], ['A5', 0.2], ['C6', 0.25]].forEach(([s, d], i) => tone(15.0 + d, 2.2, n(s), { type: 'bell', vol: 0.11, decay: 1.8, pan: (i - 2.5) * 0.2 }));
tone(15.0, 2.0, n('F3'), { vol: 0.09, a: 0.05, r: 0.8 });
popSfx(15.01, 0.08);
sprinkle(15.0, 17.9, 1.15, 40);
['C5', 'D5', 'E5', 'G5'].forEach((s, i) => bloop(15.4 + i * 0.27, n(s) * 0.5, 0.12));                                     // the drooping sprout lifts
// 16.5: bloom
tone(16.5, 0.14, 420, { f1: 1100, vol: 0.2, decay: 14 });
['G5', 'B5', 'D6', 'G6', 'B6', 'D7'].forEach((s, i) => chime(16.5 + i * 0.06, n(s), 0.11, (i - 2.5) * 0.25));
tone(17.05, 0.1, 140, { f1: 70, vol: 0.16, decay: 20 });                                                                  // lands from the happy hop
[16.9, 17.3, 17.7].forEach(t => popSfx(t, 0.06));                                                                          // hearts

/* ---- end line (18.0 to 23.0) ---- */
popSfx(18.3, 0.14); ['E6', 'G6', 'C7'].forEach((s, i) => chime(18.32 + i * 0.07, n(s), 0.1));
popSfx(19.8, 0.12);
[18.63, 19.26, 19.88, 20.51, 21.14, 21.77, 22.4].forEach((t, i) => tone(t, 0.08, 150, { f1: 80, vol: 0.07, decay: 24 }));              // soft bounces
[19.1, 20.1, 21.1, 22.1].forEach(t => popSfx(t, 0.045));                                                                   // hearts
noise(22.95, 0.6, { vol: 0.04, decay: 3, lp: 0.08, lp1: 0.5, hp: 0.3, a: 0.15 });                                          // fade back to Day 1

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'));
