// voice.js: text-to-speech clips for voiceover reels. Two engines, chosen by the voice name:
//
//   Neural (natural sounding)  voice like 'en-US-GuyNeural'. Uses the `edge-tts` tool (Microsoft's online voice service,
//                              free, no account). Only the narration text is sent. Optional per-line `rate: '-10%'`
//                              and `pitch: '-4Hz'`. Needs a one-time setup: see "Setup" below.
//   macOS built-in             voice like 'Daniel' or 'Samantha', run locally with `say`, `rate` in words/minute.
//                              Flat and robotic: only a fallback.
//
//   const makeVoice = require('../../lib/voice');
//   const durs = makeVoice(path.join(__dirname, 'out', 'vo'), [
//     { id: 'hook', text: 'It was three A M.', voice: 'en-US-ChristopherNeural', rate: '-10%', pitch: '-4Hz' },
//   ]);   // -> out/vo/hook.wav (44.1 kHz mono 16-bit), out/vo/durs.json, returns { hook: seconds }
//
// CACHE. Neural clips are saved as mp3 in <reel folder>/vo-cache/<id>.<hash>.mp3 and are COMMITTED to the repo. The
// hash covers voice, rate, pitch and text. A rebuild reuses the cached file, so it needs no network, works on any
// machine, and always gives the same narration (so caption times stay valid). Change the text or voice and only
// that clip is fetched again. Pass { cache: false } to skip, or { cache: '/some/dir' } to relocate.
//
// Setup (once, from canvas/):  python3 -m venv .venv-tts && ./.venv-tts/bin/pip install -r requirements-tts.txt
// (or have `edge-tts` on your PATH, or set EDGE_TTS to its path).
//
// Voice picks used so far (audition them: voice-samples/make_samples.py):
//   horror    en-US-ChristopherNeural (-10% rate, -4Hz pitch), en-AU-WilliamMultilingualNeural, en-GB-SoniaNeural
//   explainer en-US-AriaNeural, en-US-AndrewNeural, en-US-BrianNeural
//   kids      en-US-AnaNeural (child voice), en-GB-MaisieNeural, en-US-EmmaNeural
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;

const isNeural = v => /^[a-z]{2,3}-[A-Z]{2}-/.test(v);
function edgeBinary() {
  const candidates = [process.env.EDGE_TTS, path.join(__dirname, '..', '.venv-tts', 'bin', 'edge-tts'), path.join(__dirname, '..', '.venv-tts', 'Scripts', 'edge-tts.exe')].filter(Boolean);
  const found = candidates.find(p => fs.existsSync(p));
  if (found) return found;
  try { execFileSync('edge-tts', ['--version'], { stdio: 'ignore' }); return 'edge-tts'; } catch (e) { /* not on PATH */ }
  throw new Error('edge-tts not found. From canvas/ run: python3 -m venv .venv-tts && ./.venv-tts/bin/pip install -r requirements-tts.txt');
}

module.exports = function makeVoice(outDir, lines, opts = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  const cacheDir = opts.cache === false ? null : (typeof opts.cache === 'string' ? opts.cache : path.join(outDir, '..', '..', 'vo-cache'));
  if (cacheDir) fs.mkdirSync(cacheDir, { recursive: true });
  const durs = {};
  for (const { id, text, voice = 'Samantha', rate, pitch } of lines) {
    const wav = path.join(outDir, id + '.wav');
    if (isNeural(voice)) {
      const r = rate || '+0%', p = pitch || '+0Hz';
      const hash = crypto.createHash('sha1').update([voice, r, p, text].join('\n')).digest('hex').slice(0, 8);
      const mp3 = path.join(cacheDir || outDir, `${id}.${hash}.mp3`);
      if (!fs.existsSync(mp3) || fs.statSync(mp3).size < 1500) {
        let ok = false, lastErr = '';
        for (let attempt = 0; attempt < 4 && !ok; attempt++) {
          try {
            execFileSync(edgeBinary(), ['--voice', voice, '--rate=' + r, '--pitch=' + p, '--text', text, '--write-media', mp3], { stdio: 'pipe' });
            ok = fs.existsSync(mp3) && fs.statSync(mp3).size > 1500;
          } catch (e) { lastErr = String(e.stderr || e.message).slice(-300); }
          if (!ok) execFileSync('sleep', ['2']);
        }
        if (!ok) throw new Error(`voice "${voice}" failed for clip "${id}": ${lastErr}`);
        if (cacheDir) for (const f of fs.readdirSync(cacheDir)) if (f.startsWith(id + '.') && f.endsWith('.mp3') && f !== path.basename(mp3)) fs.unlinkSync(path.join(cacheDir, f));  // drop stale versions of this clip
      }
      execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', '44100', '-c:a', 'pcm_s16le', wav]);
    } else {
      const aiff = path.join(outDir, id + '.aiff');
      execFileSync('say', ['-v', voice, '-r', String(rate || 175), '-o', aiff, text]);
      execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', aiff, '-ac', '1', '-ar', '44100', '-c:a', 'pcm_s16le', wav]);
      fs.unlinkSync(aiff);
    }
    durs[id] = Math.round((fs.statSync(wav).size - 44) / 2 / 44100 * 100) / 100;
  }
  fs.writeFileSync(path.join(outDir, 'durs.json'), JSON.stringify(durs, null, 2));
  return durs;
};
