// karaoke.js: word-synced captions that show EXACTLY the words the voice is saying, highlighted word by word.
//
// Load after kit.js (and after font-tamil.js for Tamil), then the reel's own word timings:
//   <script src="../../lib/karaoke.js"></script>
//   <script src="words.js"></script>     written by tools/word_times.py (sets window.VO_WORDS); rerun it after ANY voice change
//
// In a scene function f(lt), for the line whose clip starts 0.3 s into the scene:
//   sayCaption(lt, 'hook', 0.3, { y: 1270, until: sceneLen - 0.1 });
// The caption pops in just before the first word, highlights each word as it is spoken and fades out 0.35 s after the
// last word (or before `until`). Nothing is timed by hand. The words are voice.js `text` (the on-screen spelling), not
// the respelled `say`, so captions always read correctly even where the voice needed a phonetic spelling.
//
// Options (all optional):
//   x, y       centre of the card (default 540, 1270). The card is kept inside y 300-1450 (Reels interface bands).
//   size       font px (default 60). Shrinks (down to minSize, default 46) to fit maxRows rows, then splits into pages.
//   maxW       text width (default 900)   maxRows rows per page (default 3)   lineH row height factor (1.25; Tamil 1.45)
//   style      'pill'    white card, INK outline and drop shadow, INK words, marker box behind the spoken word (default)
//              'outline' white words with a thick INK outline, no card (busy, bright scenes)
//              'glass'   dark translucent card with a gold edge, warm white words, the spoken word glows (night, devotional)
//   accent     colour of the word being spoken (pill: the marker box; outline and glass: the word itself)
//   font       CSS family list (default FONT; for Tamil use '"Kit Tamil", ' + FONT)
//   mode       'highlight' (default) the whole line (page) is shown, upcoming words dimmed, the spoken word highlighted
//              'reveal'    words pop in one by one as they are spoken (the layout is fixed, so nothing jumps)
//   preview    true: show the full line before the clip starts (use on the hook so it reads at frame 0)
//   hold       seconds the line stays after its last word (default 0.35)
//   until      time (same clock as t) by which the caption is fully gone, so it never doubles up in a cross-fade
//   alpha      opacity multiplier (scene fades)
// Returns the card rectangle { x, y, w, h } (top-left based) or null when nothing was drawn.
//
// Timing helpers (seconds from the start of the clip; add the clip start to get scene time):
//   sayAt('hook', 'trillion')  start of the first word containing "trillion" (case and punctuation ignored), or null
//   sayEnd('hook')             end of the last word         sayWords('hook')  [[word, start, end], ...]
// Use sayAt to land visuals on the word that names them, e.g. start a counter at 0.3 + sayAt('trees', 'three').
'use strict';
const KARAOKE = { warned: {}, cache: {} };

function kLine(id, o) {
  const L = window.VO_WORDS && window.VO_WORDS.lines && window.VO_WORDS.lines[id];
  if (L) return L;
  if (o && o.text && o.dur) {   // fallback without words.js: spread the words over the clip by letter count
    const ws = o.text.split(/\s+/).filter(Boolean), tot = ws.reduce((s, w) => s + w.length + 1, 0);
    let acc = 0;
    return { show: o.text, dur: o.dur, words: ws.map(w => { const s = acc / tot * o.dur; acc += w.length + 1; return [w, s, acc / tot * o.dur]; }) };
  }
  if (!KARAOKE.warned[id]) { KARAOKE.warned[id] = 1; console.warn('karaoke: no word timings for "' + id + '": run tools/word_times.py'); }
  return null;
}
const kNorm = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '');
function sayWords(id) { const L = kLine(id); return L ? L.words : []; }
function sayEnd(id) { const w = sayWords(id); return w.length ? w[w.length - 1][2] : 0; }
function sayAt(id, word) {
  const k = kNorm(word);
  for (const w of sayWords(id)) if (kNorm(w[0]).includes(k)) return w[1];
  if (!KARAOKE.warned[id + '|' + word]) { KARAOKE.warned[id + '|' + word] = 1; console.warn('karaoke: "' + word + '" not in line "' + id + '"'); }
  return null;
}

// rows of word indexes that fit maxW; shrinks the size to fit maxRows, then balances the rows over pages
function kLayout(key, words, o) {
  const c = KARAOKE.cache[key];
  if (c) return c;
  let size = o.size;
  const measure = sz => {
    ctx.font = sz + 'px ' + o.font;
    const space = ctx.measureText(' ').width, ws = words.map(w => ctx.measureText(w[0]).width), rows = [];
    let cur = [], cw = 0;
    ws.forEach((w, i) => {
      if (cur.length && cw + space + w > o.maxW) { rows.push({ idx: cur, w: cw }); cur = []; cw = 0; }
      cw += (cur.length ? space : 0) + w; cur.push(i);
    });
    if (cur.length) rows.push({ idx: cur, w: cw });
    return { size: sz, space, ws, rows, widest: Math.max(...ws) };
  };
  let m = measure(size);
  while ((m.rows.length > o.maxRows || m.widest > o.maxW) && size > o.minSize) { size = Math.max(o.minSize, size - 2); m = measure(size); }
  const nPages = Math.ceil(m.rows.length / o.maxRows), per = Math.ceil(m.rows.length / nPages), pages = [];
  for (let p = 0; p < nPages; p++) pages.push(m.rows.slice(p * per, (p + 1) * per));
  m.pages = pages.filter(p => p.length);
  return (KARAOKE.cache[key] = m);
}

function sayCaption(t, id, t0, opts = {}) {
  const tamil = /[஀-௿]/;
  const L = kLine(id, opts);
  if (!L || !L.words.length) return null;
  const o = Object.assign({ x: 540, y: 1270, size: 60, minSize: 46, maxW: 900, maxRows: 3, style: 'pill', mode: 'highlight',
    font: FONT, preview: false, hold: 0.35, until: null, alpha: 1 }, opts);
  if (!o.lineH) o.lineH = tamil.test(L.show) ? 1.45 : 1.25;
  if (!o.accent) o.accent = o.style === 'glass' ? '#F5C542' : '#FFD43B';
  const W8 = L.words, tc = t - t0, first = W8[0][1], last = W8[W8.length - 1][2];

  // visibility: pop in 0.15 s before the first word, out after the last word (+hold) or before `until`
  const FADE = 0.2;
  let outT = last + o.hold;
  if (o.until != null) outT = Math.min(outT, o.until - t0 - FADE);
  const aIn = o.preview ? 1 : clamp((tc - (first - 0.15)) / 0.16);
  const aOut = 1 - clamp((tc - outT) / FADE);
  const alpha = aIn * aOut * o.alpha;
  if (alpha <= 0.01) return null;
  const scaleIn = o.preview ? 1 : 0.9 + 0.1 * eBack(clamp((tc - (first - 0.15)) / 0.22));

  const m = kLayout(id + '|' + o.font + '|' + o.size + '|' + o.maxW + '|' + o.maxRows + '|' + o.minSize, W8, o);
  // the word being spoken: last word started; stays lit until the next word starts (or 0.25 s after it ends in a long pause)
  let k = -1;
  for (let i = 0; i < W8.length; i++) if (W8[i][1] <= tc) k = i;
  const active = k >= 0 && tc < Math.min(k + 1 < W8.length ? W8[k + 1][1] : Infinity, W8[k][2] + 0.25) ? k : -1;
  const pg = Math.max(0, m.pages.findIndex(p => p[p.length - 1].idx[p[p.length - 1].idx.length - 1] >= Math.max(0, k)));
  const rows = m.pages[pg] || m.pages[0];
  const pageStart = W8[rows[0].idx[0]][1];
  const pageIn = pg > 0 ? eOut(clamp((tc - pageStart + 0.02) / 0.14)) : 1;

  const size = m.size, lh = size * o.lineH, padX = size * 0.55, padY = size * 0.42;
  const textW = Math.max(...rows.map(r => r.w)), w = textW + padX * 2, h = rows.length * lh + padY * 2 - (lh - size) * 0.5;
  let cy = o.y;
  if (cy + h / 2 > 1450) cy = 1450 - h / 2;
  if (cy - h / 2 < 300) cy = 300 + h / 2;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(o.x, cy); ctx.scale(scaleIn, scaleIn); ctx.translate(-o.x, -cy);
  const x0 = o.x - w / 2, y0 = cy - h / 2;
  if (o.style === 'pill') {
    ctx.fillStyle = INK; rr(x0, y0 + 10, w, h, 34); ctx.fill();
    rr(x0, y0, w, h, 34); fillStroke('#fff', 6);
  } else if (o.style === 'glass') {
    rr(x0, y0, w, h, 34); ctx.fillStyle = 'rgba(20,16,51,0.68)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(245,197,66,0.6)'; ctx.stroke();
  }
  ctx.font = size + 'px ' + o.font; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const base = o.style === 'pill' ? INK : '#F4EFE6';
  const fillCol = o.style === 'outline' ? '#fff' : base;
  rows.forEach((r, ri) => {
    const ry = y0 + padY + size * 0.5 + ri * lh + (lh - size) * 0.25;
    let x = o.x - r.w / 2;
    r.idx.forEach(i => {
      const ww = m.ws[i], word = W8[i][0], s = W8[i][1];
      const spoken = s <= tc, isAct = i === active;
      let a = 1, sc = 1;
      if (o.mode === 'reveal') { if (!spoken && !(o.preview && tc < first)) { x += ww + m.space; return; } sc = spoken ? 0.7 + 0.3 * eBack(clamp((tc - s) / 0.16)) : 1; }
      else if (!spoken && !(o.preview && tc < first)) a = o.style === 'pill' ? 0.34 : o.style === 'glass' ? 0.45 : -1;   // -1: outline dims the fill only
      if (isAct && o.mode !== 'reveal') sc = 1 + 0.07 * (1 - clamp((tc - s) / 0.18));
      const dimFill = a < 0;
      if (dimFill) a = 1;
      ctx.save();
      ctx.globalAlpha *= a * pageIn;
      ctx.translate(x + ww / 2, ry); ctx.scale(sc, sc); ctx.translate(-(x + ww / 2), -ry);
      if (isAct && o.style === 'pill') { ctx.fillStyle = o.accent; rr(x - size * 0.12, ry - size * 0.56, ww + size * 0.24, size * 1.12, size * 0.24); ctx.fill(); }
      if (o.style === 'outline') { ctx.strokeStyle = INK; ctx.lineWidth = size * 0.2; ctx.strokeText(word, x, ry); }
      if (isAct && o.style === 'glass') { ctx.shadowColor = 'rgba(245,197,66,0.85)'; ctx.shadowBlur = size * 0.35; }
      ctx.fillStyle = isAct && o.style !== 'pill' ? o.accent : dimFill ? '#b9b0d6' : fillCol;
      ctx.fillText(word, x, ry);
      ctx.restore();
      x += ww + m.space;
    });
  });
  ctx.restore();
  return { x: x0, y: y0, w, h };
}
