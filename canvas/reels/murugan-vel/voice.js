// Voiceover clips for "Why does Murugan hold the Vel?" (temple traditions series).
// Voice: en-IN-PrabhatNeural (Indian English, male), rate -5%, via edge-tts; clips cached in vo-cache/ (see lib/voice.js).
//   node reels/murugan-vel/voice.js   -> out/vo/*.wav + out/vo/durs.json
// Hear-check afterwards (Whisper speech-to-text, strict, no prompt):
//   ./.venv-tts/bin/python tools/check_voice.py reels/murugan-vel --lang en
//
// `text` is the fact-checked line exactly as written (captions use this spelling). `say` is what the voice is given:
// respelled ONLY where the hear-check showed the voice (or the recogniser) getting an Indian word wrong.
// RESPELLINGS (spoken text only; tried with out/try/try.py = same voice + Whisper small, strict, no prompt):
//   word          spoken as        tries  heard (final)                 notes
//   Vel           Vale             ~30    "veil" (hook, gift, meaning)  veil = /veil/ = VAYL, the correct sound.
//                                         "whale" (split only)          Sentence-initial "The V..." is always heard as
//                                         whale/wheel/well/vial for Vale, Vel, Veil, Vayl, Veyl, Vael, Vail, Vell, Vaayl,
//                                         Vayel, "Vel spear", commas. The voice's v is the Indian-English/Tamil [v~w]
//                                         sound (Tamil va is [v] approximant), so the vowel is right.
//                 Vhayl (split)    +21    "vahail" (split)              review pass: 21 more split-line trials (Then the
//                                         Vale, His Vale, The divine Vale, Murugan's Vale, Vale spear, Vel, Vel comma,
//                                         Vey-l, Vaile->valley, Vhale->valley, Vvale->wall is, Vaey-ul/Vaayl->vial(s),
//                                         Vehyl/Veyhl->way he/way hill, Vaylu->vialu). Only "Vhayl" came back as a
//                                         v-word near-miss (twice, in two batches), so the split line uses it; the
//                                         other lines keep "Vale" (heard "veil" = VAYL). FLAGGED for a human listen:
//                                         check "Vhayl" does not sound like two syllables ("va-hail").
//   Shakti Vel    Shakti-Vayl      3      "Shakti Veil"                 good
//   Surapadman    Soorapadman      3      "Sura Padman" / "Surapadman"  good (long oo)
//   Kanda Puranam Kanda Puranam    3      "Kanda Puranam"               "Kantha" was heard as "Kanta"; plain is best
//   Vetrivel      Vetri-vale       6      "Vithri Vail" (full line)     near-miss accepted (alone: "Vitrivel"); plain -> "V3 Vail"
//   Murugan/Muruga, Parvati: as written, heard correctly every time.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-IN-PrabhatNeural', R = '-5%';
const LINES = [
  { id: 'hook',    text: 'Why does Lord Murugan always hold the Vel, his divine spear?',
                   say:  'Why does Lord Murugan always hold the Vale, his divine spear?' },
  { id: 'gift',    text: 'In Tamil tradition, his mother Parvati is said to have given him the Vel, sometimes called the Shakti Vel.',
                   say:  'In Tamil tradition, his mother Parvati is said to have given him the Vale, sometimes called the Shakti-Vayl.' },
  { id: 'war',     text: 'As the story goes, Murugan led the gods with it against the powerful demon Surapadman.',
                   say:  'As the story goes, Murugan led the gods with it against the powerful demon Soorapadman.' },
  { id: 'tree',    text: 'In the Kanda Puranam telling, Surapadman hid in the sea and took the form of a giant mango tree.',
                   say:  'In the Kanda Puranam telling, Soorapadman hid in the sea and took the form of a giant mango tree.' },
  { id: 'split',   text: 'The Vel split the tree in two, and one half became a peacock, the other a rooster.',
                   say:  'The Vhayl split the tree in two, and one half became a peacock, the other a rooster.' },
  { id: 'grace',   text: 'In his grace, Murugan made the peacock his mount and the rooster the emblem on his flag.',
                   say:  'In his grace, Murugan made the peacock his mount and the rooster the emblem on his flag.' },
  { id: 'meaning', text: 'Many devotees see the Vel as wisdom that cuts through ignorance. Vetrivel Muruga!',
                   say:  'Many devotees see the Vale as wisdom that cuts through ignorance. Vetri-vale Muruga!' },
  { id: 'cta',     text: 'Follow for more temple traditions and the stories behind them.',
                   say:  'Follow for more temple traditions and the stories behind them.' },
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
  return trim(dir, makeVoice(dir, LINES.map(l => ({ id: l.id, text: l.say, voice: V, rate: R }))));
};
module.exports.LINES = LINES;
if (require.main === module) console.log(module.exports());
