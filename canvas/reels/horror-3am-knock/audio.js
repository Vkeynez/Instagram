// Soundtrack for "The 3 AM knock" (horror story with voiceover). Every time below matches the scene timeline in reel.html.
//
//   node reels/horror-3am-knock/audio.js              drone music + sound effects + voiceover -> out/audio.wav
//   node reels/horror-3am-knock/audio.js --sfx-only   sound effects + voiceover, NO music     -> out/audio-sfx.wav
//
// Scenes: 0 bed/hook | 6.1 wardrobe | 10.8 opening it | 14.4 empty | 17.0 behind me | 21.4 twist | 26.0 bed again | 27.7 end
const path = require('path');
const DUR = 27.7;                                   // must equal DUR in reel.html
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, chime, popSfx } = S;
const MUSIC = !process.argv.includes('--sfx-only');
const durs = require('./voice')();                  // out/vo/*.wav from macOS `say` (cached; add --fresh-voice to regenerate)
console.log('voice clip lengths', durs);

let seed = 77; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

/* ---- voiceover (start times = scene start + ~0.3 s; scene lengths were set from these clip lengths) ---- */
const VO = [['v1', 0.75, 0.8], ['v2', 6.4, 0.8], ['v3', 11.1, 0.8], ['v4', 14.7, 0.8], ['v5', 17.3, 0.8], ['v6', 21.8, 0.8], ['v7', 24.7, 3.0]];
VO.forEach(([id, t, vol]) => S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), t, { vol }));

/* ---- music: eerie drone (only in the full mix) ---- */
if (MUSIC) {
  // low tritone drone with slow beating, the same at both ends so the loop is seamless
  tone(0, DUR, n('D2'), { vol: 0.075, a: 0.02, r: 0.3 }); tone(0, DUR, n('D2') * 1.007, { vol: 0.06, a: 0.02, r: 0.3, pan: 0.5 });
  tone(0, DUR, n('A1'), { type: 'tuba', vol: 0.035, a: 0.02, r: 0.3, pan: -0.4 });
  tone(6.1, 8.3, n('Ab2'), { vol: 0.06, a: 1.5, r: 1.0, vib: 0.004, vibHz: 0.7 });       // tritone creeps in at the wardrobe
  tone(17.0, 9.0, n('Ab2'), { vol: 0.075, a: 1.2, r: 0.6, vib: 0.005, vibHz: 0.9 });
  tone(17.0, 9.0, n('Eb3'), { vol: 0.04, a: 2.5, r: 0.6, pan: 0.5 });
  // wind
  noise(0, DUR, { vol: 0.05, decay: 0, lp: 0.02, a: 0.5 });
  // sparse detuned music-box notes (original figure, D minor with a flat fifth)
  const box = [[1.6, 'D5'], [2.5, 'F5'], [3.4, 'Ab5'], [4.6, 'E5'], [7.0, 'D5'], [8.0, 'Ab5'], [9.6, 'F5'], [11.4, 'D5'], [12.4, 'Eb5'],
    [17.6, 'D5'], [19.0, 'Ab5'], [20.2, 'F5'], [22.4, 'Eb5'], [23.4, 'D5'], [26.3, 'D5'], [27.0, 'F5']];
  box.forEach(([t, s], i) => { tone(t, 1.4, n(s) * (i % 2 ? 0.992 : 1.004), { type: 'bell', vol: 0.05, decay: 3.2, pan: i % 2 ? 0.45 : -0.45 }); });
  // rising strings into the twist
  ['D4', 'Eb4', 'Ab4'].forEach((s, i) => tone(19.9, 1.5, n(s), { type: 'reed', vol: 0.035, a: 1.3, r: 0.03, f1: n(s) * 1.06, vib: 0.01, vibHz: 7, pan: (i - 1) * 0.5 }));
}

/* ---- sound effects ---- */
function knock(t, v = 0.5, glassy = false) {
  tone(t, 0.14, glassy ? 300 : 170, { f1: glassy ? 210 : 85, vol: v, decay: 26, a: 0.001 });
  tone(t, 0.09, glassy ? 1250 : 420, { f1: glassy ? 1100 : 260, type: 'tri', vol: v * 0.35, decay: 40, a: 0.001 });
  noise(t, 0.06, { vol: v * 0.5, decay: 55, lp: glassy ? 0.7 : 0.3 });
}
function heart(t, v = 0.3) {
  tone(t, 0.14, 62, { f1: 40, vol: v, decay: 16, a: 0.004 });
  tone(t + 0.17, 0.12, 54, { f1: 38, vol: v * 0.7, decay: 18, a: 0.004 });
}
function heartRun(t0, t1, gap0, gap1, v0 = 0.26, v1 = 0.3) {
  for (let t = t0; t < t1;) { const u = (t - t0) / (t1 - t0); heart(t, v0 + (v1 - v0) * u); t += gap0 + (gap1 - gap0) * u; }
}
function creak(t0, len, f0, f1, v = 0.07) {
  for (let t = t0; t < t0 + len; t += 0.04) {
    const u = (t - t0) / len, f = (f0 + (f1 - f0) * u) * (0.9 + rnd() * 0.25);
    if (rnd() < 0.82) tone(t, 0.045, f, { type: 'square', vol: v * (0.6 + rnd() * 0.5), a: 0.003, r: 0.01, f1: f * (0.94 + rnd() * 0.14) });
  }
  noise(t0, len, { vol: v * 0.5, decay: 0.6, lp: 0.12, hp: 0.3 });
}
const gasp = (t, v = 0.1) => noise(t, 0.28, { vol: v, decay: 5, lp: 0.15, lp1: 0.6, hp: 0.4, a: 0.03 });
const click = (t, v = 0.2) => { tone(t, 0.02, 2400, { type: 'square', vol: v, a: 0.001, r: 0.005 }); noise(t, 0.02, { vol: v * 0.7, decay: 120, hp: 0.5 }); };
const eerie = (t, v = 0.08) => { tone(t, 1.0, n('Ab6'), { type: 'bell', vol: v, decay: 4 }); tone(t + 0.02, 1.0, n('D6'), { type: 'bell', vol: v, decay: 4, pan: 0.5 }); };
const buzz = (t, len = 0.08, v = 0.035) => tone(t, len, 100, { type: 'square', vol: v, a: 0.002, r: 0.01 });

// scene 1 (0 to 6.1): three knocks wake the hook, heartbeat, eyes at the window, two more knocks
[0.1, 0.35, 0.6].forEach(t => knock(t, 0.55));
gasp(0.14); [0.05, 0.18, 0.31].forEach(t => buzz(t));
heartRun(1.0, 5.4, 0.8, 0.7);
tone(2.5, 1.9, n('Ab5'), { vol: 0.022, a: 0.5, r: 0.5, vib: 0.01, vibHz: 5, pan: 0.6 });   // something at the window
[2.75, 3.0, 3.1].forEach(t => buzz(t, 0.06));
tone(3.3, 0.09, 880, { type: 'square', vol: 0.03, a: 0.002, r: 0.02 });                    // clock pulse
[5.5, 5.75].forEach(t => knock(t, 0.95));   // louder on purpose: these land in the ducked tail of the narration

// scene 2 (6.1 to 10.8): whoosh, cross on the front door, wardrobe knocks, door creaks open a crack, the eye
S.whoosh(6.1, 0.1);
heartRun(6.5, 10.6, 0.72, 0.6);
tone(7.25, 0.16, 150, { type: 'square', vol: 0.07, a: 0.004, r: 0.03 }); tone(7.25, 0.16, 159, { type: 'square', vol: 0.05, a: 0.004, r: 0.03 });
[8.6, 8.9, 9.2].forEach(t => { knock(t, 1.0); noise(t + 0.02, 0.2, { vol: 0.05, decay: 14, lp: 0.5, hp: 0.4 }); });   // knock + rattle
gasp(8.64, 0.08);
creak(9.85, 0.55, 240, 360, 0.06);
eerie(10.08, 0.07);

// scene 3 (10.8 to 14.4): tiptoe, rattle, reach, long creak, eyes in the dark
for (let i = 0; i < 4; i++) tone(10.95 + i * 0.3, 0.05, 240 + (i % 2) * 40, { type: 'tri', vol: 0.06, decay: 30 });
noise(11.3, 0.35, { vol: 0.05, decay: 5, lp: 0.5, hp: 0.4 });
heartRun(11.2, 14.3, 0.6, 0.38, 0.26, 0.34);
creak(12.7, 1.55, 170, 430, 0.075);
eerie(13.6, 0.1); gasp(13.65, 0.11);
tone(13.65, 0.09, n('E6'), { type: 'reed', vol: 0.07 }); tone(13.75, 0.2, n('Bb6'), { type: 'reed', vol: 0.07, decay: 4 });

// scene 4 (14.4 to 17.0): torch click, nothing there, sigh, "just buttons"
click(14.52, 0.22);
tone(14.54, 0.5, n('A5'), { type: 'bell', vol: 0.04, decay: 5 });
for (let t = 14.8; t < 16.6; t += 0.07) noise(t, 0.03, { vol: 0.012, decay: 60, hp: 0.6 });   // moth wings
heart(14.75, 0.22); heart(15.5, 0.16);
noise(15.6, 0.7, { vol: 0.07, decay: 3.5, lp: 0.3, lp1: 0.06, hp: 0.3, a: 0.08 });             // phew
popSfx(15.75, 0.12); chime(15.8, n('E6'), 0.06, 0.4); chime(15.9, n('A6'), 0.05, 0.5);

// scene 5 (17.0 to 21.4): torch dies, two knocks behind, the hand on the glass, two knocks on the mirror
[17.52, 17.66, 17.8, 17.94].forEach(t => click(t, 0.1));
tone(18.0, 0.35, 500, { f1: 120, type: 'tri', vol: 0.05, decay: 5 });
[18.45, 18.7].forEach(t => knock(t, 1.0));    // in the pause after "Then it knocked again." (still ducked)
gasp(18.5, 0.1);
heartRun(18.9, 21.3, 0.55, 0.36, 0.28, 0.36);
tone(20.25, 0.5, 900, { f1: 620, type: 'tri', vol: 0.035, vib: 0.03, vibHz: 9, a: 0.05, r: 0.2 });   // palm squeaks on glass
[21.02, 21.2].forEach(t => knock(t, 0.9, true));

// scene 6 (21.4 to 26.0): the sting, the wave, hands slam + glass cracks, lights out
tone(21.4, 1.2, 80, { f1: 30, vol: 0.6, decay: 3.5, a: 0.001 });
noise(21.4, 0.5, { vol: 0.3, decay: 8, lp: 0.3 });
['D5', 'Eb5', 'Ab5', 'A5', 'D6'].forEach((s, i) => tone(21.4, 1.5, n(s), { type: 'reed', vol: 0.085, decay: 2.2, a: 0.004, vib: 0.012, vibHz: 7, pan: (i - 2) * 0.35 }));
knock(21.5, 0.5, true);
heartRun(21.9, 25.5, 0.36, 0.3, 0.3, 0.36);
popSfx(22.3, 0.1); popSfx(22.9, 0.1);
tone(24.4, 0.3, 120, { f1: 50, vol: 0.5, decay: 9, a: 0.001 }); noise(24.4, 0.1, { vol: 0.3, decay: 30, lp: 0.5 });   // palms hit the glass
for (let i = 0; i < 14; i++) { const t = 24.45 + i * 0.018 + rnd() * 0.02; tone(t, 0.03, 2600 + rnd() * 2600, { type: 'bell', vol: 0.05, decay: 60, pan: rnd() * 2 - 1 }); noise(t, 0.02, { vol: 0.05, decay: 110, hp: 0.7 }); }
noise(24.6, 1.2, { vol: 0.03, decay: 1.2, lp: 0.5, hp: 0.6, a: 0.2 });                                             // breath under the whisper
[24.42, 24.55].forEach(t => buzz(t, 0.07));
tone(25.55, 0.45, 220, { f1: 45, type: 'square', vol: 0.07, a: 0.004, r: 0.1 });                                   // power dies
tone(25.55, 0.5, n('Ab6'), { type: 'bell', vol: 0.05, decay: 4 });

// scene 7 (26.0 to 27.7): back in bed, the clock ticks over to 3:00, ready to loop into the first knock
for (let t = 26.15; t < 27.1; t += 0.5) { click(t, 0.07); click(t + 0.25, 0.045); }
tone(27.15, 0.09, 880, { type: 'square', vol: 0.045, a: 0.002, r: 0.02 }); tone(27.27, 0.09, 880, { type: 'square', vol: 0.045, a: 0.002, r: 0.02 });
gasp(27.2, 0.08);
heart(26.4, 0.2); heart(27.2, 0.3);

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'), { duck: 0.3 });
