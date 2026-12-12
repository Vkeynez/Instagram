"""Generate one voiceover clip per scene with Piper TTS and record their durations.

Setup (once):
    python3 -m venv .tts_env && .tts_env/bin/pip install piper-tts
    mkdir -p voices && cd voices
    curl -LO https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/high/en_US-ryan-high.onnx
    curl -LO https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/high/en_US-ryan-high.onnx.json

Override locations with PIPER_PYTHON and PIPER_MODEL if needed.
"""
import json, os, subprocess, sys, wave

HERE = os.path.dirname(os.path.abspath(__file__))
PY = os.environ.get("PIPER_PYTHON", os.path.join(HERE, "..", ".tts_env", "bin", "python3"))
MODEL = os.environ.get("PIPER_MODEL", os.path.join(HERE, "..", "voices", "en_US-ryan-high.onnx"))
VO = os.path.join(HERE, "vo")
os.makedirs(VO, exist_ok=True)

# Keep in sync with SCENES in make_reel.py (what is shown on screen is what is read aloud).
LINES = [
    "Stop scrolling! Five focus hacks that actually work. Number three is free.",
    "Hack one. Phone in another room. Out of sight beats willpower.",
    "Hack two. Work in twenty five minute sprints. Five minute break after each one.",
    "Hack three. Write the one thing first. Pick it the night before.",
    "Hack four. One tab at a time. Close the rest. Seriously.",
    "Hack five. Walk before deep work. Ten minutes wakes your brain up.",
    "Save this! Follow for more tips. Send it to someone who needs it.",
]

durs = []
for i, text in enumerate(LINES):
    out = os.path.join(VO, f"line{i}.wav")
    subprocess.run([PY, "-m", "piper", "-m", MODEL, "-f", out, "--length-scale", "0.88", "--", text], check=True)
    with wave.open(out) as w:
        durs.append(w.getnframes() / w.getframerate())
print(durs)
json.dump(durs, open(os.path.join(VO, "durs.json"), "w"))
