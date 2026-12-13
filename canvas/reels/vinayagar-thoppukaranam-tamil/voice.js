// TAMIL VERSION. Voiceover clips for "Why do we do thoppukaranam before Vinayagar?" (temple traditions series).
// Voice: ta-IN-ValluvarNeural (Tamil, male, matches the English narrator), rate -5%, via edge-tts; clips cached in vo-cache/ (see lib/voice.js).
//   node reels/vinayagar-thoppukaranam-tamil/voice.js   -> out/vo/*.wav + out/vo/durs.json
// Hear-check afterwards (Whisper speech-to-text, strict, no prompt):
//   ./.venv-tts/bin/python tools/check_voice.py reels/vinayagar-thoppukaranam-tamil --lang ta --model medium
//
// `text` is the fact-checked line exactly as written (captions use this spelling). `say` is what the voice is given:
// respelled ONLY where the hear-check showed a word coming back as a clearly different word.
// RESPELLINGS: see the table at the bottom of this file (filled in from the hear-check rounds).
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'ta-IN-ValluvarNeural', R = '-5%';
const LINES = [
  { id: 'hook',    text: 'விநாயகர் முன் பல பக்தர்கள் ஏன் காதுகளைப் பிடித்துக்கொண்டு உட்கார்ந்து எழுகிறார்கள்?' },
  { id: 'name',    text: 'இந்தப் பணிவான வழிபாடு தோப்புக்கரணம் என்று அழைக்கப்படுகிறது; தமிழ்நாட்டில் இது மிகவும் பரவலானது.' },
  { id: 'legend',  text: 'ஒரு பிரபலமான நாட்டுப்புறக் கதையின்படி, குழந்தை விநாயகர் விளையாட்டாகத் திருமாலின் சக்கரத்தை எடுத்துக்கொண்டார்; அவர் அதை விழுங்கிவிட்டார் என்றும் சிலர் சொல்வார்கள்.' },
  { id: 'trick',   text: 'இந்தக் கதையில், திருமால் கைகளைக் குறுக்காக வைத்துக் காதுகளைப் பிடித்துக்கொண்டு, குழந்தையைச் சிரிக்க வைக்கத் தோப்புக்கரணம் போட்டார்.' },
  { id: 'laugh',   text: 'விநாயகர் கலகலவென்று சிரித்தார்; சக்கரம் மீண்டும் திருமாலிடம் வந்து சேர்ந்தது.' },
  { id: 'tap',     text: 'பல பக்தர்கள் பணிவின் அடையாளமாக, விரல் முட்டிகளால் நெற்றியின் இருபுறமும் மெதுவாகக் குட்டிக்கொள்வார்கள்; இதைக் குட்டு என்பார்கள்.' },
  { id: 'meaning', text: 'பலருக்கு, இது தடைகளை நீக்கும் விநாயகர் முன் அகந்தையை விட்டு, ஒரு குழந்தையைப் போல் அவரிடம் வருவதைக் குறிக்கிறது.' },
  { id: 'cta',     text: 'விநாயகர், முருகன் கதைகளுக்கும், மேலும் கோவில் மரபுகளுக்கும் பின்தொடருங்கள்.' },
];
// SAY: what the voice is given where it differs from `text` (see the respelling table at the bottom).
const SAY = { name: 'இந்த பணிவான வழிபாடு தோப்புக்கரணம் என்று அழைக்கப்படுகிறது; தமிழ்நாட்டில் இது மிகவும் பரவலானது.' };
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
  return trim(dir, makeVoice(dir, LINES.map(l => ({ id: l.id, text: SAY[l.id] || l.text, voice: V, rate: R }))));
};
module.exports.LINES = LINES;
if (require.main === module) console.log(module.exports());
//
// RESPELLING TABLE (hear-check: tools/check_voice.py, faster-whisper medium, --lang ta, no prompt)
// | word / line            | spoken text used       | heard (round 1, as written)   | heard (final)          | verdict |
// | இந்தப் (name, 1st word) | இந்த (no doubled ப்)    | எங்க (a different word)        | இந்த (p 0.98)          | respelled in SAY.name |
// | விநாயகர்                | விநாயகர்                | வினாயகர் (hook, meaning, cta)  | same                   | same sound, alternate spelling: ok |
// |                         |                        | வினாய்தர் (legend, laugh)      | same                   | close (soft medial க), not respelled |
// | தோப்புக்கரணம்            | தோப்புக்கரணம்            | தோப்புக்கரணம் / தோப்புக் கரணம் | same                   | ok |
// | திருமால் / திருமாலின்     | as written             | exact                         | same                   | ok |
// | சக்கரம் / குட்டு / முருகன் | as written             | exact                         | same                   | ok |
// | அடையாளமாக, என்பார்கள்     | as written             | அணையாளமாக, என்வர்கள்           | same                   | close, Whisper Tamil noise: ok |
// | சிரிக்க, குறிக்கிறது        | as written             | சிறிக்க, குரிக்குறது             | same                   | homophone spellings: ok |
