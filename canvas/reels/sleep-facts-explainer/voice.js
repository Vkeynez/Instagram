// Voiceover clips for the snooze explainer (local macOS text-to-speech, nothing sent online).
//   node reels/sleep-facts-explainer/voice.js   -> out/vo/*.wav + out/vo/durs.json
const path = require('path');
const makeVoice = require('../../lib/voice');
const V = 'Samantha', R = 178;
const LINES = [
  { id: 'hook',    text: 'Why do you feel worse after hitting snooze?', voice: V, rate: R },
  { id: 'cycles',  text: 'Your sleep runs in cycles, of roughly ninety minutes.', voice: V, rate: R },
  { id: 'snooze',  text: 'Hit snooze, and your brain can start drifting back to sleep.', voice: V, rate: R },
  { id: 'alarm',   text: 'Then the alarm drags you out again.', voice: V, rate: R },
  { id: 'inertia', text: 'That groggy fog is called sleep inertia.', voice: V, rate: R },
  { id: 'light',   text: 'What can help? Morning light. It helps set your body clock.', voice: V, rate: R },
  { id: 'follow',  text: 'Follow for more sixty second science.', voice: V, rate: R },
];
module.exports = () => makeVoice(path.join(__dirname, 'out', 'vo'), LINES);
if (require.main === module) console.log(module.exports());
