// voice.js: local text-to-speech clips for voiceover reels, using the macOS `say` command.
// Nothing is sent to an online service. (On Linux use Piper as in reel/make_voice.py and write the same durs.json.)
//
//   const makeVoice = require('../../lib/voice');
//   const durs = makeVoice(path.join(__dirname, 'out', 'vo'), [
//     { id: 'hook', text: 'It was three A M.', voice: 'Daniel', rate: 165 },
//   ]);                       // -> out/vo/hook.wav (44.1 kHz mono 16-bit), out/vo/durs.json, returns { hook: seconds }
//
// Useful English voices on this Mac: Samantha, Daniel (UK), Karen (AU), Rishi / Tara (IN), Whisper (creepy),
// Junior / Bubbles (kids, novelty), Fred, Grandpa. List them with: say -v '?'
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;

module.exports = function makeVoice(outDir, lines) {
  fs.mkdirSync(outDir, { recursive: true });
  const durs = {};
  for (const { id, text, voice = 'Samantha', rate = 175 } of lines) {
    const aiff = path.join(outDir, id + '.aiff'), wav = path.join(outDir, id + '.wav');
    execFileSync('say', ['-v', voice, '-r', String(rate), '-o', aiff, text]);
    execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', aiff, '-ac', '1', '-ar', '44100', '-c:a', 'pcm_s16le', wav]);
    fs.unlinkSync(aiff);
    durs[id] = Math.round((fs.statSync(wav).size - 44) / 2 / 44100 * 100) / 100;
  }
  fs.writeFileSync(path.join(outDir, 'durs.json'), JSON.stringify(durs, null, 2));
  return durs;
};
