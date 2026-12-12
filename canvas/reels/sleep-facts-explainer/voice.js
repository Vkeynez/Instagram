// Voiceover clips for the snooze explainer (neural voice Aria via edge-tts; clips cached in vo-cache/, see lib/voice.js).
//   node reels/sleep-facts-explainer/voice.js   -> out/vo/*.wav + out/vo/durs.json
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-US-AriaNeural';
const LINES = [
  { id: 'hook',    text: 'Why do you feel worse after hitting snooze?', voice: V },
  { id: 'cycles',  text: 'Your sleep runs in cycles, of roughly ninety minutes.', voice: V },
  { id: 'snooze',  text: 'Hit snooze, and your brain can start drifting back to sleep.', voice: V },
  { id: 'alarm',   text: 'Then the alarm drags you out again.', voice: V },
  { id: 'inertia', text: 'That groggy fog is called sleep inertia.', voice: V },
  { id: 'light',   text: 'What can help? Morning light. It helps set your body clock.', voice: V },
  { id: 'follow',  text: 'Follow for more sixty second science.', voice: V },
];
// Neural clips carry ~0.2 s of lead-in and ~0.9 s of tail silence: trim both so a clip placed 0.3 s into its scene
// really starts speaking then. Done here (not in lib/voice.js); the wav is rewritten from the cached mp3 on every run.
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
