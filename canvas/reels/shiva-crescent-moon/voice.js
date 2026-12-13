// Voiceover clips for "Why does Shiva wear the crescent moon?" (temple traditions series).
// Revoiced 2026-12-12: the owner said some Indian words did not sound right with the US voice (en-US-AndrewNeural), so the
// narration now uses Indian English, en-IN-PrabhatNeural (male) via edge-tts at -5%; clips cached in vo-cache/ (lib/voice.js).
//   node reels/shiva-crescent-moon/voice.js   -> out/vo/*.wav + out/vo/durs.json
//   hear-check: ./.venv-tts/bin/python tools/check_voice.py reels/shiva-crescent-moon --lang en   (Whisper, strict, no prompt)
// Narration wording is the fact-checked text; only the SPOKEN spelling of some words differs. Captions in reel.html keep
// the correct spellings ("Chandrashekhar", "Somnath").
//
// Respellings (spoken text only) and what the strict Whisper hear-check returned:
//   word            spoken as          heard                      notes
//   Somnath         "Som nath"         "Somnath"                  as written, Whisper heard "Sonnath"; tried Som-naath,
//                                                                 Soam-nath, Somnaath ("Sonnath") and Somenath ("Somenath")
//   Chandrashekhar  "Chandra Shekhar"  "Chandrasekhar"            accepted near-miss (a common spelling of the same name);
//                                                                 "Chandra-shekhar" gave "Chandrashikhar", worse
//   Shiva, Chandra, Daksha, nakshatras, Rohini, Prabhas: unchanged, heard correctly
//                                      ("Shiva", "Chandra", "Daksha", "nakshatras", "Rohini", "Prabhas")
//
// Final heard transcript (check_voice.py, strict):
//   hook    Why does Shiva wear a crescent moon on his head?
//   wives   One famous legend says the moon god Chandra married [?twenty 0.28] -seven daughters of Daksha, the nakshatras,
//           or lunar mansions.
//   rohini  But he loved only one of them, Rohini, and neglected the rest.
//   curse   After repeated warnings, Daksha cursed Chandra with a wasting illness [?and 0.58] his light began to fade.
//   prayer  Chandra is said to have prayed to Shiva at Prabhas, where the Somnath [?temple 0.42] stands today.
//   boon    Shiva softened the curse, the moon would wane [?and 0.52] then grow full again.
//   crest   In this telling, Shiva kept the crescent in his hair [?and 0.50] devotees call him Chandrasekhar, the one who
//           wears the moon.
//   cta     Follow for more stories from our temples.
//   (low-confidence "and" / "twenty" are ordinary English words at a comma pause, transcribed correctly)
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-IN-PrabhatNeural', R = '-5%';
const LINES = [
  { id: 'hook',   text: 'Why does Shiva wear a crescent moon on his head?' },
  { id: 'wives',  text: 'One famous legend says the moon god Chandra married twenty seven daughters of Daksha, the nakshatras, or lunar mansions.' },
  { id: 'rohini', text: 'But he loved only one of them, Rohini, and neglected the rest.' },
  { id: 'curse',  text: 'After repeated warnings, Daksha cursed Chandra with a wasting illness, and his light began to fade.' },
  { id: 'prayer', text: 'Chandra is said to have prayed to Shiva at Prabhas, where the Somnath temple stands today.', say: 'Chandra is said to have prayed to Shiva at Prabhas, where the Som nath temple stands today.' },
  { id: 'boon',   text: 'Shiva softened the curse: the moon would wane, and then grow full again.' },
  { id: 'crest',  text: 'In this telling, Shiva kept the crescent in his hair, and devotees call him Chandrashekhar, the one who wears the moon.', say: 'In this telling, Shiva kept the crescent in his hair, and devotees call him Chandra Shekhar, the one who wears the moon.' },
  { id: 'cta',    text: 'Follow for more stories from our temples.' },
].map(l => Object.assign({ voice: V, rate: R }, l, { text: l.say || l.text }));   // say = spoken respelling; text = the fact-checked wording
// Neural clips carry lead-in and tail silence: trim both so a clip placed 0.3 s into its scene really starts speaking then.
// Same trim as sleep-facts-explainer; the wav is rewritten from the cached mp3 on every run.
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
