// Voiceover clips for the kids counting reel (local macOS text-to-speech, nothing online).
//   node reels/kids-counting/voice.js   -> out/vo/*.wav + out/vo/durs.json
const path = require('path');
const makeVoice = require('../../lib/voice');
const V = 'Samantha', R = 158;
const LINES = [
  { id: 'hook', text: "Let's count to five, with the blob!", voice: V, rate: R },
  { id: 'n1', text: 'One! One sunny sun!', voice: V, rate: R },
  { id: 'n2', text: 'Two! Two bouncy balloons!', voice: V, rate: R },
  { id: 'n3', text: 'Three! Three little ducks!', voice: V, rate: R },
  { id: 'n4', text: 'Four! Four twinkly stars!', voice: V, rate: R },
  { id: 'n5', text: 'Five! Five yummy cupcakes!', voice: V, rate: R },
  // recap: one word per beat, placed individually so each lands exactly on its numeral
  { id: 'c1', text: 'One!', voice: V, rate: R }, { id: 'c2', text: 'Two!', voice: V, rate: R }, { id: 'c3', text: 'Three!', voice: V, rate: R },
  { id: 'c4', text: 'Four!', voice: V, rate: R }, { id: 'c5', text: 'Five!', voice: V, rate: R },
  { id: 'end', text: 'Hooray! Can you count again?', voice: V, rate: R },
];
module.exports = () => makeVoice(path.join(__dirname, 'out', 'vo'), LINES);
if (require.main === module) console.log(module.exports());
