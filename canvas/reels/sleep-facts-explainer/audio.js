// Soundtrack for the snooze explainer. Every time below matches the scene timeline in reel.html.
//
//   node reels/sleep-facts-explainer/audio.js              music + sound effects + voiceover -> out/audio.wav
//   node reels/sleep-facts-explainer/audio.js --sfx-only   sound effects + voiceover         -> out/audio-sfx.wav
//
// Scenes: hook 0 | cycles 3.1 | snooze 6.9 | alarm 10.8 | inertia 13.2 | light 16.2 | follow 20.5 | end 23.5
const path = require('path');
const DUR = 23.5;   // must equal DUR in reel.html (and DUR * 44100 must be a whole number for lib/synth)
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, kick, hat, pluck, chime, popSfx, whoosh } = S;
const MUSIC = !process.argv.includes('--sfx-only');

/* ---- voiceover: each clip starts 0.3 s into its scene ---- */
const durs = require('./voice')();
const VO = { hook: 0, cycles: 3.1, snooze: 6.9, alarm: 10.8, inertia: 13.2, light: 16.2, follow: 20.5 };
for (const id in VO) S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), VO[id] + 0.3, { vol: 0.9 });
console.log('voice clips', durs);

/* ---- music: calm, curious. 100 bpm (beat 0.6 s), D major, soft bell arpeggio over a pad ---- */
if (MUSIC) {
  const B = 0.6, bars = [
    { pad: ['D3', 'A3', 'F#4'], arp: ['D4', 'A4', 'F#5', 'A4', 'E5', 'A4', 'F#5', 'A4'] },
    { pad: ['B2', 'F#3', 'D4'], arp: ['B3', 'F#4', 'D5', 'F#4', 'E5', 'F#4', 'D5', 'F#4'] },
    { pad: ['G2', 'D3', 'B3'], arp: ['G3', 'D4', 'B4', 'D4', 'A4', 'D4', 'B4', 'D5'] },
    { pad: ['A2', 'E3', 'C#4'], arp: ['A3', 'E4', 'C#5', 'E4', 'B4', 'E4', 'C#5', 'E5'] },
  ];
  for (let bi = 0; bi * 4 * B < DUR; bi++) {
    const bar = bars[bi % 4], t0 = bi * 4 * B, len = Math.min(4 * B, DUR - t0);
    const groggy = t0 >= 10.8 && t0 < 16.2;       // thinner and lower while things go wrong
    bar.pad.forEach((s, i) => tone(t0, len, n(s), { vol: 0.045, a: 0.25, r: 0.3, pan: (i - 1) * 0.4, vib: 0.003, vibHz: 4 }));
    for (let e = 0; e < 8; e++) {
      const t = t0 + e * B / 2; if (t > DUR - 0.2) break;
      tone(t, 0.8, n(bar.arp[e]) * (groggy ? 0.5 : 1), { type: 'bell', vol: groggy ? 0.05 : 0.07, decay: 5, pan: e % 2 ? 0.35 : -0.35 });
      if (!groggy && e % 2 === 0) hat(t + B / 2, 0.018);
      if (!groggy && e % 4 === 0) tone(t, 0.3, n(bar.pad[0]), { type: 'tri', vol: 0.11, decay: 7 });
    }
  }
}

/* ---- shared effects ---- */
function ring(t0, t1, v = 0.07) {                 // alarm beeps
  for (let t = t0; t < t1 - 0.02; t += 0.11) { tone(t, 0.055, 2100, { type: 'square', vol: v, a: 0.002, r: 0.006 }); tone(t, 0.055, 2640, { type: 'square', vol: v * 0.55, a: 0.002, r: 0.006 }); }
}
function bonk(t, v = 0.32) {
  tone(t, 0.12, 320, { f1: 110, vol: v, decay: 16, a: 0.001 }); noise(t, 0.07, { vol: v * 0.7, decay: 40, lp: 0.5 });
  tone(t + 0.01, 0.16, 560, { f1: 960, type: 'tri', vol: 0.07, decay: 10 });
}
const snore = t => tone(t, 0.45, 110, { f1: 80, type: 'reed', vol: 0.035, vib: 0.05, vibHz: 22, a: 0.12, r: 0.15 });

/* ---- hook (0 - 3.1): alarm, slap at 0.8, caption 0.3, "?" 1.25, alarm again 2.2 ---- */
ring(0.03, 0.78);
bonk(0.8);
popSfx(0.3, 0.1); popSfx(0.86, 0.12);
snore(1.15);
tone(1.25, 0.09, n('E6'), { type: 'reed', vol: 0.09 }); tone(1.36, 0.2, n('Bb6'), { type: 'reed', vol: 0.09, decay: 4 });   // "?"
ring(2.2, 3.06, 0.06);
tone(2.25, 0.35, 300, { f1: 180, type: 'tri', vol: 0.09, vib: 0.03, vibHz: 9 });                                          // groan

/* ---- cycles (3.1 - 6.9): wave draws 3.35 - 5.4, bracket + "roughly 90 minutes" at 5.2 ---- */
whoosh(3.1, 0.12);
popSfx(3.45, 0.1);
for (let i = 0; i < 20; i++) {                    // the surfer: one soft note per step, following the wave up and down
  const t = 3.4 + i * 0.1, ph = -Math.sin(i / 20 * 2.92 * 2 * Math.PI);
  tone(t, 0.09, 520 + ph * 180, { type: 'tri', vol: 0.045, decay: 14, pan: -0.6 + i * 0.06 });
}
tone(5.1, 0.3, 500, { f1: 760, type: 'tri', vol: 0.07, decay: 5 });                                                       // bracket slides out
popSfx(5.2, 0.14);
['A5', 'D6', 'F#6'].forEach((s, i) => chime(5.26 + i * 0.07, n(s), 0.08, (i - 1) * 0.3));

/* ---- snooze (6.9 - 10.8): alarm 7.15 - 7.75, slap 7.75, drift down 8.25 - 10.3 ---- */
whoosh(6.9, 0.1);
ring(7.15, 7.73, 0.06);
bonk(7.75);
popSfx(7.81, 0.12); popSfx(8.2, 0.1);
tone(8.3, 1.9, 620, { f1: 210, type: 'tri', vol: 0.06, vib: 0.012, vibHz: 5, a: 0.1, r: 0.4 });                            // slow slide back down
snore(9.3); snore(10.1);

/* ---- alarm (10.8 - 13.2): rings from 11.0, grabber 11.35, yank at 11.8 ---- */
whoosh(10.8, 0.1);
ring(11.0, 11.78, 0.065);
tone(11.35, 0.3, 300, { f1: 900, type: 'square', vol: 0.035, a: 0.01, r: 0.02 });                                         // grabber line zips down
tone(11.8, 0.28, 220, { f1: 1100, type: 'tri', vol: 0.16, decay: 3 });                                                    // yank / boing
noise(11.8, 0.3, { vol: 0.2, decay: 9, lp: 0.3 }); kick(11.8, 0.5);
ring(12.0, 13.1, 0.035);
tone(12.4, 0.5, 520, { f1: 300, type: 'tri', vol: 0.06, vib: 0.04, vibHz: 8, a: 0.03, r: 0.2 });                           // dizzy wobble

/* ---- inertia (13.2 - 16.2): fog, stamp "SLEEP INERTIA" at 14.75 ---- */
noise(13.16, 0.3, { vol: 0.1, decay: 6, lp: 0.05, lp1: 0.6, hp: 0.3 });
popSfx(13.5, 0.1);
tone(13.4, 1.3, 160, { f1: 120, type: 'reed', vol: 0.045, vib: 0.03, vibHz: 3, a: 0.3, r: 0.4 });                          // woozy drone
noise(13.4, 2.6, { vol: 0.02, decay: 0.4, lp: 0.03 });                                                                    // foggy air
tone(14.75, 0.5, 110, { f1: 40, vol: 0.5, decay: 6, a: 0.001 }); noise(14.75, 0.3, { vol: 0.24, decay: 10, lp: 0.25 });    // stamp
tone(14.78, 0.5, n('D3'), { type: 'tuba', vol: 0.12, decay: 4 }); tone(14.78, 0.5, n('Ab3'), { type: 'tuba', vol: 0.09, decay: 4 });

/* ---- light (16.2 - 20.5): "?" 16.6, curtains 17.45, body clock spins 18.5 - 19.65, settles 19.65 ---- */
whoosh(16.2, 0.1);
popSfx(16.5, 0.1);
tone(16.6, 0.09, n('E6'), { type: 'reed', vol: 0.08 }); tone(16.71, 0.2, n('Bb6'), { type: 'reed', vol: 0.08, decay: 4 });
noise(17.41, 0.35, { vol: 0.2, decay: 6, lp: 0.1, lp1: 1, hp: 0.3 });                                                     // curtains
['D5', 'F#5', 'A5', 'D6', 'F#6', 'A6'].forEach((s, i) => chime(17.48 + i * 0.06, n(s), 0.11, (i - 2.5) * 0.25));           // light pours in
popSfx(18.5, 0.13); popSfx(18.65, 0.1);
for (let t = 18.6, k = 0; t < 19.6; k++) { tone(t, 0.02, k % 2 ? 1500 : 1900, { type: 'square', vol: 0.045, a: 0.001, r: 0.004 }); t += 0.05 + k * 0.012; }   // ticking slows down
chime(19.65, n('D6'), 0.14); chime(19.72, n('A6'), 0.12, 0.3); popSfx(19.67, 0.12);                                       // set: ding

/* ---- follow (20.5 - 23.5): brain pops in 20.7, CTA 20.8, alarm starts again 23.2 (loops into the hook) ---- */
tone(20.68, 0.25, 320, { f1: 900, type: 'tri', vol: 0.09, decay: 4 });
popSfx(20.8, 0.13);
['D6', 'F#6', 'A6'].forEach((s, i) => chime(20.9 + i * 0.08, n(s), 0.07, (i - 1) * 0.3));
snore(21.6); snore(22.5);
ring(23.2, 23.5, 0.06);

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'), { duck: 0.45 });
