// Voiceover clips for the "3 AM knock" horror reel (local macOS text-to-speech, nothing online).
// Required by audio.js; returns { id: seconds }. Clips land in out/vo/<id>.wav.
const path = require('path');
const makeVoice = require('../../lib/voice');
const LINES = [
  { id: 'v1', text: 'I live alone. But every night, at three A M, something knocks.', voice: 'Daniel', rate: 150 },
  { id: 'v2', text: 'It is never the front door. It comes from inside my wardrobe.', voice: 'Daniel', rate: 150 },
  { id: 'v3', text: 'Last night, I finally opened it.', voice: 'Daniel', rate: 145 },
  { id: 'v4', text: 'Empty. Just coats.', voice: 'Daniel', rate: 150 },
  { id: 'v5', text: 'Then it knocked again. Behind me. Inside the mirror.', voice: 'Daniel', rate: 150 },
  { id: 'v6', text: 'My reflection was not copying me.', voice: 'Daniel', rate: 140 },
  { id: 'v7', text: 'Let me out.', voice: 'Whisper', rate: 110 },
];
// `say` does not always produce exactly the same clip twice (v5 came out 3.66 s on one run and 3.75 s on the next),
// so the clips are cached: they are only regenerated when a clip is missing or LINES changed (or with --fresh-voice).
// That keeps audio.wav and audio-sfx.wav on identical narration and keeps the caption times in reel.html valid.
const fs = require('fs');
module.exports = () => {
  const dir = path.join(__dirname, 'out', 'vo'), stampFile = path.join(dir, 'lines.json'), dursFile = path.join(dir, 'durs.json');
  const stamp = JSON.stringify(LINES);
  const cached = !process.argv.includes('--fresh-voice') && fs.existsSync(stampFile) && fs.readFileSync(stampFile, 'utf8') === stamp &&
    fs.existsSync(dursFile) && LINES.every(l => fs.existsSync(path.join(dir, l.id + '.wav')));
  if (cached) return JSON.parse(fs.readFileSync(dursFile, 'utf8'));
  const durs = makeVoice(dir, LINES);
  fs.writeFileSync(stampFile, stamp);
  return durs;
};
if (require.main === module) console.log(module.exports());
