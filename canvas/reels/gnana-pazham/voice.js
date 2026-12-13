// Voiceover clips for "Vinayagar, Murugan and the fruit of wisdom (Gnana Pazham)" (temple traditions series).
// Voice: en-IN-PrabhatNeural (Indian English, male), rate -5%, via edge-tts; clips cached in vo-cache/ (see lib/voice.js).
//   node reels/gnana-pazham/voice.js   -> out/vo/*.wav + out/vo/durs.json
// Hear-check afterwards (Whisper speech-to-text, strict, no prompt):
//   ./.venv-tts/bin/python tools/check_voice.py reels/gnana-pazham --lang en
//
// `text` is the fact-checked line exactly as written (captions use this spelling). `say` is what the voice is given:
// respelled ONLY where the hear-check showed an Indian word coming back wrong.
// RESPELLINGS: see the table below (tried with out/try/try.js = same voice + Whisper small, strict, no prompt).
//   word / phrase   spoken as                 tries  heard with plain spelling        -> heard with respelling (final)
//   Narada          Naarada                   4      "Narda", "Nradha"                 -> "Narada"
//   Gnana Pazham    Nyaana Pazham, with       7      "Thejana Pajham", "Jnana Pajhama"  -> "Nyanapajam" (Nyaana = NYAA-nuh as the
//                   commas around "and                                                  fact-check asks; Whisper writes the
//                   Parvati," and a ";" after                                           retroflex zh of Pazham as "j/jh")
//                   (also tried Gnyaana Palam -> "Ganyana Palam", Gyaana -> "Thejana", Nyaanaa -> "Danyana Pajham")
//   Pazham Nee      "...the fruit. Pazham     8      "Pajhamni", "pajham ni"           -> "Pajhamni" (low confidence 0.58; the
//                   Neee." (and "you,                                                   sounds PA-zham + nee are there, run
//                   yourself," commas)                                                  together; "Palam Nee" -> "Palam Neem")
//   Hurt (1st word) Hurt, (unchanged)         6      "Heart" (0.22)                     -> "Hurt" (0.49); Hurrt / Huhrt / "Hurt."
//                                                                                       / "Hurt..." all came back "Heart"/"Uhrat"
// Not respelled, heard correctly with the plain spelling: Vinayagar, Murugan, Shiva, Parvati, Palani, Tamil, mango.
// "son" is heard as "sun" (same sound in English; not a pronunciation problem).
// Final heard transcript (check_voice.py, strict, see out/vo/heard.json):
//   hook    Why did Vinayagar win the fruit of wisdom, and not his brother Murugan?
//   gift    In a well -known Tamil legend, the sage Narada brought Shiva and Parvati, the Nyanapajam, a fruit of wisdom often told as a mango.
//   contest Shiva said the fruit would go to whichever [?sun 0.58] went around the whole world first.
//   peacock Murugan set off at once on his peacock to circle the world.
//   parents Vinayagar simply circled his parents, often said to be three times, saying they were his whole world and won the fruit.
//   palani  [?Hurt 0.49] Murugan withdrew to a hill, where it is said, [?Shiva 0.46] and Parvati comforted him. You, yourself, are the fruit. [?Pajhamni 0.58]
//   name    Many devotees say this is how Palani got its name, a popular traditional explanation.
//   cta     Follow for more temple traditions and the stories behind them.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-IN-PrabhatNeural', R = '-5%';
const LINES = [
  { id: 'hook',    text: 'Why did Vinayagar win the fruit of wisdom, and not his brother Murugan?' },
  { id: 'gift',    text: 'In a well-known Tamil legend, the sage Narada brought Shiva and Parvati the Gnana Pazham, a fruit of wisdom, often told as a mango.' },
  { id: 'contest', text: 'Shiva said the fruit would go to whichever son went around the whole world first.' },
  { id: 'peacock', text: 'Murugan set off at once on his peacock to circle the world.' },
  { id: 'parents', text: 'Vinayagar simply circled his parents, often said to be three times, saying they were his whole world, and won the fruit.' },
  { id: 'palani',  text: 'Hurt, Murugan withdrew to a hill, where, it is said, Shiva and Parvati comforted him: you yourself are the fruit, Pazham Nee.' },
  { id: 'name',    text: 'Many devotees say this is how Palani got its name, a popular traditional explanation.' },
  { id: 'cta',     text: 'Follow for more temple traditions and the stories behind them.' },
];
const SAY = {
  gift:   'In a well-known Tamil legend, the sage Naarada brought Shiva, and Parvati, the Nyaana Pazham; a fruit of wisdom, often told as a mango.',
  palani: 'Hurt, Murugan withdrew to a hill, where, it is said, Shiva and Parvati comforted him: you, yourself, are the fruit. Pazham Neee.',
};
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
if (require.main === module) console.log(module.exports());
