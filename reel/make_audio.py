import numpy as np, wave, os, json

SR = 44100
OUT = os.path.dirname(os.path.abspath(__file__))
VO = json.load(open(os.path.join(OUT, "vo", "durs.json")))
DURS = [round(0.3 + v + 0.4, 2) for v in VO]
STARTS = [sum(DURS[:i]) for i in range(len(DURS))]
TOTAL = sum(DURS)
N = int(SR * TOTAL)
BPM = 128
BEAT = 60 / BPM
rng = np.random.default_rng(11)

def t_arr(d): return np.arange(int(SR * d)) / SR
def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR)
    if i < 0 or i >= len(buf): return
    seg = sig[: len(buf) - i]
    buf[i:i + len(seg)] += seg * gain

music = np.zeros(N)

def kick():
    t = t_arr(0.4)
    f = 45 + 150 * np.exp(-t * 35)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    click = rng.standard_normal(len(t)) * np.exp(-t * 300) * 0.4
    return np.tanh((body + click) * 1.6)

def snare():
    t = t_arr(0.25)
    n = rng.standard_normal(len(t)) * np.exp(-t * 18)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25)
    return (n * 0.8 + tone * 0.5)

def hat(open_=False):
    d = 0.22 if open_ else 0.05
    t = t_arr(d)
    n = np.diff(rng.standard_normal(len(t)), prepend=0)
    return n * np.exp(-t * (16 if open_ else 90)) * 0.5

def saw(freq, d, detune=(0.994, 1.0, 1.006)):
    t = t_arr(d)
    s = np.zeros(len(t))
    for dt in detune:
        ph = (t * freq * dt) % 1.0
        s += 2 * ph - 1
    s /= len(detune)
    return s * np.minimum(1, t / 0.005) * np.exp(-t * 3.5)

def bass(freq, d):
    t = t_arr(d)
    ph = (t * freq) % 1.0
    s = np.tanh(3 * (np.sin(2 * np.pi * freq * t) * 0.8 + (2 * ph - 1) * 0.3))
    return s * np.minimum(1, t / 0.005) * np.exp(-t * 5)

def riser(d):
    t = t_arr(d)
    n = rng.standard_normal(len(t))
    return n * (t / d) ** 2 * 0.5

def impact():
    t = t_arr(0.9)
    f = 70 * np.exp(-t * 3) + 30
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) + rng.standard_normal(len(t)) * np.exp(-t * 6) * 0.25

def pop():
    t = t_arr(0.35)
    n = rng.standard_normal(len(t)) * np.sin(np.pi * np.clip(t / 0.35, 0, 1)) * 0.35
    f = 1100 * np.exp(-t * 13) + 220
    return n + np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) * 0.8

NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
ROOTS = [45, 41, 48, 43]                 # Am F C G
LEAD = [0, 7, 12, 15, 12, 7, 12, 19]    # minor pentatonic-ish riff

side = np.ones(N)  # sidechain pump envelope (kick ducks the pads/lead)
beats = int(TOTAL / BEAT)
for b in range(beats):
    t0 = b * BEAT
    root = ROOTS[(b // 4) % 4]
    place(music, kick(), t0, 1.0)
    # pump: duck pads/lead right after each kick
    i0, i1 = int(t0 * SR), min(N, int((t0 + BEAT * 0.6) * SR))
    k = np.linspace(0, 1, i1 - i0) ** 0.7
    side[i0:i1] = np.minimum(side[i0:i1], 0.25 + 0.75 * k)
    # snare/clap on 2 & 4, 16th hats, open hat on the offbeat
    if b % 2 == 1: place(music, snare(), t0, 0.7)
    for q in range(4): place(music, hat(), t0 + q * BEAT / 4, 0.28 if q % 2 else 0.2)
    place(music, hat(True), t0 + BEAT / 2, 0.35)
    # rolling offbeat bass
    place(music, bass(NOTE(root), BEAT * 0.45), t0 + BEAT / 2, 0.55)
    place(music, bass(NOTE(root - 12 if root > 40 else root), BEAT * 0.4), t0, 0.35)

lead = np.zeros(N)
for b in range(beats * 2):
    t0 = b * BEAT / 2
    root = ROOTS[(b // 8) % 4]
    place(lead, saw(NOTE(root + 24 + LEAD[b % len(LEAD)]), BEAT * 0.5), t0, 0.22)
pad = np.zeros(N)
for bar in range(beats // 4 + 1):
    root = ROOTS[bar % 4]
    for iv in (0, 3, 7):
        place(pad, saw(NOTE(root + 12 + iv), BEAT * 4, (0.99, 1.0, 1.01)) * 0 +
              (np.sin(2 * np.pi * NOTE(root + 12 + iv) * t_arr(BEAT * 4)) * 0.5), bar * BEAT * 4, 0.12)
music += (lead + pad) * side

# hook impact + risers into big moments, pops at scene changes
place(music, impact(), 0.0, 0.9)
for s in STARTS[1:]:
    place(music, pop(), s - 0.04, 0.6)
place(music, riser(1.2), STARTS[-1] - 1.2, 0.5)
place(music, impact(), STARTS[-1], 0.8)

# voiceover track
import wave as W
voice = np.zeros(N)
for i, s in enumerate(STARTS):
    with W.open(os.path.join(OUT, "vo", f"line{i}.wav")) as w:
        sr, raw = w.getframerate(), np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float) / 32768
    if sr != SR:
        raw = np.interp(np.arange(int(len(raw) * SR / sr)) / SR, np.arange(len(raw)) / sr, raw)
    voice_gain = 0.95 / max(0.01, np.max(np.abs(raw)))
    place(voice, raw * voice_gain, s + 0.3, 1.0)

# duck music under the voice (smoothed envelope)
env = np.abs(voice)
win = int(SR * 0.06)
env = np.convolve(env, np.ones(win) / win, mode="same")
duck = 1 - 0.65 * np.clip(env / 0.15, 0, 1)
duck = np.convolve(duck, np.ones(int(SR * 0.05)) / int(SR * 0.05), mode="same")

music = music / np.max(np.abs(music))
mix = music * 0.55 * duck + voice * 1.0
fade = np.minimum(1, (N - np.arange(N)) / (SR * 0.8))
mix = np.tanh(mix * fade * 1.1)
mix = mix / np.max(np.abs(mix)) * 0.92
with W.open(os.path.join(OUT, "reel_audio.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
json.dump({"total": TOTAL, "starts": STARTS}, open(os.path.join(OUT, "timing.json"), "w"))
print("total", TOTAL, STARTS)
