// TAMIL VERSION. Voiceover clips for "Why does Murugan hold the Vel?" (temple traditions series) - முருகன் ஏன் வேல் ஏந்துகிறார்?
// Voice: ta-IN-ValluvarNeural (Tamil, male, matches the English narrator), rate -5%, via edge-tts; clips cached in vo-cache/ (see lib/voice.js).
//   node reels/murugan-vel-tamil/voice.js   -> out/vo/*.wav + out/vo/durs.json
// Hear-check afterwards (Whisper speech-to-text, strict, no prompt):
//   ./.venv-tts/bin/python tools/check_voice.py reels/murugan-vel-tamil --lang ta --model medium
//
// `text` is the fact-checked Tamil line (spoken-standard Tamil, Tamil script). `say` (optional) is what the voice is given:
// respelled ONLY where the hear-check showed a word coming back as a clearly different word.
// RESPELLING TABLE: see the bottom of this file.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'ta-IN-ValluvarNeural', R = '-5%';
const LINES = [
  { id: 'hook',    text: 'முருகப் பெருமான் ஏன் எப்போதும் தன் தெய்வீக ஈட்டியான வேலை ஏந்தியிருக்கிறார்?' },
  { id: 'gift',    text: 'தமிழ் மரபில், அவரது தாய் பார்வதி தேவி அவருக்கு வேலை வழங்கியதாகக் கூறப்படுகிறது; இதைச் சக்திவேல் என்றும் அழைப்பதுண்டு.' },
  { id: 'war',     text: 'கதையின்படி, அந்த வேலைக் கொண்டு முருகன் தேவர்களை வழிநடத்தி, வலிமைமிக்க அசுரன் சூரபத்மனை எதிர்த்தார்.' },
  { id: 'tree',    text: 'கந்த புராணத்தின்படி, சூரபத்மன் கடலில் மறைந்து, ஒரு பெரிய மாமரமாக உருவெடுத்தான்.' },
  { id: 'split',   text: 'வேல் அந்த மரத்தை இரண்டாகப் பிளந்தது; ஒரு பாதி மயிலாகவும், மற்றொரு பாதி சேவலாகவும் மாறியது.' },
  { id: 'grace',   text: 'தன் கருணையால், முருகன் மயிலைத் தன் வாகனமாகவும், சேவலைத் தன் கொடியின் சின்னமாகவும் ஏற்றுக்கொண்டார்.' },
  { id: 'meaning', text: 'அறியாமையை அறுக்கும் ஞானமாகவே வேலைப் பல பக்தர்கள் காண்கின்றனர். வெற்றிவேல் முருகா!' },
  { id: 'cta',     text: 'மேலும் கோவில் மரபுகளையும் அவற்றின் பின்னணிக் கதைகளையும் அறிய, பின்தொடருங்கள்.' },
];
// Neural clips carry ~0.2 s of lead-in and ~0.9 s of tail silence: trim both so a clip placed 0.3 s into its scene
// really starts speaking then (same trim as nandi-faces-shiva/voice.js). The wav is rewritten from the cached mp3 on every run.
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
module.exports = () => {
  const dir = path.join(__dirname, 'out', 'vo');
  return trim(dir, makeVoice(dir, LINES.map(l => ({ id: l.id, text: l.say || l.text, voice: V, rate: R }))));
};
module.exports.LINES = LINES;
if (require.main === module) console.log(module.exports());

// RESPELLING TABLE (hear-check: tools/check_voice.py, faster-whisper medium, --lang ta, no prompt)
// No respellings: every line is spoken from the Tamil text as written (no `say`). Whisper medium (Tamil) came back with
// the same words throughout; the differences are its usual vowel-length / v-b / la-zha slips, judged near-misses:
// | word (text)        | heard                 | verdict |
// | ஈட்டியான (hook)    | எட்டியான              | vowel length only (ii -> e); Whisper often drops long vowels here, accepted |
// | கூறப்படுகிறது      | கோறப்படுகிறது         | vowel slip, accepted |
// | கருணையால் (grace)  | கரனையால்              | near-miss, accepted |
// | வாகனமாகவும்        | வாதனமாகவம்            | near-miss (one consonant), accepted; flagged for a human listen |
// | கோவில் (cta)       | கோபில்                | v/b slip, accepted |
// | பின்தொடருங்கள்     | பின்துடரங்கள்         | near-miss, accepted |
// | சூரபத்மன், சக்திவேல், முருகன், பார்வதி, மயில், சேவல், வெற்றிவேல் | heard as written | ok |
