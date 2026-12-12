// voice.js: text-to-speech clips for voiceover reels. Two engines, chosen by the voice name:
//
//   Neural (natural sounding)  voice like 'en-US-GuyNeural'. Uses the `edge-tts` tool (Microsoft's online voice service,
//                              free, no account). Only the narration text is sent. Optional per-line `rate: '-10%'`
//                              and `pitch: '-4Hz'`. Needs a one-time setup: see "Setup" below.
//   Piper (local, offline)     voice like 'piper:en_GB-cori-high'. Line options: asmr:true (slow, calm, hushed, soft room
//                              echo, quieter), speaker, lengthScale, noiseScale. Needs canvas/.venv-piper and the model in
//                              canvas/piper-voices/ (large, not in git); the CLIP CACHE below means other machines need neither.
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
//   ASMR      piper:en_GB-cori-high with asmr:true (primary), piper:en_GB-jenny_dioco-medium (second voice; also try asmr:true)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync, spawnSync } = require('child_process');
const spawnSyncStderr = (cmd, args) => (spawnSync(cmd, args, { encoding: 'utf8' }).stderr || '');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;

const isNeural = v => /^[a-z]{2,3}-[A-Z]{2}-/.test(v);
const isPiper = v => v.startsWith('piper:');
const PIPER_VOICES = process.env.PIPER_VOICES || path.join(__dirname, '..', 'piper-voices');
function piperPython() {
  const c = [process.env.PIPER_PYTHON, path.join(__dirname, '..', '.venv-piper', 'bin', 'python3'), path.join(__dirname, '..', '.venv-piper', 'Scripts', 'python.exe')].filter(Boolean).find(p => fs.existsSync(p));
  if (!c) throw new Error('Piper not found. From canvas/ run: python3 -m venv .venv-piper && ./.venv-piper/bin/pip install piper-tts (then download voices, see the style guide).');
  return c;
}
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
  for (const line of lines) {
    const { id, text, voice = 'Samantha', rate, pitch } = line;
    const wav = path.join(outDir, id + '.wav');
    if (isPiper(voice) || isNeural(voice)) {
      let src, chain, target;
      const POLISH = 'highpass=f=90,equalizer=f=3000:t=q:w=0.9:g=3,equalizer=f=6500:t=h:w=2000:g=2,acompressor=threshold=0.08:ratio=3:attack=5:release=70';
      if (isPiper(voice)) {
        // Local, offline Piper voice: 'piper:<model name>', e.g. 'piper:en_GB-cori-high'. Line options: speaker, lengthScale
        // (bigger = slower), noiseScale (smaller = calmer), asmr:true (slow, calm, hushed, a little room echo, quieter).
        const model = voice.slice(6), asmr = !!line.asmr;
        const ls = line.lengthScale || (asmr ? 1.4 : 1.0), ns = line.noiseScale || (asmr ? 0.3 : 0.667), spk = line.speaker;
        const hash = crypto.createHash('sha1').update(['piper', model, ls, ns, spk === undefined ? '' : spk, text].join('\n')).digest('hex').slice(0, 8);
        src = path.join(cacheDir || outDir, `${id}.${hash}.mp3`);
        if (!fs.existsSync(src) || fs.statSync(src).size < 1500) {
          const piperPy = piperPython(), modelFile = path.join(PIPER_VOICES, model + '.onnx');
          if (!fs.existsSync(modelFile)) throw new Error(`Piper model missing: ${modelFile}. Download it (see docs/animation_style_guide.md, Voiceover) or use a cached clip.`);
          const raw = path.join(outDir, id + '.piper.wav');
          const cmd = ['-m', 'piper', '-m', modelFile, '-f', raw, '--length-scale', String(ls), '--noise-scale', String(ns)];
          if (spk !== undefined) cmd.push('-s', String(spk));
          execFileSync(piperPy, cmd.concat(['--', text]), { stdio: 'pipe' });
          execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', raw, '-ar', '44100', '-b:a', '192k', src]);
          fs.unlinkSync(raw);
          if (cacheDir) for (const f of fs.readdirSync(cacheDir)) if (f.startsWith(id + '.') && f.endsWith('.mp3') && f !== path.basename(src)) fs.unlinkSync(path.join(cacheDir, f));
        }
        chain = asmr ? 'highpass=f=120,lowpass=f=7500,equalizer=f=250:t=q:w=1:g=2,aecho=0.8:0.6:40|70:0.18|0.1' : 'highpass=f=80,acompressor=threshold=0.08:ratio=3:attack=5:release=70';
        target = line.targetRmsDb || opts.targetRmsDb || (asmr ? -22 : -17);
      } else {
        const r = rate || '+0%', p = pitch || '+0Hz';
        const hash = crypto.createHash('sha1').update([voice, r, p, text].join('\n')).digest('hex').slice(0, 8);
        src = path.join(cacheDir || outDir, `${id}.${hash}.mp3`);
        if (!fs.existsSync(src) || fs.statSync(src).size < 1500) {
          let ok = false, lastErr = '';
          for (let attempt = 0; attempt < 4 && !ok; attempt++) {
            try {
              execFileSync(edgeBinary(), ['--voice', voice, '--rate=' + r, '--pitch=' + p, '--text', text, '--write-media', src], { stdio: 'pipe' });
              ok = fs.existsSync(src) && fs.statSync(src).size > 1500;
            } catch (e) { lastErr = String(e.stderr || e.message).slice(-300); }
            if (!ok) execFileSync('sleep', ['2']);
          }
          if (!ok) throw new Error(`voice "${voice}" failed for clip "${id}": ${lastErr}`);
          if (cacheDir) for (const f of fs.readdirSync(cacheDir)) if (f.startsWith(id + '.') && f.endsWith('.mp3') && f !== path.basename(src)) fs.unlinkSync(path.join(cacheDir, f));  // drop stale versions of this clip
        }
        chain = POLISH; target = opts.targetRmsDb || -17;
      }
      // Polish for clarity (online voices: cut rumble, add presence and air because the service's 24 kHz / 48 kbps mp3 is dull,
      // compress), then measure the clip and apply the exact gain that brings its average level to the target (so every clip
      // is equally loud), with a limiter catching peaks. Two passes because ffmpeg's loudnorm misbehaves on very short clips.
      const tmp = wav + '.tmp.wav';
      execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', src, '-af', chain, '-ac', '1', '-ar', '44100', '-c:a', 'pcm_s16le', tmp]);
      let rms = -20;
      const err = spawnSyncStderr(ffmpeg, ['-hide_banner', '-i', tmp, '-af', 'astats=metadata=0', '-f', 'null', '-']);
      const m = [...err.matchAll(/RMS level dB:\s*(-?[\d.]+)/g)].pop();
      if (m) rms = parseFloat(m[1]);
      const gain = Math.max(-6, Math.min(14, target - rms));
      execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', tmp, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.85:attack=2:release=20:level=disabled`, '-ac', '1', '-ar', '44100', '-c:a', 'pcm_s16le', wav]);
      fs.unlinkSync(tmp);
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
