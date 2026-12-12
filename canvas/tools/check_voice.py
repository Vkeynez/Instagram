"""check_voice.py: hear-check for voiceover clips, by speech-to-text (Claude cannot listen to audio).

Transcribes every clip in <reel folder>/out/vo/*.wav with Whisper (faster-whisper, runs on the CPU) and prints what
the recogniser heard, with low-confidence words marked [?word 0.42]. If a name comes back garbled or flagged, the
voice is probably saying it wrongly: respell it in the narration text (TTS spelling, not on-screen spelling) and retry.

  ./.venv-tts/bin/pip install faster-whisper        (once; the model downloads on first use, about 460 MB for small)
  ./.venv-tts/bin/python tools/check_voice.py reels/<name> [--lang en|ta] [--model small|medium]

A clean transcript is good evidence the words are intelligible; it is not proof the accent or stress is natural.
"""
import argparse, glob, json, os, sys

ap = argparse.ArgumentParser()
ap.add_argument('reel')
ap.add_argument('--lang', default='en')
ap.add_argument('--model', default='small')
ap.add_argument('--prompt', default='', help='optional hint words (names) to bias the recogniser; leave empty for a strict check')
a = ap.parse_args()

import subprocess, numpy as np
from faster_whisper import WhisperModel

def load16k(path):
    # decode with the repo's bundled ffmpeg (avoids PyAV version issues): mono float32 at 16 kHz
    ff = subprocess.run(['node', '-e', "console.log(require('@ffmpeg-installer/ffmpeg').path)"], capture_output=True, text=True,
                        cwd=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).stdout.strip() or 'ffmpeg'
    raw = subprocess.run([ff, '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
model = WhisperModel(a.model, device='cpu', compute_type='int8')
clips = sorted(glob.glob(os.path.join(a.reel, 'out', 'vo', '*.wav')))
if not clips:
    sys.exit('no clips in ' + os.path.join(a.reel, 'out', 'vo') + ' (run voice.js first)')
report = {}
for c in clips:
    segs, _ = model.transcribe(load16k(c), language=a.lang, word_timestamps=True, beam_size=5, initial_prompt=a.prompt or None)
    words = [w for s in segs for w in s.words]
    shown = ' '.join(w.word.strip() if w.probability >= 0.6 else '[?%s %.2f]' % (w.word.strip(), w.probability) for w in words)
    cid = os.path.splitext(os.path.basename(c))[0]
    report[cid] = shown
    print('%-10s %s' % (cid, shown))
json.dump(report, open(os.path.join(a.reel, 'out', 'vo', 'heard.json'), 'w'), ensure_ascii=False, indent=1)
