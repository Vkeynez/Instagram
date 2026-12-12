// Soundtrack for "The 3 AM knock" (horror story with voiceover). Every time below matches the scene timeline in reel.html.
//
//   node reels/horror-3am-knock/audio.js              drone music + sound effects + voiceover -> out/audio.wav
//   node reels/horror-3am-knock/audio.js --sfx-only   sound effects + voiceover, NO music     -> out/audio-sfx.wav
//
// Scenes: 0 bed/hook | 7.1 wardrobe | 12.4 opening it | 16.0 empty | 19.3 behind me | 25.4 twist | 30.4 bed again | 32.1 end
const path = require('path');
const DUR = 32.1;                                   // must equal DUR in reel.html
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, chime, popSfx } = S;
const MUSIC = !process.argv.includes('--sfx-only');
const durs = require('./voice')();                  // out/vo/*.wav neural voices, trimmed, cached in vo-cache/ (add --fresh-voice to regenerate)
console.log('voice clip lengths', durs);

let seed = 77; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

/* ---- voiceover (clips are trimmed to 0.05 s lead-in, so start = scene start + 0.25 s puts the speech 0.3 s into the scene; v1 sits after the opening knocks) ---- */
const VO = [['v1', 0.7, 1.3], ['v2', 7.35, 1.3], ['v3', 12.65, 1.3], ['v4', 16.25, 1.3], ['v5', 19.55, 1.3], ['v6', 25.65, 1.3], ['v7', 28.65, 1.3]];
VO.forEach(([id, t, vol]) => S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), t, { vol }));

/* ---- music: eerie drone (only in the full mix) ---- */
if (MUSIC) {
  // low tritone drone with slow beating, the same at both ends so the loop is seamless
  tone(0, DUR, n('D2'), { vol: 0.075, a: 0.02, r: 0.3 }); tone(0, DUR, n('D2') * 1.007, { vol: 0.06, a: 0.02, r: 0.3, pan: 0.5 });
  tone(0, DUR, n('A1'), { type: 'tuba', vol: 0.035, a: 0.02, r: 0.3, pan: -0.4 });
  tone(7.1, 10.0, n('Ab2'), { vol: 0.06, a: 1.5, r: 1.0, vib: 0.004, vibHz: 0.7 });       // tritone creeps in at the wardrobe
  tone(19.3, 10.5, n('Ab2'), { vol: 0.075, a: 1.2, r: 0.6, vib: 0.005, vibHz: 0.9 });
  tone(19.3, 10.5, n('Eb3'), { vol: 0.04, a: 2.5, r: 0.6, pan: 0.5 });
  // wind
  noise(0, DUR, { vol: 0.05, decay: 0, lp: 0.02, a: 0.5 });
  // sparse detuned music-box notes (original figure, D minor with a flat fifth)
  const box = [[1.6, 'D5'], [2.5, 'F5'], [3.4, 'Ab5'], [4.6, 'E5'], [6.0, 'D5'], [8.0, 'D5'], [9.0, 'Ab5'], [10.6, 'F5'], [13.0, 'D5'], [14.0, 'Eb5'],
    [19.9, 'D5'], [21.3, 'Ab5'], [22.5, 'F5'], [24.7, 'Eb5'], [26.0, 'D5'], [30.7, 'D5'], [31.4, 'F5']];
  box.forEach(([t, s], i) => { tone(t, 1.4, n(s) * (i % 2 ? 0.992 : 1.004), { type: 'bell', vol: 0.05, decay: 3.2, pan: i % 2 ? 0.45 : -0.45 }); });
  // rising strings into the twist
  ['D4', 'Eb4', 'Ab4'].forEach((s, i) => tone(23.9, 1.5, n(s), { type: 'reed', vol: 0.035, a: 1.3, r: 0.03, f1: n(s) * 1.06, vib: 0.01, vibHz: 7, pan: (i - 1) * 0.5 }));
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

// scene 1 (0 to 7.1): three knocks wake the hook, heartbeat, eyes at the window, two more knocks after the narration
[0.1, 0.35, 0.6].forEach(t => knock(t, 0.55));
gasp(0.14); [0.05, 0.18, 0.31].forEach(t => buzz(t));
heartRun(1.0, 6.3, 0.8, 0.7);
tone(3.1, 2.4, n('Ab5'), { vol: 0.022, a: 0.5, r: 0.5, vib: 0.01, vibHz: 5, pan: 0.6 });   // something at the window ("But every night")
[3.35, 3.6, 3.7].forEach(t => buzz(t, 0.06));
tone(3.95, 0.09, 880, { type: 'square', vol: 0.03, a: 0.002, r: 0.02 });                    // clock pulse ("at 3 AM")
[6.45, 6.7].forEach(t => knock(t, 0.95));   // after the narration has ended (v1 ends at 6.32)

// scene 2 (7.1 to 12.4): whoosh, cross on the front door, wardrobe knocks in the pause, door creaks open a crack, the eye
const B2 = 7.1;
S.whoosh(B2, 0.1);
heartRun(B2 + 0.4, B2 + 5.1, 0.72, 0.6);
tone(B2 + 1.15, 0.16, 150, { type: 'square', vol: 0.07, a: 0.004, r: 0.03 }); tone(B2 + 1.15, 0.16, 159, { type: 'square', vol: 0.05, a: 0.004, r: 0.03 });
[1.95, 2.25, 2.55].forEach(t => { knock(B2 + t, 1.0); noise(B2 + t + 0.02, 0.2, { vol: 0.05, decay: 14, lp: 0.5, hp: 0.4 }); });   // knock + rattle
gasp(B2 + 1.99, 0.08);
creak(B2 + 4.05, 0.55, 240, 360, 0.06);
eerie(B2 + 4.28, 0.07);

// scene 3 (12.4 to 16.0): tiptoe, rattle, reach, long creak, eyes in the dark
const B3 = 12.4;
for (let i = 0; i < 4; i++) tone(B3 + 0.15 + i * 0.3, 0.05, 240 + (i % 2) * 40, { type: 'tri', vol: 0.06, decay: 30 });
noise(B3 + 0.5, 0.35, { vol: 0.05, decay: 5, lp: 0.5, hp: 0.4 });
heartRun(B3 + 0.4, B3 + 3.5, 0.6, 0.38, 0.26, 0.34);
creak(B3 + 1.9, 1.55, 170, 430, 0.075);
eerie(B3 + 2.8, 0.1); gasp(B3 + 2.85, 0.11);
tone(B3 + 2.85, 0.09, n('E6'), { type: 'reed', vol: 0.07 }); tone(B3 + 2.95, 0.2, n('Bb6'), { type: 'reed', vol: 0.07, decay: 4 });

// scene 4 (16.0 to 19.3): torch click, nothing there, "Just coats." then the sigh
const B4 = 16.0;
click(B4 + 0.12, 0.22);
tone(B4 + 0.14, 0.5, n('A5'), { type: 'bell', vol: 0.04, decay: 5 });
for (let t = B4 + 0.4; t < B4 + 3.0; t += 0.07) noise(t, 0.03, { vol: 0.012, decay: 60, hp: 0.6 });   // moth wings
heart(B4 + 0.35, 0.22); heart(B4 + 1.5, 0.16);
noise(B4 + 1.85, 0.7, { vol: 0.07, decay: 3.5, lp: 0.3, lp1: 0.06, hp: 0.3, a: 0.08 });             // phew (relief starts at 1.8)
popSfx(B4 + 2.0, 0.12); chime(B4 + 2.05, n('E6'), 0.06, 0.4); chime(B4 + 2.15, n('A6'), 0.05, 0.5);

// scene 5 (19.3 to 25.4): torch dies, two knocks behind (in the pause after "again"), the hand on the glass, two knocks on the mirror
const B5 = 19.3;
[0.52, 0.66, 0.8, 0.94].forEach(t => click(B5 + t, 0.1));
tone(B5 + 1.0, 0.35, 500, { f1: 120, type: 'tri', vol: 0.05, decay: 5 });
[1.65, 1.9].forEach(t => knock(B5 + t, 1.0));
gasp(B5 + 1.7, 0.1);
heartRun(B5 + 2.0, B5 + 5.9, 0.55, 0.36, 0.28, 0.36);
tone(B5 + 4.75, 0.5, 900, { f1: 620, type: 'tri', vol: 0.035, vib: 0.03, vibHz: 9, a: 0.05, r: 0.2 });   // palm squeaks on glass
[5.5, 5.68].forEach(t => knock(B5 + t, 0.9, true));

// scene 6 (25.4 to 30.4): the sting, the wave, hands slam + glass cracks, "Let me out.", lights out
const B6 = 25.4;
tone(B6, 1.2, 80, { f1: 30, vol: 0.6, decay: 3.5, a: 0.001 });
noise(B6, 0.5, { vol: 0.3, decay: 8, lp: 0.3 });
['D5', 'Eb5', 'Ab5', 'A5', 'D6'].forEach((s, i) => tone(B6, 1.5, n(s), { type: 'reed', vol: 0.085, decay: 2.2, a: 0.004, vib: 0.012, vibHz: 7, pan: (i - 2) * 0.35 }));
knock(B6 + 0.1, 0.5, true);
heartRun(B6 + 0.5, B6 + 4.4, 0.36, 0.3, 0.3, 0.36);
popSfx(B6 + 0.9, 0.1); popSfx(B6 + 1.5, 0.1);
tone(B6 + 3.0, 0.3, 120, { f1: 50, vol: 0.5, decay: 9, a: 0.001 }); noise(B6 + 3.0, 0.1, { vol: 0.3, decay: 30, lp: 0.5 });   // palms hit the glass
for (let i = 0; i < 14; i++) { const t = B6 + 3.05 + i * 0.018 + rnd() * 0.02; tone(t, 0.03, 2600 + rnd() * 2600, { type: 'bell', vol: 0.05, decay: 60, pan: rnd() * 2 - 1 }); noise(t, 0.02, { vol: 0.05, decay: 110, hp: 0.7 }); }
noise(B6 + 3.2, 1.2, { vol: 0.03, decay: 1.2, lp: 0.5, hp: 0.6, a: 0.2 });                                         // breath under the whisper
[3.02, 3.15].forEach(t => buzz(B6 + t, 0.07));
tone(B6 + 4.45, 0.45, 220, { f1: 45, type: 'square', vol: 0.07, a: 0.004, r: 0.1 });                               // power dies
tone(B6 + 4.45, 0.5, n('Ab6'), { type: 'bell', vol: 0.05, decay: 4 });

// scene 7 (30.4 to 32.1): back in bed, the clock ticks over to 3:00, ready to loop into the first knock
const B7 = 30.4;
for (let t = B7 + 0.15; t < B7 + 1.1; t += 0.5) { click(t, 0.07); click(t + 0.25, 0.045); }
tone(B7 + 1.15, 0.09, 880, { type: 'square', vol: 0.045, a: 0.002, r: 0.02 }); tone(B7 + 1.27, 0.09, 880, { type: 'square', vol: 0.045, a: 0.002, r: 0.02 });
gasp(B7 + 1.2, 0.08);
heart(B7 + 0.4, 0.2); heart(B7 + 1.2, 0.3);

S.write(path.join(__dirname, 'out', MUSIC ? 'audio.wav' : 'audio-sfx.wav'), { duck: 0.22, peak: 0.7 });
