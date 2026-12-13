// Voiceover clips for "Why do we ring the bell before entering a temple?" (temple traditions series).
// Neural voice en-IN-PrabhatNeural (Indian English, male) via edge-tts at -5%; clips cached in vo-cache/ (see lib/voice.js).
//   node reels/temple-bell/voice.js   -> out/vo/*.wav + out/vo/durs.json
// Narration is fact-checked: keep the wording. Respell Indian words in the SPOKEN text only; captions keep the real spelling.
//
// Pronunciation table (hear-check: ./.venv-tts/bin/python tools/check_voice.py reels/temple-bell --lang en, no --prompt)
//   word     spoken as         heard by Whisper                       verdict
//   Hindu    Hindu             "Hindu" (not flagged)                  ok, no respelling needed
//   Om       Om, calling       "[?form, 0.38]"                        rejected (different word)
//   Om       Aum, calling      "[?Aam, 0.45]"                         rejected
//   Om       Ommm, calling     "[?form, 0.60]"                        rejected
//   Om       Ohm, calling      "[?Om, 0.29]"                          right word, very low confidence
//   Om       Ohm... calling    "[?Om 0.48]" (+ "[?calling 0.57]")     USED: heard as Om; the "..." gives a short reverent pause
// Final heard transcript (2026-12-12):
//   hook   Why do we ring the bell before entering a temple?
//   where  Many Hindu temples hang a bell at the entrance [?or 0.46] just before the sanctum.
//   arrive Its ringing is said to invite the Divine Presence and some devotees also see it as announcing their arrival.
//   clear  Tradition also says the clear sound pushes away distractions and negative thoughts.
//   om     Many devotees here in its echo a reminder of [?Om 0.48] [?calling 0.57] the mind to the present.   ("here" = homophone of "hear")
//   pause  So next time you ring it, pause [?and 0.53] let the sound settle your mind.
//   cta    Follow for more on the meaning behind temple traditions.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-IN-PrabhatNeural', R = '-5%';
const LINES = [
  { id: 'hook',   text: 'Why do we ring the bell before entering a temple?' },
  { id: 'where',  text: 'Many Hindu temples hang a bell at the entrance, or just before the sanctum.' },
  { id: 'arrive', text: 'Its ringing is said to invite the divine presence, and some devotees also see it as announcing their arrival.' },
  { id: 'clear',  text: 'Tradition also says the clear sound pushes away distractions and negative thoughts.' },
  { id: 'om',     text: 'Many devotees hear in its echo a reminder of Ohm... calling the mind to the present.' },
  { id: 'pause',  text: 'So next time you ring it, pause, and let the sound settle your mind.' },
  { id: 'cta',    text: 'Follow for more on the meaning behind temple traditions.' },
].map(l => Object.assign({ voice: V, rate: R }, l));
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
