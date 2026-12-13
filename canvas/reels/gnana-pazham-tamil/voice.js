// TAMIL VERSION. Voiceover clips for "Vinayagar, Murugan and the fruit of wisdom (Gnana Pazham)" (temple traditions series).
// Voice: ta-IN-ValluvarNeural (Tamil, male, matches the English narrator), rate -5%, via edge-tts; clips cached in vo-cache/ (see lib/voice.js).
//   node reels/gnana-pazham-tamil/voice.js   -> out/vo/*.wav + out/vo/durs.json
// Hear-check afterwards (Whisper speech-to-text, strict, no prompt):
//   ./.venv-tts/bin/python tools/check_voice.py reels/gnana-pazham-tamil --lang ta --model medium
//
// `text` is the fact-checked Tamil line exactly as written. `say` is what the voice is given:
// respelled ONLY where the hear-check showed a word coming back as a clearly different word.
// RESPELLINGS / HEARD TRANSCRIPT: see the notes at the bottom of this file.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'ta-IN-ValluvarNeural', R = '-5%';
const LINES = [
  { id: 'hook',    text: 'ஞானப்பழத்தை விநாயகர் ஏன் வென்றார்? அவருடைய தம்பி முருகன் ஏன் வெல்லவில்லை?' },
  { id: 'gift',    text: 'புகழ்பெற்ற ஒரு தமிழ் மரபுக் கதையில், நாரத முனிவர் சிவபெருமானுக்கும் பார்வதி தேவிக்கும் ஞானப்பழத்தைக் கொண்டு வந்தார்; அது மாம்பழம் என்றே பெரும்பாலும் சொல்லப்படுகிறது.' },
  { id: 'contest', text: 'உலகத்தை முதலில் சுற்றி வரும் மகனுக்கே அந்தப் பழம் என்று சிவபெருமான் சொன்னார்.' },
  { id: 'peacock', text: 'முருகன் உடனே தன் மயில் மீது ஏறி உலகைச் சுற்றப் புறப்பட்டார்.' },
  { id: 'parents', text: 'விநாயகரோ, பெற்றோரே என் உலகம் என்று சொல்லி, அவர்களைச் சுற்றி வந்து பழத்தை வென்றார்; மூன்று முறை சுற்றினார் என்று பலர் சொல்வர்.' },
  { id: 'palani',  text: 'மனம் வருந்திய முருகன் ஒரு மலைக்குச் சென்றார்; அங்கே சிவபெருமானும் பார்வதி தேவியும், நீயே அந்தப் பழம், பழம் நீ என்று ஆறுதல் சொன்னதாகக் கூறப்படுகிறது.' },
  { id: 'name',    text: 'பழனி என்ற பெயர் இப்படித்தான் வந்தது என்று பல பக்தர்கள் சொல்வர்; இது பரவலாகச் சொல்லப்படும் ஒரு மரபு விளக்கம்.' },
  { id: 'cta',     text: 'மேலும் கோவில் மரபுகளையும் அவற்றின் பின்னணிக் கதைகளையும் அறிய பின்தொடருங்கள்.' },
];
const SAY = {   // a comma only, so the voice pauses where Whisper otherwise ran words together (see notes at the bottom)
  palani: 'மனம் வருந்திய முருகன் ஒரு மலைக்குச் சென்றார்; அங்கே சிவபெருமானும் பார்வதி தேவியும், நீயே அந்தப் பழம், பழம் நீ, என்று ஆறுதல் சொன்னதாகக் கூறப்படுகிறது.',
  cta:    'மேலும், கோவில் மரபுகளையும் அவற்றின் பின்னணிக் கதைகளையும் அறிய பின்தொடருங்கள்.',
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
module.exports.LINES = LINES;
if (require.main === module) console.log(module.exports());
//
// HEAR-CHECK NOTES (tools/check_voice.py, faster-whisper medium, --lang ta, no prompt)
// Tries in out/try (same voice + Whisper medium, strict): only commas were added; no word respelled.
//   line     change in SAY                      plain text heard as           -> with the change
//   palani   comma after "பழம் நீ,"            "பழம்பி" (run together)        -> "பழம் நீ"
//   cta      comma after "மேலும்,"             "வேலம்" (first word)          -> "மேலும்"
//   gift     tried "ஞானப் பழத்தை" and a comma   "நினைப்பழத்தை"/"நிானப்பழத்தை" -> no better: kept plain (the same word is
//            heard correctly as "ஞானப்பழத்தை" in the hook, so the voice says it; Whisper misses the ஞா onset mid-sentence)
//   contest  tried a comma after "மகனுக்கே,"   "பகனுக்கு"                    -> "பதனுக்கு": kept plain (m/p onset, close)
// Final heard transcript (out/vo/heard.json):
//   hook     ஞானப்பழத்தை வினாயகர் ஏன் வென்றார்? அவருடைய தம்பி முருகன் ஏன் வெள்ளவில்லை?
//   gift     புகுள் பெற்று ஒரு தமிழ் மரபு கதையில் நாரத முனிவர் சிவ பெருமானுக்கும் பார்வதி தேவிக்கும் நிானப்பழத்தைக் கொண்டு வந்தார் அது மாம்பழம் என்று பிரும்பாலம் சொல்லப்படுகிறது.
//   contest  உலகத்தை முதலில் சுற்றி வரும் பகனுக்கு அந்த பழம் என்று சிவபரமான் சொன்னார்
//   peacock  முருகன் உணனே தன் மயில் மேது ஏறி உலகை சுற்ற புறப்பட்டார்
//   parents  வினாயகரு பெற்றோரே என் உலகம் என்று சொல்லி அவர்களை சுற்றி வந்து பழத்தை வெண்ட்டார், மூன்று முறை சுற்றினார் என்று பலர் சொல்வர்
//   palani   மனம் வருந்திய முருகன் ஒரு மலைக்குச் சென்றார் அங்கே சிவ பெருமானம் பார்வதி தேவியும் நீயே அந்த பழம் பழம் நீ என்று ஆர்தல் சொன்னதாகே கோறப்படுகிறது
//   name     பழனி என்ற பெயர் இப்படித்தான் வந்தது என்று பல பக்தர்கள் சொல்வர் இது பரவலாகச் சொல்லப்படும் ஒரு மறபு விளக்கம்
//   cta      மேலும் கோவில் மரபுகளையும் அவற்றின் பின்னணைக் கதைகளையும் அரிய பின்துடரங்கள்
// Remaining differences are single-letter (ழ/ள, ற/ர, vowel length) Whisper-Tamil spelling slips, not different words.
