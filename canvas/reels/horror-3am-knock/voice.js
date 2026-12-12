// Voiceover clips for the "3 AM knock" horror reel (neural voices via edge-tts, cached as mp3 in vo-cache/).
// Required by audio.js; returns { id: seconds }. Clips land in out/vo/<id>.wav.
const path = require('path');
const makeVoice = require('../../lib/voice');
const LINES = [
  { id: 'v1', text: 'I live alone. But every night, at three A M, something knocks.', voice: 'en-US-ChristopherNeural', rate: '-10%', pitch: '-4Hz' },
  { id: 'v2', text: 'It is never the front door. It comes from inside my wardrobe.', voice: 'en-US-ChristopherNeural', rate: '-10%', pitch: '-4Hz' },
  { id: 'v3', text: 'Last night, I finally opened it.', voice: 'en-US-ChristopherNeural', rate: '-10%', pitch: '-4Hz' },
  { id: 'v4', text: 'Empty. Just coats.', voice: 'en-US-ChristopherNeural', rate: '-10%', pitch: '-4Hz' },
  { id: 'v5', text: 'Then it knocked again. Behind me. Inside the mirror.', voice: 'en-US-ChristopherNeural', rate: '-10%', pitch: '-4Hz' },
  { id: 'v6', text: 'My reflection was not copying me.', voice: 'en-US-ChristopherNeural', rate: '-10%', pitch: '-4Hz' },
  { id: 'v7', text: 'Let me out.', voice: 'en-GB-SoniaNeural', rate: '-25%', pitch: '-8Hz' },
];
// neural clips are fetched online, so they are cached (vo-cache/ is committed): they are only regenerated when a clip is missing or LINES changed (or with --fresh-voice).
// That keeps audio.wav and audio-sfx.wav on identical narration and keeps the caption times in reel.html valid.
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
// Neural clips carry ~0.2 s of silence in front and ~1 s behind. Trim both (keep 0.05 s each side) so a clip starts
// exactly where the speech starts and the file length is the real speech length. Only done on freshly made clips.
function trim(dir, id) {
  const f = path.join(dir, id + '.wav'), tmp = path.join(dir, id + '.trim.wav');
  const sr = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05';
  const er = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05';
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', f, '-af', `${sr},areverse,${er},areverse`, '-ar', '44100', '-ac', '1', '-c:a', 'pcm_s16le', tmp]);
  fs.renameSync(tmp, f);
  return Math.round((fs.statSync(f).size - 44) / 2 / 44100 * 100) / 100;
}
module.exports = () => {
  const dir = path.join(__dirname, 'out', 'vo'), stampFile = path.join(dir, 'lines.json'), dursFile = path.join(dir, 'durs.json');
  const stamp = JSON.stringify(LINES);
  const cached = !process.argv.includes('--fresh-voice') && fs.existsSync(stampFile) && fs.readFileSync(stampFile, 'utf8') === stamp &&
    fs.existsSync(dursFile) && LINES.every(l => fs.existsSync(path.join(dir, l.id + '.wav')));
  if (cached) return JSON.parse(fs.readFileSync(dursFile, 'utf8'));
  const durs = makeVoice(dir, LINES);
  for (const l of LINES) durs[l.id] = trim(dir, l.id);
  fs.writeFileSync(dursFile, JSON.stringify(durs, null, 2));
  fs.writeFileSync(stampFile, stamp);
  return durs;
};
if (require.main === module) console.log(module.exports());
