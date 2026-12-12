// Soundtrack for "My cat at 3 PM / 3 AM". Every time below is copied from the scene timeline in reel.html:
//   0-2.4 hook | 2.4-4.8 time-lapse | 4.8-7.4 eyes snap open (5.65) | 7.4-10.0 zoomies | 10.0-13.6 the cup (crash 12.95)
//   13.6-16.2 landing (14.2) | 16.2-18.4 chaos | 18.4-21.5 sunrise
//
//   node reels/cat-3am-zoomies/audio.js              music + sound effects -> out/audio.wav
//   node reels/cat-3am-zoomies/audio.js --sfx-only   sound effects only    -> out/audio-sfx.wav
const path = require('path');
const DUR = 21.5;   // same as DUR in reel.html (21.5 also keeps 44100 * DUR a whole number of samples)
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, kick, snare, hat, pluck, chime, blip, popSfx, whoosh } = S;
const MUSIC = !process.argv.includes('--sfx-only');

/* ---- cat voice + helpers (sound effects) ---- */
// meow: quick rise then a slow fall, nasal reed with a little vibrato
function meow(t, f = 620, v = 0.13, len = 0.34, pan = 0) {
  tone(t, 0.09, f, { f1: f * 1.55, type: 'reed', vol: v, a: 0.015, r: 0.01, pan });
  tone(t + 0.09, len - 0.09, f * 1.55, { f1: f * 1.02, type: 'reed', vol: v, vib: 0.02, vibHz: 9, a: 0.004, r: 0.08, pan });
}
// "mrrp?" chirp: short rising trill
const chirp = (t, f = 700, v = 0.11, pan = 0) => tone(t, 0.16, f, { f1: f * 1.7, type: 'reed', vol: v, vib: 0.07, vibHz: 30, a: 0.01, r: 0.03, pan });
// purr: a slow string of soft low pulses
function purr(t0, len, v = 0.07) { for (let t = t0; t < t0 + len; t += 0.038) { const br = 0.55 + 0.45 * Math.sin((t - t0) * 4.2); tone(t, 0.03, 58, { type: 'tuba', vol: v * br, a: 0.004, r: 0.012 }); } }
// claws skittering on the floor
function scrabble(t0, len, v = 0.05, pan = 0) { for (let t = t0, k = 0; t < t0 + len; t += 0.045, k++) noise(t, 0.02, { vol: v * (0.6 + 0.4 * ((k * 7) % 3) / 2), decay: 120, hp: 0.6, pan }); }
const thud = (t, v = 0.4) => { tone(t, 0.2, 130, { f1: 48, vol: v, decay: 13, a: 0.001 }); noise(t, 0.08, { vol: v * 0.45, decay: 35, lp: 0.3 }); };
const tink = (t, f = 1900, v = 0.1) => { tone(t, 0.25, f, { type: 'bell', vol: v, decay: 16 }); noise(t, 0.03, { vol: v * 0.6, decay: 90, hp: 0.5 }); };
const tick = (t, f = 1500, v = 0.05) => tone(t, 0.025, f, { type: 'square', vol: v, a: 0.001, r: 0.006 });
// pizzicato string: short triangle pluck with a tiny finger noise
const pizz = (t, f, v = 0.14, pan = 0) => { tone(t, 0.26, f, { type: 'tri', vol: v, decay: 13, a: 0.002, pan }); tone(t, 0.12, f * 2, { type: 'sine', vol: v * 0.3, decay: 25, pan }); noise(t, 0.012, { vol: v * 0.25, decay: 200, hp: 0.4, pan }); };

/* ---- music A: sweet tiptoe pizzicato, 100 bpm in C (hook, time-lapse, and again at sunrise so the loop is seamless) ---- */
function tiptoe(t0, beats) {
  if (!MUSIC) return;
  const B = 0.6;
  const bass = ['C3', 'G3', 'A2', 'E3', 'F2', 'C3', 'G2', 'D3'];
  const mel = [['E5', 'G5'], ['C6', null], ['E5', 'A5'], ['G5', null], ['F5', 'A5'], ['C6', 'A5'], ['G5', 'B5'], ['D6', null]];
  for (let b = 0; b < beats; b++) {
    const t = t0 + b * B;
    pizz(t, n(bass[b % 8]), 0.23, -0.2);
    mel[b % 8].forEach((s, i) => { if (s) pizz(t + i * B / 2, n(s), 0.16, 0.3); });
    if (b % 2 === 1) pizz(t + B / 2, n(bass[b % 8]) * 2, 0.1, 0.1);
  }
}
tiptoe(0, 8);                                        // 0 - 4.8
tiptoe(18.4, 5);                                     // 18.4 - 21.4

/* ---- music B: 2:59 AM suspense (4.8 - 7.4) ---- */
if (MUSIC) {
  ['E3', 'F3', 'E3'].forEach((s, i) => pizz(4.9 + i * 0.25, n(s), 0.13, -0.2));        // creeping, then silence before the snap
  // after the snap: tremolo cluster swelling into the zoomies
  for (const [s, pan] of [['E4', -0.4], ['F4', 0.4], ['B4', 0]]) tone(5.75, 1.65, n(s), { type: 'reed', vol: 0.05, vib: 0.012, vibHz: 13, a: 1.2, r: 0.03, f1: n(s) * 1.12, pan });
  noise(6.3, 1.1, { vol: 0.09, decay: 0.2, lp: 0.03, lp1: 0.7, hp: 0.3, a: 0.8 });       // riser
  for (let i = 0; i < 8; i++) snare(6.92 + i * 0.06, 0.05 + i * 0.016);                  // snare roll into 7.4
}

/* ---- music C: zoomies gallop. 8 beats per call; chromatic circus line in A minor ---- */
function gallop(t0, B, beats, o = {}) {
  if (!MUSIC) return;
  const { lead = true, v = 1 } = o;
  const roots = ['A2', 'A2', 'F2', 'F2', 'D2', 'D2', 'E2', 'E2'];
  const line = ['A5', 'C6', 'E6', 'Eb6', 'D6', 'C6', 'B5', 'C6', 'F5', 'A5', 'C6', 'B5', 'Bb5', 'A5', 'G#5', 'A5',
    'D6', 'F6', 'A6', 'G#6', 'G6', 'F6', 'E6', 'D6', 'E6', 'G#5', 'B5', 'D6', 'E6', 'D6', 'B5', 'G#5'];
  for (let b = 0; b < beats; b++) {
    const t = t0 + b * B, r = n(roots[b % 8]);
    if (b % 2 === 0) kick(t, 0.42 * v); else snare(t, 0.2 * v);
    hat(t, 0.05 * v); hat(t + B / 2, 0.08 * v); hat(t + B * 0.75, 0.04 * v);
    tone(t, B * 0.45, r, { type: 'tuba', vol: 0.24 * v, decay: 5, a: 0.004 });
    tone(t + B / 2, B * 0.3, r * 3, { type: 'tri', vol: 0.08 * v, decay: 12, pan: 0.4 }); tone(t + B / 2, B * 0.3, r * 4, { type: 'tri', vol: 0.07 * v, decay: 12, pan: -0.4 });
    if (lead) for (let k = 0; k < 4; k++) {
      const s = line[(b * 4 + k) % line.length];
      tone(t + k * B / 4, B / 4 * 0.9, n(s), { type: 'square', vol: 0.085 * v, decay: 9, a: 0.003, r: 0.01, pan: k % 2 ? 0.25 : -0.25 });
    }
  }
}
gallop(7.4, 0.325, 8);                               // 7.4 - 10.0   zoomies
gallop(13.6, 0.325, 8, { lead: false, v: 0.7 });     // 13.6 - 16.2  landing + biscuits: rhythm only, quieter
gallop(16.2, 0.275, 8, { v: 1.05 });                 // 16.2 - 18.4  even faster

/* ---- music D: the cup. Sneaky pizzicato that follows the paw (10.0 - 12.95), sad trombone after the crash ---- */
if (MUSIC) {
  [[10.05, 'A2'], [10.3, 'C3'], [10.6, 'E3'], [10.9, 'A2'], [11.2, 'F3'], [11.5, 'E3'], [11.8, 'Eb3'], [12.1, 'D3'], [12.4, 'G#3']].forEach(([t, s], i) => pizz(t, n(s), 0.17, i % 2 ? 0.25 : -0.25));
  [[10.6, 'E5'], [11.2, 'F5'], [12.4, 'G#5']].forEach(([t, s]) => pizz(t + 0.06, n(s), 0.1, 0.3));
  tone(11.5, 0.9, n('E2'), { type: 'reed', vol: 0.05, vib: 0.01, vibHz: 11, a: 0.3, r: 0.1 });      // held breath under "Don't. You. DARE."
  [['E3', 13.08], ['Eb3', 13.3]].forEach(([s, t]) => tone(t, 0.24, n(s), { type: 'tuba', vol: 0.2, a: 0.02, r: 0.06, f1: n(s) * 0.94, vib: 0.01 }));
}

/* ================= sound effects (kept in --sfx-only) ================= */
/* hook 0 - 2.4 */
popSfx(0.05); popSfx(0.27, 0.12);                    // caption, clock sticker
purr(0.3, 1.9, 0.06);
[0.6, 1.5].forEach(t => tone(t, 0.5, 520, { f1: 330, vol: 0.035, a: 0.1, r: 0.2 }));   // sleepy "zzz" sighs
popSfx(0.9, 0.13);                                   // "so peaceful"
chime(1.0, n('G6'), 0.06, 0.3);

/* time-lapse 2.4 - 4.8 */
whoosh(2.4);
[0, 1, 2, 3].forEach(k => { const t = 2.6 + k * 0.42; tone(t, 0.14, 300 + k * 40, { f1: 620 + k * 60, type: 'tri', vol: 0.09, decay: 8 }); popSfx(t + 0.05, 0.08); });   // chores hop-hop-hop
for (let t = 2.7, k = 0; t < 4.4; k++) { tick(t, 1300 + (k % 2) * 300, 0.035); t += Math.max(0.045, 0.16 - k * 0.006); }   // clock racing
chirp(3.55, 520, 0.08);                              // rolls over, still asleep
tone(4.38, 0.3, 400, { f1: 160, type: 'tri', vol: 0.08, decay: 5 });   // mascot flops into bed
chime(4.42, n('C6'), 0.07);                          // 16 hours

/* eyes 4.8 - 7.4 (snap at 5.65) */
[5.0, 5.3].forEach((t, i) => tick(t, i ? 900 : 1200, 0.09));          // tick... tock
tick(5.65, 2200, 0.12);                               // 3:00 flips
tone(5.65, 0.5, n('E6'), { type: 'bell', vol: 0.16, decay: 6 }); tone(5.65, 0.5, n('Bb6'), { type: 'bell', vol: 0.12, decay: 6 });   // eyes snap open
thud(5.65, 0.3);
noise(5.82, 0.5, { vol: 0.1, decay: 3, lp: 0.05, lp1: 0.6, hp: 0.3, a: 0.2 });         // zoom in
popSfx(5.67, 0.1);                                    // caption flips to "My cat at 3 AM:" with the clock
popSfx(6.4, 0.14);                                    // big 3:00 AM sticker
tone(6.5, 0.45, 240, { f1: 900, type: 'tri', vol: 0.1, a: 0.02, r: 0.05, vib: 0.03, vibHz: 14 });   // pupils dilate
meow(7.03, 560, 0.14, 0.34);                          // "mrrOW"

/* zoomies 7.4 - 10.0: passes start at 7.4, 8.0, 8.65, 9.25 */
[[7.4, -0.6, 0.6], [8.0, 0.6, -0.6], [8.65, -0.6, 0.6], [9.25, 0.7, -0.7]].forEach(([t, p0], i) => {
  noise(t, 0.6, { vol: i === 3 ? 0.2 : 0.13, decay: 3.5, lp: 0.1, lp1: 0.8, hp: 0.3, a: 0.12, pan: p0 });
  scrabble(t + 0.05, 0.55, i === 3 ? 0.07 : 0.045, p0);
});
chirp(7.55, 760, 0.1, -0.3); meow(8.72, 700, 0.1, 0.26, 0.3); meow(9.4, 520, 0.16, 0.4);
thud(8.33, 0.34); tone(8.36, 0.2, 260, { f1: 150, type: 'tuba', vol: 0.14, decay: 6 });   // paws on the sleeper
tone(8.42, 0.08, n('E6'), { type: 'reed', vol: 0.1 }); tone(8.52, 0.18, n('Bb6'), { type: 'reed', vol: 0.1, decay: 4 });   // "!?"
popSfx(7.52, 0.1); popSfx(8.8, 0.1);                  // NYOOM / ZOOM lettering

/* the cup 10.0 - 13.6: shoves at 10.6, 11.2, 12.4; falls from 12.54; crash 12.95 */
whoosh(10.0, 0.1);
tone(10.3, 0.25, 300, { f1: 520, type: 'tri', vol: 0.06, decay: 6 });                    // paw creeps out
[10.6, 11.2, 12.4].forEach((t, i) => { tink(t, 1800 + i * 150, 0.1); noise(t + 0.02, 0.16, { vol: 0.07, decay: 14, lp: 0.25, hp: 0.2 }); });   // tap + ceramic scrape
[11.5, 11.8, 12.1].forEach((t, i) => { popSfx(t, 0.07); blip(t + 0.02, [300, 280, 220][i], 0.14); blip(t + 0.1, [280, 260, 200][i], 0.1); });   // "Don't. You. DARE."
popSfx(11.45, 0.08);                                  // caption: "Maintains eye contact."
[11.55, 11.68, 11.94, 12.07].forEach(t => tink(t, 2300, 0.035));                          // idle claw taps on the cup
tone(12.54, 0.41, 1500, { f1: 380, type: 'sine', vol: 0.12, a: 0.01, r: 0.02, vib: 0.01 });   // falling whistle
// CRASH
noise(12.95, 0.5, { vol: 0.3, decay: 9, lp: 0.9, hp: 0.25 });
thud(12.95, 0.36);
for (let i = 0; i < 14; i++) { const t = 12.95 + i * i * 0.004 + (i % 3) * 0.012; tone(t, 0.3, 2100 + ((i * 577) % 2600), { type: 'bell', vol: 0.11 - i * 0.005, decay: 14, pan: ((i * 37) % 9) / 4.5 - 1 }); }
[13.22, 13.34, 13.5].forEach((t, i) => tink(t, 3000 - i * 300, 0.05 - i * 0.012));        // last shards settling
chirp(13.3, 820, 0.11);                               // smug "mrrp"

/* landing 13.6 - 16.2: leap 13.6-14.2, lands 14.2, biscuits from 14.7 */
whoosh(13.6, 0.1);
tone(13.62, 0.56, 420, { f1: 1250, type: 'tri', vol: 0.11, a: 0.02, r: 0.03, vib: 0.015, vibHz: 9 });   // leap whistle
meow(13.7, 760, 0.1, 0.3);
thud(14.2, 0.4); noise(14.2, 0.2, { vol: 0.14, decay: 14, lp: 0.15 });
tone(14.22, 0.32, 210, { f1: 105, type: 'tuba', vol: 0.24, a: 0.01, r: 0.08, vib: 0.02 });   // "OOF"
[0, 0.06, 0.12].forEach((d, i) => chime(14.3 + d, n(['G6', 'E6', 'C6'][i]), 0.07, (i - 1) * 0.5));   // seeing stars
purr(14.75, 1.4, 0.085);
for (let t = 14.78; t < 16.1; t += 0.349) tone(t, 0.07, 190, { f1: 140, vol: 0.09, decay: 20 });   // kneading paws
popSfx(14.9, 0.1); popSfx(15.1, 0.12);                // caption, "...really?"
tone(15.15, 0.4, 330, { f1: 200, type: 'reed', vol: 0.07, a: 0.04, r: 0.15 });           // sigh

/* chaos 16.2 - 18.4: one lap every 0.7 s */
whoosh(16.2, 0.1);
[16.2, 16.9, 17.6].forEach((t, i) => { noise(t, 0.6, { vol: 0.12, decay: 3.5, lp: 0.1, lp1: 0.8, hp: 0.3, a: 0.12, pan: i % 2 ? 0.6 : -0.6 }); scrabble(t + 0.1, 0.5, 0.045, i % 2 ? -0.5 : 0.5); });
meow(16.45, 700, 0.11, 0.26, -0.4); chirp(17.1, 800, 0.1, 0.4); meow(17.75, 620, 0.12, 0.3, 0.2);
for (let t = 16.4, k = 0; t < 18.1; k++) { tick(t, 1300 + (k % 2) * 300, 0.035); t += Math.max(0.045, 0.15 - k * 0.006); }   // clock racing to 5:47
tone(18.12, 0.12, n('E6'), { type: 'bell', vol: 0.1, decay: 10 });                       // 5:47

/* sunrise 18.4 - 21.5 */
['C5', 'E5', 'G5', 'C6'].forEach((s, i) => chime(18.45 + i * 0.09, n(s), 0.08, (i - 1.5) * 0.3));   // the sun comes up
popSfx(18.65, 0.1);                                   // 7:00 sticker
purr(18.7, 2.4, 0.06);
[0, 0.07, 0.14].forEach((d, i) => chime(19.0 + d, n(['E6', 'G6', 'C7'][i]), 0.09));     // halo
popSfx(19.3, 0.12);                                   // "who, me?"
tone(19.5, 0.3, 500, { f1: 380, type: 'sine', vol: 0.05, a: 0.05, r: 0.1 }); noise(19.5, 0.3, { vol: 0.03, decay: 6, lp: 0.2, hp: 0.5, a: 0.05 });   // coffee slurp
tone(19.95, 0.5, 300, { f1: 170, type: 'reed', vol: 0.06, a: 0.05, r: 0.2 });           // exhausted sigh
popSfx(20.1, 0.14);                                   // send-this sticker

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'));
