// Soundtrack for the "ghost can't scare" reel. Every time below is copied from the scene timeline in reel.html.
//
//   node reels/ghost-cant-scare/audio.js              music + sound effects -> out/audio.wav
//   node reels/ghost-cant-scare/audio.js --sfx-only   sound effects only    -> out/audio-sfx.wav
//
// Music: playful spooky pizzicato + theremin-like lead, 120 BPM, D minor (Dm Dm Bb A, one chord per second).
// No voiceover in this reel. All sound is synthesized here; nothing is sampled.
const path = require('path');
const DUR = 21;                                   // must equal DUR in reel.html
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, kick, hat, chime, blip, popSfx, whoosh } = S;
const MUSIC = !process.argv.includes('--sfx-only');

/* ================= music ================= */
const pizz = (t, f, v = 0.1, pan = 0) => tone(t, 0.26, f, { type: 'tri', vol: v, decay: 13, a: 0.002, pan });
const CH = [
  { root: 'D2', fifth: 'A2', ch: ['F4', 'A4', 'D5'] },
  { root: 'D2', fifth: 'A2', ch: ['F4', 'A4', 'D5'] },
  { root: 'Bb1', fifth: 'F2', ch: ['F4', 'Bb4', 'D5'] },
  { root: 'A1', fifth: 'E2', ch: ['E4', 'A4', 'C#5'] },
];
const LEAD = [[0, 1.0, 'D5'], [1.0, 0.5, 'F5'], [1.5, 0.5, 'E5'], [2.0, 0.75, 'D5'], [2.75, 0.25, 'Bb4'], [3.0, 0.5, 'C#5'], [3.5, 0.5, 'E5']];
// tiptoe groove from t0 to t1; `gaps` are [from, to] windows left silent (the hush before each BOO)
function sneak(t0, t1, gaps = [], lead = true) {
  if (!MUSIC) return;
  const ok = t => t < t1 - 0.05 && !gaps.some(([a, b]) => t >= a - 0.01 && t < b);
  for (let bar = 0; t0 + bar < t1; bar++) {
    const c = CH[bar % 4], t = t0 + bar;
    [[0, c.root], [0.5, c.fifth]].forEach(([d, s]) => { if (ok(t + d)) { pizz(t + d, n(s) * 2, 0.2); tone(t + d, 0.2, n(s), { type: 'tuba', vol: 0.12, decay: 9 }); } });
    [0.25, 0.75].forEach((d, k) => { if (ok(t + d)) { c.ch.forEach((s, i) => pizz(t + d, n(s), 0.06, (i - 1) * 0.5)); hat(t + d, 0.035); } });
    if (ok(t + 0.875)) pizz(t + 0.875, n(c.ch[2]) * 2, 0.04, 0.4);
  }
  if (lead) for (let p = 0; t0 + p * 4 < t1; p++) LEAD.forEach(([d, len, s]) => {
    const t = t0 + p * 4 + d; if (!ok(t) || !ok(t + len - 0.1)) return;
    tone(t, len * 0.96, n(s), { type: 'sine', vol: 0.075, vib: 0.014, vibHz: 6.2, a: 0.07, r: 0.1 });   // theremin
    tone(t, len * 0.96, n(s) * 2, { type: 'sine', vol: 0.012, vib: 0.014, vibHz: 6.2, a: 0.07, r: 0.1 });
  });
}
sneak(0, 9.0, [[3.45, 3.75], [6.25, 6.55]]);          // hook + attempts 1 and 2 (hushes before each boo)
if (MUSIC) {
  // attempt 3: tremolo tension while the ghost inhales, then a big hit on the BOOOO
  for (let t = 9.0; t < 9.95; t += 0.0625) pizz(t, n(['D4', 'F4', 'A4', 'D5'][Math.floor((t - 9.0) / 0.25) % 4]) * (1 + (t - 9) * 0.06), 0.05 + (t - 9) * 0.05);
  tone(9.0, 0.95, n('D2'), { type: 'tuba', vol: 0.14, a: 0.3, r: 0.02 });
  ['D2', 'A2', 'D3', 'F3', 'Ab3'].forEach((s, i) => tone(10.0, 0.9, n(s), { type: 'reed', vol: 0.11, decay: 2.5, pan: (i - 2) * 0.3 }));
  // aftermath: slow, sheepish pizzicato
  [[11.0, 'D3'], [11.5, 'A2'], [12.0, 'Bb2'], [12.5, 'A2']].forEach(([t, s]) => { pizz(t, n(s) * 2, 0.16); tone(t, 0.2, n(s), { type: 'tuba', vol: 0.1, decay: 9 }); });
  [[11.25, 'F4'], [12.25, 'E4']].forEach(([t, s]) => pizz(t, n(s), 0.07));
  // twist: one lonely theremin line over a drone, then silence before the sneeze
  tone(13.0, 1.5, n('D3'), { vol: 0.05, a: 0.3, r: 0.4 }); tone(13.0, 1.5, n('A3'), { vol: 0.035, a: 0.3, r: 0.4 });
  [[13.05, 0.45, 'A4'], [13.5, 0.45, 'F4'], [13.95, 0.5, 'D4']].forEach(([t, len, s]) => tone(t, len, n(s), { type: 'sine', vol: 0.08, vib: 0.016, vibHz: 5.5, a: 0.07, r: 0.12, f1: n(s) * 0.97 }));
  // sneeze sting + panic scramble down to the thud at 15.9
  ['D3', 'Ab3', 'D4', 'F4', 'B4'].forEach((s, i) => tone(14.8, 0.5, n(s), { type: 'reed', vol: 0.1, decay: 5, pan: (i - 2) * 0.3 }));
  for (let i = 0; i < 9; i++) pizz(15.35 + i * 0.06, S.midi(86 - i * 3), 0.1, (i % 2 ? 0.4 : -0.4));
  tone(15.9, 0.5, n('D2'), { type: 'tuba', vol: 0.22, decay: 5 });
  [[16.4, 'A2'], [16.7, 'D3']].forEach(([t, s]) => pizz(t, n(s) * 2, 0.14));
}
sneak(17.0, 21.0);                                     // end card: same groove as the hook, so the loop is seamless

/* ================= sound effects ================= */
// a "boo": hollow gliding voice + breathy whoosh. size 0 = tiny, 1 = medium, 2 = huge
function boo(t, size) {
  const P = [{ d: 0.34, f: 560, f1: 400, v: 0.16 }, { d: 0.62, f: 400, f1: 230, v: 0.26 }, { d: 0.98, f: 290, f1: 120, v: 0.4 }][size];
  tone(t, P.d, P.f, { type: 'tuba', f1: P.f1, vol: P.v, vib: 0.03, vibHz: 7 + size * 2, a: 0.02, r: 0.12 });
  tone(t, P.d, P.f * 1.5, { type: 'sine', f1: P.f1 * 1.5, vol: P.v * 0.35, vib: 0.03, vibHz: 7 + size * 2, a: 0.02, r: 0.12 });
  noise(t - 0.03, P.d, { vol: 0.07 + size * 0.06, decay: 3, lp: 0.06, lp1: 0.6, hp: 0.25 });
  if (size === 2) { kick(t, 0.6); tone(t, 0.8, 80, { f1: 34, vol: 0.5, decay: 4, a: 0.001 }); noise(t, 0.5, { vol: 0.25, decay: 7, lp: 0.3 }); }
  if (size === 1) kick(t, 0.4);
}
const ghostTalk = (t, i, v = 0.085) => tone(t, 0.1, 330 + ((i * 5) % 4) * 55, { type: 'sine', vol: v, f1: (330 + ((i * 5) % 4) * 55) * 1.2, vib: 0.04, vibHz: 14, decay: 8 });
const failSting = (t, a = 'E4', b = 'Bb3') => { tone(t, 0.12, n(a), { type: 'reed', vol: 0.11 }); tone(t + 0.14, 0.3, n(b), { type: 'reed', vol: 0.11, decay: 4, f1: n(b) * 0.94 }); };
const snore = t => { noise(t, 0.5, { vol: 0.06, decay: 3, lp: 0.05, a: 0.12 }); tone(t, 0.5, 70, { f1: 95, vol: 0.07, vib: 0.06, vibHz: 24, a: 0.12, r: 0.15 }); };

/* ---- hook (0 - 2.5) ---- */
popSfx(0.06); popSfx(0.3, 0.12);                                               // caption, speech bubble
for (let i = 0; i < 7; i++) ghostTalk(0.5 + i * 0.12, i);                      // "Watch this. I am SO scary."
[0, 0.07, 0.14].forEach((d, i) => chime(1.4 + d, n(['F6', 'A6', 'D7'][i]), 0.1));   // fist pump sparkle
tone(1.95, 0.1, 620, { f1: 760, vol: 0.07, vib: 0.05, vibHz: 16 }); tone(2.08, 0.1, 620, { f1: 760, vol: 0.07, vib: 0.05, vibHz: 16 }); tone(2.21, 0.14, 660, { f1: 820, vol: 0.07, vib: 0.05, vibHz: 16 });   // giggle

/* ---- attempt 1: headphones (2.5 - 5.5), boo at 3.7 ---- */
whoosh(2.5, 0.12); popSfx(2.6, 0.12); popSfx(2.85, 0.1);                        // iris in, caption, VOL sticker
tone(2.65, 0.7, 240, { f1: 420, vol: 0.06, vib: 0.03, vibHz: 6, a: 0.1, r: 0.2 });    // ghost drifts in through the wall
[2.9, 3.1, 3.3, 3.5].forEach((t, i) => tone(t, 0.05, 900 + i * 60, { type: 'tri', vol: 0.05, decay: 30 }));   // tiptoe
for (let t = 2.75; t < 5.4; t += 0.5) noise(t, 0.04, { vol: 0.035, decay: 60, hp: 0.6 });   // tinny headphone beat leaking
boo(3.7, 0);
failSting(4.5);                                                                 // "?"
tone(4.9, 0.12, 700, { f1: 420, type: 'tri', vol: 0.07, decay: 10 });           // sweat drop

/* ---- attempt 2: phone (5.5 - 9.0), BOO at 6.5 ---- */
whoosh(5.5); popSfx(5.6, 0.12);
tone(5.75, 0.45, 1100, { f1: 330, type: 'tri', vol: 0.1, vib: 0.015, a: 0.02, r: 0.08 });   // drops in upside down (slide whistle)
tone(6.2, 0.1, 300, { f1: 520, type: 'tri', vol: 0.1, decay: 8 });                          // bungee boing
[5.8, 6.6, 7.4, 8.2].forEach(t => popSfx(t, 0.07));                            // reactions floating off the phone
boo(6.5, 1);
popSfx(7.4, 0.14); [0, 0.09, 0.18].forEach((d, i) => blip(7.45 + d, 760 - i * 60, 0.09));   // "lol"
failSting(7.25, 'F4', 'B3');
for (let t = 7.8; t < 8.95; t += 0.12) noise(t, 0.08, { vol: 0.05, decay: 30, lp: 0.3, hp: 0.4, pan: (Math.round(t * 100) % 2 ? 0.5 : -0.5) });   // frantic arm waving
popSfx(8.0, 0.14); ghostTalk(8.05, 1, 0.1); ghostTalk(8.2, 3, 0.1);            // "HELLO??"

/* ---- attempt 3: asleep (9.0 - 13.0), inhale 9.2, BOOOO at 10.0, deflate 11.0, mumble 11.5 ---- */
whoosh(9.0); popSfx(9.1, 0.12);
snore(9.05);
noise(9.2, 0.78, { vol: 0.14, decay: 0.5, lp: 0.03, lp1: 0.7, hp: 0.3, a: 0.3 });           // huge inhale
tone(9.2, 0.78, 200, { f1: 720, vol: 0.07, a: 0.2, r: 0.03 });
boo(10.0, 2);
tone(10.0, 0.9, 435, { type: 'sine', f1: 180, vol: 0.12, vib: 0.05, vibHz: 11, a: 0.02, r: 0.15 });
for (let t = 10.05; t < 11.0; t += 0.07) noise(t, 0.03, { vol: 0.05 * (1 - (t - 10) / 1.1), decay: 90, hp: 0.5, pan: Math.sin(t * 40) });   // picture frame rattling
tone(11.0, 0.6, 620, { f1: 170, type: 'tri', vol: 0.12, vib: 0.02, vibHz: 7, a: 0.02, r: 0.1 });   // deflating
noise(11.0, 0.6, { vol: 0.05, decay: 3, lp: 0.3, lp1: 0.05 });
[11.15, 11.4].forEach(t => noise(t, 0.14, { vol: 0.05, decay: 14, lp: 0.2, hp: 0.3 }));     // panting
popSfx(11.5, 0.12); [0, 0.13, 0.26].forEach((d, i) => blip(11.56 + d, 300 - i * 20, 0.07)); // "...5 more minutes"
snore(11.95);
[12.0, 12.15, 12.3].forEach(t => tone(t, 0.05, 500, { vol: 0.07, decay: 30 }));             // ". . ."
tone(12.45, 0.22, n('Bb3'), { type: 'tuba', vol: 0.12 }); tone(12.68, 0.3, n('A3'), { type: 'tuba', vol: 0.12, f1: n('A3') * 0.92, decay: 3 });   // wah-wah

/* ---- twist (13.0 - 17.0): I quit 13.3, ah 13.9, ahh 14.3, ACHOO 14.8, faint 15.35, lands 15.9, soul 16.1 ---- */
popSfx(13.1, 0.1); popSfx(13.2, 0.1); ghostTalk(13.3, 0, 0.09); ghostTalk(13.55, 2, 0.09);   // "I quit."
tone(13.9, 0.3, 300, { f1: 380, type: 'reed', vol: 0.1, a: 0.04, r: 0.08 });                // "ah..."
noise(13.9, 0.3, { vol: 0.04, decay: 2, lp: 0.2, a: 0.1 });
tone(14.3, 0.46, 340, { f1: 560, type: 'reed', vol: 0.13, vib: 0.02, vibHz: 12, a: 0.04, r: 0.03 });   // "AHH..."
noise(14.3, 0.46, { vol: 0.07, decay: 1, lp: 0.1, lp1: 0.6, a: 0.2 });
noise(14.8, 0.45, { vol: 0.5, decay: 9, lp: 0.9, hp: 0.25 });                               // ACHOO!
tone(14.8, 0.3, 900, { f1: 260, type: 'reed', vol: 0.22, decay: 7, a: 0.002 });
kick(14.8, 0.6); tone(14.8, 0.5, 90, { f1: 40, vol: 0.4, decay: 6, a: 0.001 });
popSfx(14.97, 0.12); popSfx(15.02, 0.1);                                                    // PLOT TWIST badge + new caption
tone(14.88, 0.45, 700, { f1: 1900, type: 'sine', vol: 0.13, vib: 0.05, vibHz: 18, a: 0.02, r: 0.05 });   // ghost shriek
tone(15.35, 0.55, 1300, { f1: 260, type: 'tri', vol: 0.11, vib: 0.02, vibHz: 8, a: 0.02, r: 0.03 });     // fainting slide whistle
tone(15.9, 0.16, 170, { f1: 70, vol: 0.4, decay: 14, a: 0.001 }); noise(15.9, 0.1, { vol: 0.2, decay: 30, lp: 0.4 });   // flop
[16.0, 16.3, 16.6].forEach((t, i) => tone(t, 0.12, 1500 + i * 90, { f1: 1900 + i * 90, vol: 0.035, decay: 12, pan: i - 1 }));   // dizzy stars
['A5', 'D6', 'F6', 'A6'].forEach((s, i) => chime(16.1 + i * 0.1, n(s), 0.08, (i - 1.5) * 0.3));          // little soul floats out
popSfx(16.5, 0.1); tone(16.55, 0.3, 640, { f1: 560, vol: 0.07, vib: 0.05, vibHz: 9, a: 0.03, r: 0.1 });  // tiny "boo...?"
snore(16.25);

/* ---- end card (17.0 - 21.0) ---- */
whoosh(17.0, 0.12);
popSfx(17.1, 0.16); popSfx(17.3, 0.16); popSfx(17.45, 0.12);                   // title lines + emoji
tone(17.1, 0.12, 110, { f1: 60, vol: 0.25, decay: 16 }); tone(17.3, 0.12, 120, { f1: 60, vol: 0.25, decay: 16 });
popSfx(17.7, 0.1);
for (let i = 0; i < 4; i++) ghostTalk(17.9 + i * 0.16, i);                     // "Okay... tomorrow. SO scary."
[0, 0.07, 0.14].forEach((d, i) => chime(18.6 + d, n(['F6', 'A6', 'D7'][i]), 0.1));
popSfx(18.9, 0.14);                                                            // share sticker

const OUT = path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav');
S.write(OUT);
// Leave extra headroom: the AAC encode overshot to 0.0 dB when the WAV peaked at -1 dB, so trim the file by 1.6 dB.
const fs = require('fs');
const wav = fs.readFileSync(OUT);
for (let i = 44; i + 1 < wav.length; i += 2) wav.writeInt16LE(Math.round(wav.readInt16LE(i) * 0.83), i);
fs.writeFileSync(OUT, wav);

