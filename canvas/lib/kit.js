// kit.js: shared animation kit for canvas reels.
// Load it with plain script tags AFTER <canvas id="c" width="1080" height="1920">:
//   <script src="../../lib/font-fallback.js"></script>
//   <script src="../../lib/kit.js"></script>
// It gives a reel: the canvas globals (W, H, FPS, ctx), easing + drawing helpers, sticker-style text,
// the mascot (drawBlob), the bedroom set, and startReel(SCENES, DURATION), which defines window.renderFrame(t).
// Everything is a deterministic function of time t (seconds). No Date.now(), no Math.random(): use rnd(seed).
// See docs/animation_style_guide.md for the settings and how to use each piece.

'use strict';
const W = 1080, H = 1920, FPS = 30;
const cv = document.getElementById('c');
let ctx = cv.getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H;
const offCtx = off.getContext('2d');
// Font stack: Arial Rounded on macOS; "Kit Rounded" is the bundled Fredoka Bold (lib/font-fallback.js) for everywhere else.
// Add ?fallbackfont to the page URL (or --fallback-font to render.js) to force the bundled font and see what other machines get.
const FORCE_FALLBACK_FONT = new URLSearchParams(location.search).has('fallbackfont');
const FONT = (FORCE_FALLBACK_FONT ? '' : '"Arial Rounded MT Bold","Arial Rounded MT",') + '"Kit Rounded","Helvetica Neue",Arial,sans-serif';
const fontsReady = (async () => {
  if (!window.KIT_FALLBACK_FONT) return;
  try { const f = new FontFace('Kit Rounded', `url(${window.KIT_FALLBACK_FONT})`); await f.load(); document.fonts.add(f); }
  catch (e) { console.warn('kit: fallback font failed to load', e); }
})();
const INK = '#2a2140';


/* ---------- math ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const eOut = t => 1 - Math.pow(1 - t, 3);
const eIn = t => t * t * t;
const eInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const pop = (lt, t0, d = 0.3) => eBack(prog(lt, t0, t0 + d));
const rnd = seed => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
function mix(c1, c2, t) { const a = hex(c1), b = hex(c2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`; }

/* ---------- drawing helpers ---------- */
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function fillStroke(fill, lw = 7) { ctx.fillStyle = fill; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); } }
function setFont(size) { ctx.font = `${size}px ${FONT}`; }
function wrap(text, size, maxW) {
  setFont(size);
  const out = [];
  for (const para of text.split('\n')) {
    let cur = '';
    for (const w of para.split(' ')) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && cur) { out.push(cur); cur = w; } else cur = test;
    }
    out.push(cur);
  }
  return out;
}
function pill(text, cx, cy, o = {}) {
  const { size = 58, maxW = 820, bg = '#fff', fg = INK, scale = 1, rot = 0, padX = 38, padY = 26, lw = 7, shadow = 10, radius = 36 } = o;
  if (scale <= 0.01) return;
  const lines = wrap(text, size, maxW);
  const lh = size * 1.22;
  setFont(size);
  const tw = Math.max(...lines.map(l => ctx.measureText(l).width));
  const w = tw + padX * 2, h = lines.length * lh + padY * 2 - (lh - size);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(scale, scale);
  ctx.fillStyle = INK; rr(-w / 2, -h / 2 + shadow, w, h, radius); ctx.fill();
  rr(-w / 2, -h / 2, w, h, radius); fillStroke(bg, lw);
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, 0, -h / 2 + padY + size * 0.52 + i * lh));
  ctx.restore();
}
function bigText(text, cx, cy, o = {}) {
  const { size = 120, fill = '#fff', stroke = INK, lw = 20, scale = 1, rot = 0, shadow = 12, fitW = null } = o;
  if (scale <= 0.01) return;
  let sz = size; setFont(sz);
  if (fitW) { sz = size * Math.min(1, fitW / ctx.measureText(text).width); setFont(sz); }
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(scale, scale);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.fillStyle = stroke;
  ctx.strokeText(text, 0, shadow); ctx.fillText(text, 0, shadow);
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = fill; ctx.fillText(text, 0, 0);
  ctx.restore();
}
function emoji(ch, x, y, size, rot = 0, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot);
  ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
  ctx.fillText(ch, 0, 0); ctx.restore();
}
function star4(x, y, r, rot, fill, alpha = 1) {
  if (r <= 0 || alpha <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = alpha;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rad = i % 2 ? r * 0.36 : r; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
}
function limb(x1, y1, x2, y2, w, color, cx = null, cy = null) {
  ctx.lineCap = 'round';
  for (const [lw, col] of [[w + 14, INK], [w, color]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, y1);
    if (cx === null) ctx.lineTo(x2, y2); else ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();
  }
}
function shadowBlob(x, y, w, alpha = 0.22) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.16, 0, 0, 7); ctx.fill(); ctx.restore();
}
function bubble(full, shown, x, yBottom, w, o = {}) {
  const { size = 50, tail = [x + w * 0.8, yBottom + 60], scale = 1, bg = '#fff' } = o;
  if (scale <= 0.01) return;
  const lines = wrap(full, size, w - 76);
  const lh = size * 1.26, h = lines.length * lh + 52, top = yBottom - h;
  const tx = clamp(tail[0], x + 80, x + w - 80);
  const rect = () => { ctx.beginPath(); ctx.roundRect(x, top, w, h, 40); };
  const tri = () => { ctx.beginPath(); ctx.moveTo(tx - 36, yBottom - 8); ctx.lineTo(tx + 36, yBottom - 8); ctx.lineTo(tail[0], tail[1]); ctx.closePath(); };
  ctx.save();
  ctx.translate(tail[0], tail[1]); ctx.scale(scale, scale); ctx.translate(-tail[0], -tail[1]);
  ctx.lineJoin = 'round';
  ctx.save(); ctx.translate(0, 10); ctx.fillStyle = INK; rect(); ctx.fill(); tri(); ctx.fill(); ctx.restore();
  ctx.lineWidth = 14; ctx.strokeStyle = INK; rect(); ctx.stroke(); tri(); ctx.stroke();
  ctx.fillStyle = bg; rect(); ctx.fill(); tri(); ctx.fill();
  setFont(size); ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  let count = 0;
  lines.forEach((l, i) => {
    const vis = [];
    for (const wd of l.split(' ')) { if (count < shown) vis.push(wd); count++; }
    ctx.fillText(vis.join(' '), x + 38, top + 26 + lh * i + lh / 2);
  });
  ctx.restore();
}
function vignette(a = 0.4) {
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1150);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

/* ---------- the mascot ---------- */
function bodyPath() {
  ctx.beginPath();
  ctx.moveTo(-150, 0);
  ctx.bezierCurveTo(-196, -120, -150, -300, 0, -300);
  ctx.bezierCurveTo(150, -300, 196, -120, 150, 0);
  ctx.quadraticCurveTo(0, 34, -150, 0);
  ctx.closePath();
}
function drawEye(ex, ey, type, lx, ly, color) {
  ctx.lineCap = 'round';
  if (type === 'open' || type === 'tired') {
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ex + lx, ey + ly, 19, 25, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + lx - 6, ey + ly - 9, 7, 0, 7); ctx.fill();
    if (type === 'tired') {
      ctx.fillStyle = color; ctx.fillRect(ex - 30, ey - 34, 60, 36 + ly * 0.4);
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(ex - 25, ey + 2 + ly * 0.4); ctx.lineTo(ex + 25, ey + 2 + ly * 0.4); ctx.stroke();
      ctx.strokeStyle = 'rgba(90,70,150,0.55)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(ex - 20, ey + 34); ctx.quadraticCurveTo(ex, ey + 46, ex + 20, ey + 34); ctx.stroke();
    }
  } else if (type === 'sparkle') {
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ex, ey, 27, 32, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex - 9, ey - 12, 11, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + 10, ey + 11, 5.5, 0, 7); ctx.fill();
    star4(ex + 4, ey - 2, 9, 0.4, '#FFE27A');
  } else if (type === 'happy') {
    ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(ex - 23, ey + 9); ctx.quadraticCurveTo(ex, ey - 26, ex + 23, ey + 9); ctx.stroke();
  } else if (type === 'calm') {
    ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(ex - 23, ey - 4); ctx.quadraticCurveTo(ex, ey + 20, ex + 23, ey - 4); ctx.stroke();
  } else if (type === 'wide') {
    ctx.beginPath(); ctx.arc(ex, ey, 30, 0, 7); fillStroke('#fff', 6);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + lx, ey + ly, 9, 0, 7); ctx.fill();
  }
}
function drawMouth(type) {
  ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
  if (type === 'smile') { ctx.beginPath(); ctx.moveTo(-22, -126); ctx.quadraticCurveTo(0, -100, 22, -126); ctx.stroke(); }
  else if (type === 'open') {
    ctx.beginPath(); ctx.moveTo(-30, -132); ctx.quadraticCurveTo(0, -138, 30, -132); ctx.bezierCurveTo(30, -82, -30, -82, -30, -132); ctx.closePath();
    fillStroke('#5a1f3a', 6);
    ctx.save(); ctx.clip(); ctx.fillStyle = '#FF7A93'; ctx.beginPath(); ctx.ellipse(0, -92, 18, 12, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  else if (type === 'flat') { ctx.beginPath(); ctx.moveTo(-17, -118); ctx.lineTo(17, -118); ctx.stroke(); }
  else if (type === 'frown') { ctx.beginPath(); ctx.moveTo(-20, -110); ctx.quadraticCurveTo(0, -130, 20, -110); ctx.stroke(); }
  else if (type === 'o') { ctx.fillStyle = '#5a1f3a'; ctx.beginPath(); ctx.ellipse(0, -116, 11, 13, 0, 0, 7); ctx.fill(); }
  else if (type === 'wavy') { ctx.beginPath(); ctx.moveTo(-26, -116); ctx.bezierCurveTo(-16, -128, -8, -104, 0, -116); ctx.bezierCurveTo(8, -128, 16, -104, 26, -116); ctx.stroke(); }
}
function drawBlob(o) {
  const { x, y, s = 1, sx = 1, sy = 1, rot = 0, color = '#7FE0C3', shade = '#58C4A5', belly = '#C2F5E4',
    eyes = 'open', mouth = 'smile', lookX = 0, lookY = 0, armL = -0.9, armR = -0.9, armLen = 72, arms = true,
    legs = true, legPhase = null, sit = false, sprout = 0, blush = 0.55, headband = false, flap = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sx, s * sy);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (legs) for (const sd of [-1, 1]) {
    let lift = 0, fwd = 0;
    if (legPhase !== null) { const ph = legPhase + (sd > 0 ? Math.PI : 0); lift = Math.max(0, Math.sin(ph)) * 30; fwd = Math.cos(ph) * 26; }
    limb(sd * 62, -24, sd * 62 + fwd, 26 - lift, 46, color);
  }
  if (arms) {
    limb(-134, -150, -134 - Math.cos(armL) * armLen, -150 - Math.sin(armL) * armLen, 40, color);
    limb(134, -150, 134 + Math.cos(armR) * armLen, -150 - Math.sin(armR) * armLen, 40, color);
  }
  // body
  bodyPath(); ctx.fillStyle = shade; ctx.fill();
  ctx.save(); bodyPath(); ctx.clip();
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(-14, -176, 168, 156, 0, 0, 7); ctx.fill();
  ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(0, -72, 92, 64, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-82, -236, 30, 16, -0.7, 0, 7); ctx.fill();
  if (headband) {
    ctx.fillStyle = '#FF4D5E'; ctx.fillRect(-200, -268, 400, 40);
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-200, -268); ctx.lineTo(200, -268); ctx.moveTo(-200, -228); ctx.lineTo(200, -228); ctx.stroke();
  }
  ctx.restore();
  bodyPath(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  if (headband) {
    const f = Math.sin(flap) * 14;
    limb(-128, -246, -214, -262 + f, 16, '#FF4D5E', -170, -280 + f * 0.5);
    limb(-128, -244, -206, -214 - f, 16, '#FF4D5E', -168, -214 - f * 0.4);
  }
  if (sit) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 62, -6, 46, 24, sd * 0.2, 0, 7); fillStroke(color, 7); }
  // face
  if (blush > 0) {
    ctx.fillStyle = `rgba(255,110,150,${blush})`;
    ctx.beginPath(); ctx.ellipse(-100, -132, 25, 14, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(100, -132, 25, 14, 0, 0, 7); ctx.fill();
  }
  drawEye(-58, -176, eyes, lookX, lookY, color);
  drawEye(58, -176, eyes, lookX, lookY, color);
  drawMouth(mouth);
  // sprout
  ctx.save(); ctx.translate(0, -297); ctx.rotate(sprout);
  ctx.strokeStyle = INK; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(5, -28, 0, -50); ctx.stroke();
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.translate(sd * 28, -62); ctx.rotate(sd * 0.5);
    ctx.beginPath(); ctx.ellipse(0, 0, 32, 16, 0, 0, 7); fillStroke('#5AD06E', 7); ctx.restore();
  }
  ctx.strokeStyle = '#3FAE58'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(5, -28, 0, -50); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

/* ---------- sets ---------- */
const FLOOR = 1385, BX = 120, BY = 1300, BW = 820;
const ROOM = {
  night:   { w1: '#1d1848', w2: '#3d2f7d', fl: '#171233', base: '#2f2668', frame: '#6c5cc0', wood: '#5a48aa', mat: '#cfc8ff', pil: '#f1eeff', blk: '#E66BA5', fold: '#FF9CC8', rug: '#4a3c96', rug2: '#6c5cc0' },
  morning: { w1: '#FFC7B0', w2: '#FFF0D0', fl: '#E7A277', base: '#FFF7E8', frame: '#FFFFFF', wood: '#C98B5E', mat: '#FFFFFF', pil: '#FFFFFF', blk: '#FF8FB1', fold: '#FFC6D8', rug: '#8ADBC0', rug2: '#C2F5E4' },
  dull:    { w1: '#50546a', w2: '#6a6e86', fl: '#3b3e50', base: '#7b7f97', frame: '#9a9eb6', wood: '#6f5d58', mat: '#c6c7d6', pil: '#dddde8', blk: '#7b83b8', fold: '#9da4d0', rug: '#5a5e78', rug2: '#74789a' },
};
function bgRoom(mode, o = {}) {
  const P = ROOM[mode], wx = o.winX ?? 690, wy = 650, ww = 290, wh = 330;
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, P.w1); g.addColorStop(1, P.w2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, FLOOR);
  ctx.fillStyle = 'rgba(255,255,255,0.04)'; for (let x = 0; x < W; x += 120) ctx.fillRect(x, 0, 60, FLOOR);
  ctx.fillStyle = P.fl; ctx.fillRect(0, FLOOR, W, H - FLOOR);
  ctx.fillStyle = P.base; ctx.fillRect(0, FLOOR - 16, W, 16);
  ctx.fillStyle = INK; ctx.fillRect(0, FLOOR - 3, W, 6);
  if (o.rug !== false) { ctx.beginPath(); ctx.ellipse(W / 2, 1478, 470, 74, 0, 0, 7); fillStroke(P.rug, 7); ctx.beginPath(); ctx.ellipse(W / 2, 1478, 400, 52, 0, 0, 7); ctx.strokeStyle = P.rug2; ctx.lineWidth = 10; ctx.stroke(); }
  // window
  rr(wx - 16, wy - 16, ww + 32, wh + 32, 20); fillStroke(P.frame, 7);
  ctx.save(); rr(wx, wy, ww, wh, 8); ctx.clip();
  if (mode === 'night') {
    ctx.fillStyle = '#0c0f33'; ctx.fillRect(wx, wy, ww, wh);
    for (let i = 0; i < 9; i++) star4(wx + rnd(i + 1) * ww, wy + rnd(i + 20) * wh, 7 + rnd(i + 40) * 8, 0, '#fff', 0.45 + 0.55 * Math.abs(Math.sin((o.t || 0) * 2.4 + i * 1.7)));
    ctx.fillStyle = '#FFE9A8'; ctx.beginPath(); ctx.arc(wx + ww * 0.62, wy + wh * 0.34, 50, 0, 7); ctx.fill();
    ctx.fillStyle = '#0c0f33'; ctx.beginPath(); ctx.arc(wx + ww * 0.62 - 22, wy + wh * 0.34 - 12, 44, 0, 7); ctx.fill();
  } else if (mode === 'morning') {
    const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, '#8FD3FF'); sg.addColorStop(1, '#FFE9A8');
    ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
    const sy = wy + wh * 0.72 - (o.rise || 0) * 70;
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(wx + ww / 2, sy, 110, 0, 7); ctx.fill();
    ctx.fillStyle = '#FFD23F'; ctx.beginPath(); ctx.arc(wx + ww / 2, sy, 72, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = o.slit || '#7f93bd'; ctx.fillRect(wx, wy, ww, wh);
  }
  ctx.restore();
  if (mode !== 'dull') {
    ctx.strokeStyle = P.frame; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
  } else {
    const gap = o.gap ?? 16, cw = ww / 2 - gap / 2;
    for (const sd of [0, 1]) {
      const cx0 = sd ? wx + ww - cw : wx;
      ctx.fillStyle = '#474b63'; ctx.fillRect(cx0, wy, cw, wh);
      ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 6;
      for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx0 + cw * k / 4, wy); ctx.lineTo(cx0 + cw * k / 4, wy + wh); ctx.stroke(); }
    }
  }
  rr(wx, wy, ww, wh, 8); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  rr(wx - 34, wy + wh + 16, ww + 68, 24, 10); fillStroke(P.frame, 7);
  if (mode === 'morning') {
    ctx.fillStyle = 'rgba(255,255,225,0.28)'; ctx.beginPath();
    ctx.moveTo(wx, wy); ctx.lineTo(wx + ww, wy); ctx.lineTo(wx + ww - 300, H); ctx.lineTo(wx - 760, H); ctx.closePath(); ctx.fill();
  }
}
function bedBack(mode) {
  const P = ROOM[mode];
  rr(BX - 14, BY - 240, 74, 350, 32); fillStroke(P.wood);
  rr(BX + 30, BY - 70, BW - 60, 120, 30); fillStroke(P.mat);
  ctx.save(); ctx.translate(BX + 170, BY - 92); ctx.rotate(-0.07); rr(-120, -44, 240, 88, 42); fillStroke(P.pil); ctx.restore();
}
function bedFront(mode, hump = 0) {
  const P = ROOM[mode];
  const top = BY - 100, x0 = lerp(BX + 300, BX + 492, hump), x1 = BX + BW - 52, hTop = lerp(top, BY - 312, hump), xh = BX + 610;
  ctx.beginPath();
  ctx.moveTo(x0, BY + 30); ctx.lineTo(x0, hTop + 40); ctx.quadraticCurveTo(x0, hTop, x0 + 40, hTop);
  ctx.lineTo(xh - 40, hTop); ctx.bezierCurveTo(xh + 40, hTop, xh + 40, top, xh + 140, top);
  ctx.lineTo(x1 - 30, top); ctx.quadraticCurveTo(x1, top, x1, top + 30); ctx.lineTo(x1, BY + 30); ctx.closePath();
  fillStroke(P.blk);
  ctx.save(); ctx.clip(); ctx.fillStyle = P.fold; ctx.fillRect(x0, hTop - 10, 46, 500); ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + 46, hTop + 4); ctx.lineTo(x0 + 46, BY + 26); ctx.stroke();
  rr(BX + BW - 60, BY - 130, 74, 240, 30); fillStroke(P.wood);
  rr(BX, BY + 22, BW, 74, 24); fillStroke(P.wood);
  rr(BX + 30, BY + 90, 44, 44, 10); fillStroke(P.wood);
  rr(BX + BW - 74, BY + 90, 44, 44, 10); fillStroke(P.wood);
}
const caption = (text, lt, t0 = 0.1, o = {}) => pill(text, W / 2, 478, Object.assign({ size: 54, maxW: 930, padX: 34, scale: pop(lt, t0, 0.28) }, o));

/* ---------- timeline runner ---------- */
// SC: [{ a: startSec, b: endSec, f: sceneFn(localTime), tr: 'push'|'circle'|'up'|'fade' (transition in, optional), td: transitionSec }]
function startReel(SC, DUR) {
  function drawScene(i, lt) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); SC[i].f(lt); ctx.restore(); }
  window.renderFrame = function (t) {
    t = clamp(t, 0, DUR - 1e-4);
    const i = SC.findIndex(s => t >= s.a && t < s.b), sc = SC[i], lt = t - sc.a;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
    const td = sc.td || 0.22;
    if (i > 0 && sc.tr && lt < td) {
      const p = SC[i - 1], plt = p.b - p.a + lt, e = eInOut(lt / td);
      if (sc.tr === 'push') {
        ctx.save(); ctx.translate(-W * e, 0); drawScene(i - 1, plt); ctx.restore();
        ctx.save(); ctx.translate(W * (1 - e), 0); drawScene(i, lt); ctx.restore();
      } else if (sc.tr === 'circle') {
        drawScene(i - 1, plt);
        ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H / 2, eOut(lt / td) * 1150, 0, 7); ctx.clip(); sc.f(lt); ctx.restore();
      } else if (sc.tr === 'up') {
        drawScene(i, lt);
        ctx.save(); ctx.translate(0, -H * e); drawScene(i - 1, plt); ctx.restore();
      } else if (sc.tr === 'fade') {
        drawScene(i - 1, plt);
        const save = ctx; ctx = offCtx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; sc.f(lt); ctx = save;
        ctx.globalAlpha = e; ctx.drawImage(off, 0, 0); ctx.globalAlpha = 1;
      }
    } else drawScene(i, lt);
  };
  window.REEL = { W, H, FPS, DUR, ready: false };
  fontsReady.then(() => {
    window.REEL.ready = true;   // render.js waits for this before capturing frames
    // live preview when opened directly in a browser
    if (!navigator.webdriver) {
      const t0 = performance.now();
      (function loop() { renderFrame(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); })();
    } else renderFrame(0);
  });
}
