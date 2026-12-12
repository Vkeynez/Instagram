import math, os, subprocess, shutil
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
OUT = os.path.dirname(os.path.abspath(__file__))
FR = os.path.join(OUT, "frames")
shutil.rmtree(FR, ignore_errors=True)
os.makedirs(FR)

BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def font(s): return ImageFont.truetype(BOLD, s)

# (duration s, kicker, headline lines, sub line, gradient top, gradient bottom)
SCENES = [
    (2.5, "STOP SCROLLING", ["5 FOCUS HACKS", "THAT ACTUALLY", "WORK"], "(number 3 is free)", (255, 60, 110), (120, 20, 200)),
    (3.0, "HACK 1", ["PHONE IN", "ANOTHER ROOM"], "Out of sight beats willpower", (20, 120, 255), (10, 30, 110)),
    (3.0, "HACK 2", ["WORK IN", "25-MIN SPRINTS"], "5-minute break after each one", (255, 140, 30), (200, 40, 40)),
    (3.0, "HACK 3", ["WRITE THE ONE", "THING FIRST"], "Pick it the night before", (20, 190, 140), (10, 80, 90)),
    (3.0, "HACK 4", ["ONE TAB", "AT A TIME"], "Close the rest. Seriously.", (150, 80, 255), (50, 20, 140)),
    (3.0, "HACK 5", ["WALK BEFORE", "DEEP WORK"], "10 minutes wakes your brain up", (255, 200, 30), (230, 100, 20)),
    (3.0, "SAVE THIS", ["FOLLOW FOR", "MORE TIPS"], "Send it to someone who needs it", (255, 60, 110), (120, 20, 200)),
]

import json
_VO = json.load(open(os.path.join(OUT, "vo", "durs.json")))
SCENES = [(round(0.3 + _VO[i] + 0.4, 2),) + sc[1:] for i, sc in enumerate(SCENES)]

def ease(t):  # easeOutCubic
    t = max(0, min(1, t)); return 1 - (1 - t) ** 3

def gradient(top, bot, shift):
    img = Image.new("RGB", (W, H))
    px = ImageDraw.Draw(img)
    for y in range(H):
        k = y / H
        px.line([(0, y), (W, y)], fill=tuple(int(top[i] * (1 - k) + bot[i] * k) for i in range(3)))
    return img

def centered(d, text, y, f, fill, x_off=0, alpha_img=None):
    bb = d.textbbox((0, 0), text, font=f)
    d.text(((W - (bb[2] - bb[0])) / 2 + x_off - bb[0], y), text, font=f, fill=fill)

total_frames = 0
bg_cache = {}
for si, (dur, kick, lines, sub, top, bot) in enumerate(SCENES):
    n = int(dur * FPS)
    if si not in bg_cache: bg_cache[si] = gradient(top, bot, 0)
    for f in range(n):
        t = f / FPS
        img = bg_cache[si].copy()
        d = ImageDraw.Draw(img, "RGBA")
        # drifting bokeh circles
        for c in range(6):
            cx = (W * (c * 0.23 + 0.1) + 60 * math.sin(t * 0.8 + c)) % W
            cy = (H * (c * 0.17 + 0.05) + 40 * math.cos(t * 0.6 + c * 2) - t * 20) % H
            r = 120 + 40 * c
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, 18))
        # kicker pill
        k_e = ease(t / 0.35)
        kf = font(54)
        bb = d.textbbox((0, 0), kick, font=kf)
        kw = bb[2] - bb[0] + 90
        ky = 380 - (1 - k_e) * 60
        d.rounded_rectangle([(W - kw) / 2, ky, (W + kw) / 2, ky + 100], 50, fill=(255, 255, 255, int(235 * k_e)))
        d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], ky + 20), kick, font=kf, fill=(30, 20, 50, int(255 * k_e)))
        # big headline, staggered slide-in + pop
        big = 150 if si else 130
        size = big
        while size > 60 and max(ImageDraw.Draw(img).textlength(l, font=font(int(size * 1.07))) for l in lines) > 940:
            size -= 4
        hf = font(size)
        y0 = 640
        for li, line in enumerate(lines):
            e = ease((t - 0.15 - li * 0.12) / 0.4)
            pop = 1 + 0.06 * math.sin(min(1, max(0, (t - 0.15 - li * 0.12) / 0.4)) * math.pi)
            lf = font(int(hf.size * pop))
            yy = y0 + li * (hf.size + 30) + (1 - e) * 120
            # shadow
            centered(d, line, yy + 8, lf, (0, 0, 0, int(90 * e)), x_off=(1 - e) * -400)
            centered(d, line, yy, lf, (255, 255, 255, int(255 * e)), x_off=(1 - e) * -400)
        # sub line
        s_e = ease((t - 0.7) / 0.4)
        sf = font(50)
        centered(d, sub, 1330 + (1 - s_e) * 40, sf, (255, 255, 255, int(230 * s_e)))
        # progress bar (reel-long)
        done = sum(s[0] for s in SCENES[:si]) + t
        tot = sum(s[0] for s in SCENES)
        d.rounded_rectangle([90, 1740, W - 90, 1756], 8, fill=(255, 255, 255, 70))
        d.rounded_rectangle([90, 1740, 90 + (W - 180) * done / tot, 1756], 8, fill=(255, 255, 255, 240))
        # step dots
        if 0 < si < len(SCENES) - 1:
            for i in range(5):
                x = W / 2 + (i - 2) * 70
                on = i < si
                d.ellipse([x - 16, 1640 - 16, x + 16, 1640 + 16], fill=(255, 255, 255, 255 if on else 90))
        img.save(os.path.join(FR, f"f{total_frames:05d}.png"))
        total_frames += 1

out = os.path.join(OUT, "focus_hacks_reel_silent.mp4")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", os.path.join(FR, "f%05d.png"),
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", out], check=True)
shutil.rmtree(FR)
print("wrote", out, total_frames, "frames")
