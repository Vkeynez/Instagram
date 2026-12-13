// Soundtrack for "Desk glow-up: before and after". Every time below is copied from the timeline in reel.html.
//
//   node reels/desk-glow-up/audio.js              music + sound effects -> out/audio.wav
//   node reels/desk-glow-up/audio.js --sfx-only   sound effects only    -> out/audio-sfx.wav
//
// Music: one steady 120 BPM grid for the whole reel (beat = 0.5 s, bar = 2 s), C major.
//   0 to 2.5     lazy "meh" groove (tuba bass, sleepy reed), the same as the ending so the loop is seamless
//   2.5 to 4.0   GLOW-UP card: slam, snare build into bar 3
//   4.0 to 8.0   the glow-up groove: a kick on every beat, and every hop LANDS on a kick (4.0, 4.5 ... 7.5)
//   8.0 to 11.0  "after" chorus with a little reed tune
//   11.0 to 12.5 thins out to bells and clock ticks ("2 days later...")
//   12.5         the mess snaps back: crash, music cut, then a wah-wah shrug and the lazy groove returns
const path = require('path');
const DUR = 17;
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, kick, snare, hat, pluck, chime, popSfx, whoosh } = S;
const MUSIC = !process.argv.includes('--sfx-only');

const BEAT0 = 4.0, BT = 0.5, beatOf = i => BEAT0 + i * BT;   // hop landings, same as reel.html
const SNAP = 12.5;

/* ================= music ================= */
function lazy(t0, t1) {                       // sleepy groove: bass on beats 1 and 3, soft rim on 2 and 4, a sagging reed
  if (!MUSIC) return;
  const bass = ['A1', 'E2', 'F1', 'C2'];
  for (let t = t0, b = 0; t < t1 - 0.01; t += BT, b++) {
    const bar = Math.floor(t / 2) % 2, inBar = Math.round((t % 2) / BT);
    if (inBar % 2 === 0) tone(t, 0.42, n(bass[bar * 2 + inBar / 2]), { type: 'tuba', vol: 0.26, decay: 3, a: 0.012, f1: n(bass[bar * 2 + inBar / 2]) * 0.985 });
    else { noise(t, 0.08, { vol: 0.05, decay: 40, lp: 0.5, hp: 0.3 }); tone(t, 0.05, 330, { vol: 0.04, decay: 40 }); }
    hat(t + 0.25, 0.02);
    const ch = bar ? ['F3', 'A3', 'C4'] : ['E3', 'A3', 'C4'];
    if (inBar % 2 === 1) ch.forEach((s, i) => tone(t, 0.14, n(s), { type: 'tri', vol: 0.05, decay: 8, pan: (i - 1) * 0.4 }));
  }
  // the sagging two-note reed, once per bar
  for (let t = Math.ceil(t0 / 2) * 2; t < t1 - 0.6; t += 2) {
    tone(t + 0.02, 0.9, n('E4'), { type: 'reed', vol: 0.07, vib: 0.012, vibHz: 5, a: 0.03, r: 0.12, f1: n('E4') * 0.97 });
    tone(t + 1.0, 0.9, n('C4'), { type: 'reed', vol: 0.07, vib: 0.012, vibHz: 5, a: 0.03, r: 0.12, f1: n('C4') * 0.97 });
  }
}
const GROOVE = [
  { root: 'C2', ch: ['C4', 'E4', 'G4', 'C5'] }, { root: 'A1', ch: ['A3', 'C4', 'E4', 'A4'] },
  { root: 'F2', ch: ['F3', 'A3', 'C4', 'F4'] }, { root: 'G1', ch: ['G3', 'B3', 'D4', 'G4'] },
];
function groove(t0, bars, o = {}) {
  if (!MUSIC) return;
  const { mel = null, vol = 1, until = 99 } = o;
  for (let b = 0; b < bars; b++) {
    const bar = GROOVE[(b + (o.offset || 0)) % 4], tb = t0 + b * 2;
    for (let e = 0; e < 8; e++) {
      const t = tb + e * BT / 2;
      if (t > until - 0.01) break;
      if (e % 2 === 0) kick(t, 0.42 * vol);                 // kick on every beat
      if (e % 4 === 2) snare(t, 0.16 * vol);
      hat(t, e % 2 ? 0.07 : 0.04);
      tone(t, 0.2, n(bar.root) * (e % 2 ? 2 : 1), { type: 'tri', vol: 0.18 * vol, decay: 6 });
      pluck(t, n(bar.ch[[0, 1, 2, 3, 2, 1, 2, 3][e]]), 0.06 * vol, e % 2 ? 0.45 : -0.45);
    }
  }
  if (mel) mel.forEach(([t, d, s]) => tone(t, d, n(s), { type: 'reed', vol: 0.1, vib: 0.006, a: 0.01, r: 0.05 }));
}

lazy(0, 2.5);
if (MUSIC) {
  // GLOW-UP card (2.5 to 3.5) and the circle back into the desk (3.5 to 4.0): snare build
  kick(2.55, 0.5); noise(2.55, 0.9, { vol: 0.09, decay: 3, lp: 0.9, hp: 0.5 });                    // slam + crash tail
  for (let i = 0; i < 12; i++) snare(2.75 + i * 0.104, 0.05 + i * 0.012);
  tone(2.7, 1.3, 220, { f1: 880, type: 'tri', vol: 0.06, a: 0.3, r: 0.05 });                         // riser into bar 3
  // glow-up groove: 4 bars, 4.0 to 12.0 split into hops (4 to 8) and "after" (8 to 11)
  groove(4.0, 2);
  groove(8.0, 2, { offset: 0, mel: [[8.0, 0.45, 'E5'], [8.5, 0.45, 'G5'], [9.0, 0.9, 'C6'], [10.0, 0.45, 'C6'], [10.5, 0.45, 'A5']], until: 11.0 });
  noise(8.0, 1.0, { vol: 0.1, decay: 3, lp: 0.9, hp: 0.5 });                                        // crash on "after"
  // "2 days later": bells only, on the same grid
  ['C5', 'E5', 'G5', 'E5', 'F5', 'A5'].forEach((s, i) => tone(11.0 + i * 0.25, 0.8, n(s), { type: 'bell', vol: 0.06, decay: 4, pan: i % 2 ? 0.3 : -0.3 }));
  tone(11.0, 1.5, n('C3'), { vol: 0.05, a: 0.2, r: 0.3 });
  tone(12.0, 0.5, n('G4'), { type: 'bell', vol: 0.06, decay: 4 }); tone(12.25, 0.25, n('B4'), { type: 'bell', vol: 0.06, decay: 4 });
}
// ending: wah-wah shrug, then the same lazy groove as the opening (loops into 0.0)
if (MUSIC) ['Bb3', 'A3', 'Ab3'].forEach((s, i) => tone(12.95 + i * 0.32, i === 2 ? 0.75 : 0.3, n(s), { type: 'tuba', vol: 0.22, vib: i === 2 ? 0.03 : 0.008, vibHz: 6, a: 0.02, r: 0.08, f1: i === 2 ? n('G3') : null }));
lazy(14.0, 17.0);

/* ================= sound effects ================= */
const bloop = (t, f, v = 0.18) => { tone(t, 0.2, f, { f1: f * 1.7, vol: v, decay: 9, a: 0.004 }); tone(t, 0.14, f * 2, { f1: f * 3.2, vol: v * 0.25, decay: 14 }); };
const tink = (t, f, v = 0.08) => tone(t, 0.08, f, { type: 'bell', vol: v, decay: 30 });
const thud = (t, v = 0.16) => tone(t, 0.1, 150, { f1: 75, vol: v, decay: 22 });

/* ---- before (0 to 2.5) ---- */
noise(0, 2.6, { vol: 0.012, decay: 0, lp: 0.5, hp: 0.4 });                                       // drizzle from the gloom cloud
noise(1.1, 0.65, { vol: 0.06, decay: 4, lp: 0.25, lp1: 0.06, a: 0.08 }); tone(1.1, 0.6, 330, { f1: 200, vol: 0.05, a: 0.06, r: 0.2 });   // sigh

/* ---- card (2.5 to 3.5) ---- */
whoosh(2.5, 0.12);
['C5', 'E5', 'G5', 'C6', 'E6'].forEach((s, i) => chime(2.58 + i * 0.06, n(s), 0.1, (i - 2) * 0.2));
popSfx(2.75, 0.12);                                                                               // "8 beats. 8 things."
thud(3.25, 0.14);                                                                                 // the blob lands
whoosh(3.5, 0.11);                                                                                // iris back to the desk
popSfx(3.67, 0.1); popSfx(3.72, 0.1);                                                              // badge, counter

/* ---- the 8 hops: every landing is ON the beat, a pop plus a note climbing the scale ---- */
const SCALE = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'];
for (let i = 0; i < 8; i++) {
  const B = beatOf(i);
  if (i !== 4) tone(B - 0.28, 0.24, 300, { f1: 700, type: 'tri', vol: 0.045, decay: 4 });         // little "hup" on take-off
  popSfx(B, 0.16);
  bloop(B, n(SCALE[i]) / 2, 0.15);
  tick(B, 0.05);
}
function tick(t, v) { tone(t, 0.03, 1700, { type: 'square', vol: v, a: 0.001, r: 0.01 }); }        // the counter clicks over
// 4.0 papers: flutter then a soft slap
noise(3.72, 0.28, { vol: 0.06, decay: 2, lp: 0.9, hp: 0.6, a: 0.05 }); noise(4.0, 0.06, { vol: 0.12, decay: 50, lp: 0.4 });
// 4.5 pens: three tinks into the cup
[0, 0.03, 0.06].forEach((d, j) => tink(4.5 + d * 2, [n('E6'), n('G6'), n('C7')][j]));
// 5.0 cable: a quick zip as it coils
tone(4.72, 0.28, 260, { f1: 1300, type: 'square', vol: 0.03, vib: 0.08, vibHz: 30, a: 0.01, r: 0.02 });
// 5.5 mugs: three clinks
[0, 0.05, 0.1].forEach((d, j) => tink(5.5 + d, [n('A5'), n('C6'), n('E6')][j], 0.1));
// 6.0 sock: flies off screen with a whoosh and a rising slide whistle
noise(5.98, 0.4, { vol: 0.12, decay: 5, lp: 0.15, lp1: 0.9, hp: 0.3, pan: -0.6 });
tone(6.0, 0.4, 500, { f1: 1600, type: 'sine', vol: 0.09, vib: 0.02, vibHz: 8, a: 0.01, r: 0.08 });
// 6.5 plant: boing
tone(6.45, 0.28, 220, { f1: 760, type: 'tri', vol: 0.1, decay: 6 });
// 7.0 lamp: click, then a warm hum swell
tone(7.0, 0.02, 2400, { type: 'square', vol: 0.12, a: 0.001, r: 0.005 }); noise(7.0, 0.03, { vol: 0.15, decay: 120 });
['C4', 'E4', 'G4'].forEach((s, i) => tone(7.0, 1.0, n(s), { vol: 0.035, a: 0.15, r: 0.4, pan: (i - 1) * 0.4 }));
// 7.5 sparkle: crumpled notes poof, shimmer
['C6', 'E6', 'G6', 'C7', 'E7'].forEach((s, i) => chime(7.5 + i * 0.05, n(s), 0.09, (i - 2) * 0.25));
noise(7.5, 0.6, { vol: 0.04, decay: 4, lp: 1, hp: 0.8 });

/* ---- after (8.0 to 11.0) ---- */
popSfx(8.0, 0.14); popSfx(8.07, 0.12);                                                            // badge + caption
['C5', 'E5', 'G5', 'C6'].forEach((s, i) => tone(8.0, 0.6, n(s), { type: 'reed', vol: 0.05, decay: 3, pan: (i - 1.5) * 0.3 }));   // ta-da
for (let t = 8.5; t < 11.0; t += 0.5) thud(t, 0.07);                                               // proud little bounces
[8.3, 9.1, 9.9, 10.6].forEach((t, i) => chime(t, n(['G6', 'E6', 'C7', 'G6'][i]), 0.04, i % 2 ? 0.5 : -0.5));   // twinkles

/* ---- 2 days later (11.0 to 12.5) ---- */
popSfx(11.05, 0.14); popSfx(11.1, 0.1);                                                            // caption + calendar
for (let t = 11.25; t < 12.45; t += 0.25) tone(t, 0.03, t * 4 % 2 < 1 ? 1300 : 1000, { type: 'square', vol: 0.035, a: 0.001, r: 0.01 });   // tick tock
[11.35, 11.85].forEach(t => noise(t, 0.12, { vol: 0.08, decay: 25, lp: 0.7, hp: 0.4 }));        // calendar page flips

/* ---- 12.5: the snap ---- */
tone(SNAP, 0.5, 110, { f1: 40, vol: 0.38, decay: 7, a: 0.004 });                                    // thump
noise(SNAP, 0.5, { vol: 0.24, decay: 8, lp: 0.6, a: 0.006 });                                                // crash
for (let i = 0; i < 7; i++) tink(SNAP + 0.02 + i * 0.035, 900 + ((i * 5) % 7) * 260, 0.07);     // clatter
popSfx(13.2, 0.12);                                                                                // speech bubble
[13.4, 14.4].forEach(t => tone(t - 0.1, 0.12, 380, { f1: 520, type: 'tri', vol: 0.05, decay: 10 }));   // shrugs
popSfx(13.8, 0.14);                                                                                // call-to-action sticker
thud(15.28, 0.14); noise(14.85, 0.5, { vol: 0.05, decay: 4, lp: 0.25, lp1: 0.06, a: 0.08 });      // flops back down
popSfx(15.32, 0.1);                                                                                 // gloom cloud, BEFORE badge and hook caption return
noise(15.3, 1.7, { vol: 0.012, decay: 0, lp: 0.5, hp: 0.4 });                                     // drizzle (matches the opening)

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'));
