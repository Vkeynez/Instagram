// Soundtrack for the snooze explainer. Every time below matches the scene timeline in reel.html.
//
//   node reels/sleep-facts-explainer/audio.js              music + sound effects + voiceover -> out/audio.wav
//   node reels/sleep-facts-explainer/audio.js --sfx-only   sound effects + voiceover         -> out/audio-sfx.wav
//
// Scenes: hook 0 | cycles 3.1 | snooze 7.0 | alarm 11.0 | inertia 13.7 | light 16.9 | follow 22.7 | end 25.7
const path = require('path');
const DUR = 25.7;   // must equal DUR in reel.html (and DUR * 44100 must be a whole number for lib/synth)
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, kick, hat, pluck, chime, popSfx, whoosh } = S;
const MUSIC = !process.argv.includes('--sfx-only');

/* ---- voiceover: each clip starts 0.3 s into its scene ---- */
const durs = require('./voice')();
const VO = { hook: 0, cycles: 3.1, snooze: 7.0, alarm: 11.0, inertia: 13.7, light: 16.9, follow: 22.7 };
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
    const groggy = t0 >= 11.0 && t0 < 16.9;       // thinner and lower while things go wrong
    bar.pad.forEach((s, i) => tone(t0, len, n(s), { vol: 0.03, a: 0.25, r: 0.3, pan: (i - 1) * 0.4, vib: 0.003, vibHz: 4 }));
    for (let e = 0; e < 8; e++) {
      const t = t0 + e * B / 2; if (t > DUR - 0.2) break;
      tone(t, 0.8, n(bar.arp[e]) * (groggy ? 0.5 : 1), { type: 'bell', vol: groggy ? 0.034 : 0.046, decay: 5, pan: e % 2 ? 0.35 : -0.35 });
      if (!groggy && e % 2 === 0) hat(t + B / 2, 0.018);
      if (!groggy && e % 4 === 0) tone(t, 0.3, n(bar.pad[0]), { type: 'tri', vol: 0.07, decay: 7 });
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

/* ---- hook (0 - 3.1): alarm, caption 0.3, "?" 1.25, slap at 1.7 ("hitting"), alarm again 2.55 ---- */
ring(0.03, 1.68);
bonk(1.7);
popSfx(0.3, 0.1); popSfx(1.76, 0.12);
snore(2.0);
tone(1.25, 0.09, n('E6'), { type: 'reed', vol: 0.09 }); tone(1.36, 0.2, n('Bb6'), { type: 'reed', vol: 0.09, decay: 4 });   // "?"
ring(2.55, 3.06, 0.06);
tone(2.6, 0.35, 300, { f1: 180, type: 'tri', vol: 0.09, vib: 0.03, vibHz: 9 });                                          // groan

/* ---- cycles (3.1 - 7.0): wave draws 3.4 - 5.0, bracket 5.3 and "roughly 90 minutes" pill 5.45 ---- */
whoosh(3.1, 0.12);
popSfx(3.45, 0.1);
for (let i = 0; i < 16; i++) {                    // the surfer: one soft note per step, following the wave up and down
  const t = 3.4 + i * 0.1, ph = -Math.sin(i / 16 * 2.92 * 2 * Math.PI);
  tone(t, 0.09, 520 + ph * 180, { type: 'tri', vol: 0.045, decay: 14, pan: -0.6 + i * 0.06 });
}
tone(5.3, 0.3, 500, { f1: 760, type: 'tri', vol: 0.07, decay: 5 });                                                       // bracket slides out
popSfx(5.45, 0.14);
['A5', 'D6', 'F#6'].forEach((s, i) => chime(5.51 + i * 0.07, n(s), 0.08, (i - 1) * 0.3));

/* ---- snooze (7.0 - 11.0): alarm 7.25 - 7.95, slap 7.95, drift down 8.4 - 10.6 ---- */
whoosh(7.0, 0.1);
ring(7.25, 7.93, 0.06);
bonk(7.95);
popSfx(8.01, 0.12); popSfx(8.3, 0.1);
tone(8.4, 2.1, 620, { f1: 210, type: 'tri', vol: 0.06, vib: 0.012, vibHz: 5, a: 0.1, r: 0.4 });                            // slow slide back down
snore(9.6); snore(10.4);

/* ---- alarm (11.0 - 13.7): rings from 11.2, grabber 11.7, yank at 12.2 ("drags you out") ---- */
whoosh(11.0, 0.1);
ring(11.2, 12.18, 0.065);
tone(11.7, 0.3, 300, { f1: 900, type: 'square', vol: 0.035, a: 0.01, r: 0.02 });                                          // grabber line zips down
tone(12.2, 0.28, 220, { f1: 1100, type: 'tri', vol: 0.16, decay: 3 });                                                    // yank / boing
noise(12.2, 0.3, { vol: 0.2, decay: 9, lp: 0.3 }); kick(12.2, 0.5);
ring(12.4, 13.6, 0.035);
tone(12.8, 0.5, 520, { f1: 300, type: 'tri', vol: 0.06, vib: 0.04, vibHz: 8, a: 0.03, r: 0.2 });                           // dizzy wobble

/* ---- inertia (13.7 - 16.9): fog, stamp "SLEEP INERTIA" at 15.5 ---- */
noise(13.66, 0.3, { vol: 0.1, decay: 6, lp: 0.05, lp1: 0.6, hp: 0.3 });
popSfx(14.0, 0.1);
tone(13.9, 1.6, 160, { f1: 120, type: 'reed', vol: 0.045, vib: 0.03, vibHz: 3, a: 0.3, r: 0.4 });                          // woozy drone
noise(13.9, 2.9, { vol: 0.02, decay: 0.4, lp: 0.03 });                                                                    // foggy air
tone(15.5, 0.5, 110, { f1: 40, vol: 0.5, decay: 6, a: 0.001 }); noise(15.5, 0.3, { vol: 0.24, decay: 10, lp: 0.25 });      // stamp
tone(15.53, 0.5, n('D3'), { type: 'tuba', vol: 0.12, decay: 4 }); tone(15.53, 0.5, n('Ab3'), { type: 'tuba', vol: 0.09, decay: 4 });

/* ---- light (16.9 - 22.7): "?" 17.3, curtains open 18.9, body clock spins 20.65 - 21.8, settles 21.8 ---- */
whoosh(16.9, 0.1);
popSfx(17.2, 0.1);
tone(17.3, 0.09, n('E6'), { type: 'reed', vol: 0.08 }); tone(17.41, 0.2, n('Bb6'), { type: 'reed', vol: 0.08, decay: 4 });
noise(18.86, 0.35, { vol: 0.2, decay: 6, lp: 0.1, lp1: 1, hp: 0.3 });                                                     // curtains
['D5', 'F#5', 'A5', 'D6', 'F#6', 'A6'].forEach((s, i) => chime(18.93 + i * 0.06, n(s), 0.11, (i - 2.5) * 0.25));           // light pours in
popSfx(20.65, 0.13); popSfx(20.8, 0.1);
for (let t = 20.75, k = 0; t < 21.75; k++) { tone(t, 0.02, k % 2 ? 1500 : 1900, { type: 'square', vol: 0.045, a: 0.001, r: 0.004 }); t += 0.05 + k * 0.012; }   // ticking slows down
chime(21.8, n('D6'), 0.14); chime(21.87, n('A6'), 0.12, 0.3); popSfx(21.82, 0.12);                                        // set: ding

/* ---- follow (22.7 - 25.7): brain pops in 22.88, CTA 23.0, alarm starts again 25.4 (loops into the hook) ---- */
tone(22.88, 0.25, 320, { f1: 900, type: 'tri', vol: 0.09, decay: 4 });
popSfx(23.0, 0.13);
['D6', 'F#6', 'A6'].forEach((s, i) => chime(23.1 + i * 0.08, n(s), 0.07, (i - 1) * 0.3));
snore(23.8); snore(24.7);
ring(25.4, 25.7, 0.06);

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'), { duck: 0.45 });
