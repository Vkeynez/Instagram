// Voiceover clips for "Why is Hanuman covered in sindoor?" (temple traditions series).
// Voice: Indian English, en-IN-PrabhatNeural (male) via edge-tts at -5%; clips cached in vo-cache/ (lib/voice.js).
//   node reels/hanuman-sindoor/voice.js   -> out/vo/*.wav + out/vo/durs.json
//   hear-check: ./.venv-tts/bin/python tools/check_voice.py reels/hanuman-sindoor --lang en   (Whisper, strict, no prompt)
// Narration wording is the fact-checked text; only the SPOKEN spelling of some words may differ (field `say`).
// Captions in reel.html keep the correct spellings.
//
// Respellings (spoken text only; captions keep the correct spelling) and what Whisper heard (check_voice.py, strict):
//   word        | spoken as              | tries | result
//   sindoor     | plain "sindoor"        | 6     | heard "sindoor" (more), "Sindhur" (covered, today), "cindur" (hook):
//               | (hook, more, covered,  |       |   near misses of the same word (sindur is a common romanisation).
//               |  today)                |       |   Tried and rejected: "sindhoor" (heard "Sindhu", a different word,
//               |                        |       |   in 3 clips), a comma before it ("Sindhu"), "sindur", "sindooor"
//               |                        |       |   ("cindur", no better).
//   sindoor     | "sin-door" (saw only)  |       | plain spelling in this line was heard "Sindhu"; "sin-door" -> "cindore"
//   Ramayana    | "Raamaayana" (saw)     | 1     | heard "Ramayana"
// Not respelled, heard correctly with the plain spelling: Hanuman, Valmiki's, Sita, Rama, Rama's, Murugan, Vinayagar.
// Final heard transcript (out/vo/heard.json):
//   hook     Why are so many Hanuman idols covered in bright orange [?cindur? 0.57]
//   saw      [?one 0.59] popular folk legend not found in Valmiki's Ramayana, says Hanuman once saw Sita applying [?cindore 0.51] in her hair parting.
//   why      When he asked why, she is said to have replied that it was for Rama's long life.
//   more     If a little [?sindoor 0.45] helps Rama, Hanuman thought, then much more would help even more.
//   covered  So, the story goes, he covered himself in [?Sindhur 0.40] from head to toe.
//   blessed  Moved by his simple devotion, Rama is said to have blessed him.
//   today    Remembering this story, many devotees offer [?Sindhur 0.51] to Hanuman, often on Tuesdays and Saturdays, though customs vary from region to region.
//   cta      Follow for more [?temple 0.57] traditions from Hanuman to Murugan and Vinayagar.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-IN-PrabhatNeural', R = '-5%';
const LINES = [
  { id: 'hook',    text: 'Why are so many Hanuman idols covered in bright orange sindoor?' },
  { id: 'saw',     text: "One popular folk legend, not found in Valmiki's Ramayana, says Hanuman once saw Sita applying sindoor in her hair parting.", say: "One popular folk legend, not found in Valmiki's Raamaayana, says Hanuman once saw Sita applying sin-door in her hair parting." },
  { id: 'why',     text: "When he asked why, she is said to have replied that it was for Rama's long life." },
  { id: 'more',    text: 'If a little sindoor helps Rama, Hanuman thought, then much more would help even more.' },
  { id: 'covered', text: 'So, the story goes, he covered himself in sindoor from head to toe.' },
  { id: 'blessed', text: 'Moved by his simple devotion, Rama is said to have blessed him.' },
  { id: 'today',   text: 'Remembering this story, many devotees offer sindoor to Hanuman, often on Tuesdays and Saturdays, though customs vary from region to region.' },
  { id: 'cta',     text: 'Follow for more temple traditions, from Hanuman to Murugan and Vinayagar.' },
].map(l => Object.assign({ voice: V, rate: R }, l, { text: l.say || l.text }));   // say = spoken respelling; text = the fact-checked wording
// Neural clips carry lead-in and tail silence: trim both so a clip placed 0.3 s into its scene really starts speaking then.
// Same trim as nandi-faces-shiva; the wav is rewritten from the cached mp3 on every run.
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
