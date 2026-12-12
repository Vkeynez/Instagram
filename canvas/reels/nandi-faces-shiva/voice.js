// Voiceover clips for "Why does Nandi always face Shiva?" (neural voice Andrew via edge-tts, rate -5%; clips cached in
// vo-cache/, see lib/voice.js).
//   node reels/nandi-faces-shiva/voice.js   -> out/vo/*.wav + out/vo/durs.json
// Narration is fact-checked (see the reel notes): keep the wording. Sanskrit names are spelled as written here because
// Andrew reads "Nandi", "Shiva", "Shivling", "vahana" and "Kailash" acceptably; change the spoken text only, never the captions.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-US-AndrewNeural', R = '-5%';
const LINES = [
  { id: 'hook',    text: 'Ever noticed that Nandi almost always sits facing Shiva?', voice: V, rate: R },
  { id: 'temple',  text: 'In most Shiva temples, the bull Nandi rests outside the sanctum, gazing toward the Shivling.', voice: V, rate: R },
  { id: 'who',     text: "Nandi is Shiva's vahana, his mount, and is revered as the guardian of his home on Mount Kailash.", voice: V, rate: R },
  { id: 'gaze',    text: 'His steady gaze is said to show the ideal devotee: calm, patient, and always focused on the divine.', voice: V, rate: R },
  { id: 'whisper', text: "Many devotees also whisper their wishes into Nandi's ear, trusting he will carry them to Shiva.", voice: V, rate: R },
  { id: 'cta',     text: 'Did you know this? Follow for more temple traditions.', voice: V, rate: R },
];
// Neural clips carry ~0.2 s of lead-in and ~0.9 s of tail silence: trim both so a clip placed 0.3 s into its scene
// really starts speaking then (same trim as the sleep-facts-explainer reel). The wav is rewritten from the cached mp3 on every run.
const THR = '-38dB';
function trim(dir, durs) {
  for (const id in durs) {
    const f = path.join(dir, id + '.wav'), tmp = path.join(dir, id + '.trim.wav');
    execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', f, '-af',
      `silenceremove=start_periods=1:start_threshold=${THR}:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=${THR}:start_silence=0.12,areverse`, '-c:a', 'pcm_s16le', tmp]);
    fs.renameSync(tmp, f);
    durs[id] = Math.round((fs.statSync(f).size - 44) / 2 / 44100 * 100) / 100;
  }
  fs.writeFileSync(path.join(dir, 'durs.json'), JSON.stringify(durs, null, 2));
  return durs;
}
module.exports = () => { const dir = path.join(__dirname, 'out', 'vo'); return trim(dir, makeVoice(dir, LINES)); };
if (require.main === module) console.log(module.exports());
