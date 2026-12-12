"""Piper (local, offline) voice samples: same lines as the online samples, plus an ASMR line. Output: piper.html
Run from anywhere:  python3 voice-samples/make_piper_samples.py   (needs canvas/.venv-piper and canvas/piper-voices/*.onnx)"""
import os, subprocess, html, json, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); CANVAS = os.path.join(HERE, '..', 'canvas')
PY = os.path.join(CANVAS, '.venv-piper', 'bin', 'python3'); VOICES = os.path.join(CANVAS, 'piper-voices')
FF = os.path.join(CANVAS, 'node_modules', '@ffmpeg-installer', 'darwin-arm64', 'ffmpeg')
OUT = os.path.join(HERE, 'piper-mp3'); os.makedirs(OUT, exist_ok=True)
LINES = {
 'horror': ('Horror story', "I live alone. But every night at three A M... something knocks. And last night, it knocked from inside the wardrobe.", 1.12, 0.667),
 'kids': ('Kids', "Let's count to five, with the blob! One! One sunny sun! Two! Two bouncy balloons!", 0.95, 0.667),
 'explainer': ('Explainer', "Ever feel worse after hitting snooze? Waking in the middle of a sleep cycle can leave you groggy. Scientists call it sleep inertia.", 1.0, 0.667),
 'asmr': ('ASMR (slow and soft)', "Hi... it's okay. Let's slow down together. Take a gentle breath in... and let it go. Listen to the soft rain... and let your shoulders drop.", 1.3, 0.35),
}
# (model, label, speakers or None, lines)
V = [
 ('en_US-ryan-high', 'Ryan high (US male; the voice the focus-hacks reel uses)', None),
 ('en_US-lessac-high', 'Lessac high (US female, very clear, a Piper classic)', None),
 ('en_US-ljspeech-high', 'LJSpeech high (US female, the most widely used research voice)', None),
 ('en_US-amy-medium', 'Amy (US female, warm)', None),
 ('en_US-kristin-medium', 'Kristin (US female, soft)', None),
 ('en_US-hfc_female-medium', 'HFC female (US female, bright)', None),
 ('en_US-joe-medium', 'Joe (US male)', None),
 ('en_GB-alan-medium', 'Alan (UK male)', None),
 ('en_GB-northern_english_male-medium', 'Northern English male (UK)', None),
 ('en_GB-jenny_dioco-medium', 'Jenny (UK female)', None),
 ('en_GB-cori-high', 'Cori high (UK female, gentle)', None),
 ('en_GB-alba-medium', 'Alba (Scottish female)', None),
 ('en_GB-vctk-medium', 'VCTK (UK, 109 speakers)', [3, 11, 24, 47, 70]),
 ('en_US-libritts_r-medium', 'LibriTTS-R (US, 904 speakers)', [5, 40, 120, 300, 600]),
]
rows = {k: [] for k in LINES}
def say(model, spk, text, ls, ns, out_mp3, soft=False):
    wav = out_mp3[:-4] + '.wav'
    cmd = [PY, '-m', 'piper', '-m', os.path.join(VOICES, model + '.onnx'), '-f', wav, '--length-scale', str(ls), '--noise-scale', str(ns)]
    if spk is not None: cmd += ['-s', str(spk)]
    subprocess.run(cmd + ['--', text], check=True, capture_output=True)
    af = 'highpass=f=80,loudnorm=I=-18:TP=-2:LRA=7'
    if soft: af = 'highpass=f=120,lowpass=f=7500,equalizer=f=250:t=q:w=1:g=2,aecho=0.8:0.6:40|70:0.18|0.1,volume=-3dB,loudnorm=I=-22:TP=-3:LRA=7'
    subprocess.run([FF, '-y', '-loglevel', 'error', '-i', wav, '-af', af, '-ar', '44100', out_mp3], check=True)
    os.remove(wav)
for model, label, spks in V:
    for k, (title, text, ls, ns) in LINES.items():
        for spk in (spks or [None]):
            name = f"{k}_{model}" + (f"_s{spk}" if spk is not None else '') + '.mp3'
            try:
                say(model, spk, text, ls, ns, os.path.join(OUT, name))
                rows[k].append((label + (f' speaker {spk}' if spk is not None else ''), 'piper-mp3/' + name))
            except Exception as e:
                print('FAILED', name, str(getattr(e, 'stderr', e))[-200:])
# ASMR-processed versions (hushed: low-passed, a little room echo, quieter) for a few voices
for model, spk in [('en_US-lessac-high', None), ('en_US-kristin-medium', None), ('en_GB-cori-high', None), ('en_GB-alba-medium', None), ('en_US-ljspeech-high', None)]:
    name = f"asmr_soft_{model}.mp3"; title, text, ls, ns = LINES['asmr']
    say(model, spk, text, 1.4, 0.3, os.path.join(OUT, name), soft=True)
    rows['asmr'].append((f'{model} + soft ASMR processing (hushed, slight room echo)', 'piper-mp3/' + name))
# reference: current online voices
ref = {'horror': ('Reference: online neural Christopher (current horror voice)', 'mp3/horror_US-Christopher.mp3'), 'explainer': ('Reference: online neural Aria (current explainer voice)', 'mp3/explainer_US-Aria.mp3'), 'kids': ('Reference: online neural Ana (current kids voice)', 'mp3/kids_US-Ana.mp3')}
for k, (lab, f) in ref.items():
    if os.path.exists(os.path.join(HERE, f)): rows[k].insert(0, (lab, f))
h = ['<!doctype html><meta charset=utf-8><title>Piper voice samples</title><style>body{font-family:system-ui;max-width:900px;margin:30px auto;padding:0 16px;background:#17141f;color:#eee}h1,h2{color:#FFD23F}.r{display:flex;align-items:center;gap:14px;padding:8px 0;border-bottom:1px solid #333}.r span{flex:1;font-size:14px}audio{height:36px}.ref span{color:#8CFFB5}p.q{background:#2a2140;padding:12px;border-radius:10px;color:#cfc8ff}</style><h1>Piper voices (local, offline)</h1><p>Same lines in every voice. Green rows are the current online voices, for comparison. Tell me your favourites.</p>']
for k, (title, text, ls, ns) in LINES.items():
    h.append(f'<h2>{title}</h2><p class=q>{html.escape(text)}</p>')
    for lab, f in rows[k]:
        h.append(f'<div class="r {"ref" if lab.startswith("Reference") else ""}"><span>{html.escape(lab)}</span><audio controls preload=none src="{f}"></audio></div>')
open(os.path.join(HERE, 'piper.html'), 'w').write('\n'.join(h)); print(sum(len(v) for v in rows.values()), 'clips')
