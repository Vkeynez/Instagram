// Voiceover clips for "If This Temple Tree Could Talk: Uthirakosamangai and the 1700s" (temple traditions series, history reel).
// Voice: en-IN-PrabhatNeural (Indian English, male), rate +12% (see below), via edge-tts; clips cached in vo-cache/ (see lib/voice.js).
//   node reels/uthirakosamangai-1700s/voice.js   -> out/vo/*.wav + out/vo/durs.json
//   ./.venv-tts/bin/python tools/check_voice.py reels/uthirakosamangai-1700s --lang en     (hear-check)
//   ./.venv-tts/bin/python tools/word_times.py reels/uthirakosamangai-1700s               (rerun after ANY voice change)
// `text` = the narration exactly as shown in the captions; `say` = what the voice is given (years spelled out as spoken,
// Indian names respelled only where the hear-check needed it).
// RESPELLINGS (spoken text only; trials in out/try/, same voice, Whisper strict, no prompt, full sentences):
//   word               spoken as                     heard with plain spelling        heard now
//   Uthirakosamangai   Oothira Kosa-mangai           "Uttar Kosman Gai's"             "Uthira Kosamangai's"
//   1709               seventeen-oh-nine             "17 or 9" (as "seventeen oh nine") "1709"
//   Worse famine       Werse fammine                 "Wars famine"                    "Worse famine" (small and medium models)
//   other years        spelled out as spoken         -                                1742, 1732, 1760, 1772, 1795, 1700s
//   village gifts to   Village gifts, to (comma)     "village gives to"               "village gifts to"
//   Ramnad             (as written)                  "Ramnath" (near-miss of a rare name; Raam-naad, Rahm-naad no better)
//   jujube             (as written)                  "jujube"
// Final heard transcript (check_voice.py, small model):
//   cta        Follow for more Tamil temple traditions.
//   cyclone    In 1709, a great cyclone flooded the Ramnath kingdom around it. Worse famine followed.
//   festival   Today's [?yearly 0.53] sandal paste festival, we found no 1700s record of it.
//   hook       [?If 0.58] this temple tree could talk, what would it say about the 1700s?
//   plate      For the temple, a 1742 copper plate grant records royal gifts even for the [?Goddesses 0.59] Friday worship.
//   repeat_gifts [?village 0.47] gifts to the temple or its priest repeat around 1732, 1742 and 1760.
//   repeat_king In the kingdom, the same king was removed twice in 1772 and 1795.
//   tree       Tradition says Uthira Kosamangai's jujube is 3000 years old. We found no scientific dating.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
// Rate +12% (the series uses -5%): the fixed narration is long, and at -5% the reel ran about 59 s against a 48 s limit.
// Long pauses inside a clip are also shortened to PAUSE seconds (tighten() below); no words are cut.
const V = 'en-IN-PrabhatNeural', R = '+12%', PAUSE = 0.22;
const LINES = [
  { id: 'hook', text: 'If this temple tree could talk, what would it say about the 1700s?',
                say:  'If this temple tree could talk, what would it say about the seventeen hundreds?' },
  { id: 'tree', text: "Tradition says Uthirakosamangai's jujube is three thousand years old. We found no scientific dating.",
                say:  "Tradition says Oothira Kosa-mangai's jujube is three thousand years old. We found no scientific dating." },
  { id: 'cyclone', text: 'In 1709, a great cyclone flooded the Ramnad kingdom around it. Worse famine followed.',
                say:  'In seventeen-oh-nine, a great cyclone flooded the Ramnad kingdom around it. Werse fammine followed.' },
  { id: 'plate', text: "For the temple, a 1742 copper-plate grant records royal gifts, even for the goddess's Friday worship.",
                say:  "For the temple, a seventeen forty-two copper-plate grant records royal gifts, even for the goddess's Friday worship." },
  { id: 'repeat_gifts', text: 'Village gifts to the temple or its priest repeat: around 1732, 1742 and 1760.',
                say:  'Village gifts, to the temple or its priest repeat: around seventeen thirty-two, seventeen forty-two and seventeen sixty.' },
  { id: 'repeat_king', text: 'In the kingdom, the same king was removed twice, in 1772 and 1795.',
                say:  'In the kingdom, the same king was removed twice, in seventeen seventy-two and seventeen ninety-five.' },
  { id: 'festival', text: "Today's yearly sandal paste festival? We found no 1700s record of it.",
                say:  "Today's yearly sandal paste festival? We found no seventeen hundreds record of it." },
  { id: 'cta', text: 'Follow for more Tamil temple traditions.' },
];
// Cut the middle out of any quiet run longer than PAUSE (samples under -38 dB), keeping half on each side.
function tighten(file) {
  const b = fs.readFileSync(file), d = b.indexOf('data') + 8, n = Math.floor((b.length - d) / 2), win = 441, thr = 32768 * Math.pow(10, -38 / 20);
  const quiet = [];
  for (let i = 0; i < n; i += win) { let pk = 0; for (let k = i; k < Math.min(n, i + win); k++) pk = Math.max(pk, Math.abs(b.readInt16LE(d + k * 2))); quiet.push(pk < thr); }
  const keep = [], half = Math.round(PAUSE * 100 / 2);
  for (let i = 0; i < quiet.length;) {
    let j = i; while (j < quiet.length && quiet[j] === quiet[i]) j++;
    if (quiet[i] && i > 0 && j < quiet.length && j - i > half * 2) keep.push([i, i + half], [j - half, j]); else keep.push([i, j]);
    i = j;
  }
  const data = Buffer.concat(keep.map(([a, z]) => b.subarray(d + a * win * 2, d + Math.min(n, z * win) * 2)));
  const head = Buffer.from(b.subarray(0, d));
  head.writeUInt32LE(data.length, d - 4); head.writeUInt32LE(d - 8 + data.length, 4);
  fs.writeFileSync(file, Buffer.concat([head, data]));
}
// Neural clips carry ~0.2 s of lead-in and ~0.9 s of tail silence: trim both (same trim as nandi-faces-shiva/voice.js).
const THR = '-38dB';
function trim(dir, durs) {
  for (const id in durs) {
    const f = path.join(dir, id + '.wav'), tmp = path.join(dir, id + '.trim.wav');
    execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', f, '-af',
      `silenceremove=start_periods=1:start_threshold=${THR}:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=${THR}:start_silence=0.12,areverse`, '-c:a', 'pcm_s16le', tmp]);
    fs.renameSync(tmp, f);
    tighten(f);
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
