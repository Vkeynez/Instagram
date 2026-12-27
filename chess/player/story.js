// node player/story.js stories/<name> [video | audio | sheet t1,t2,... | frame t]   (run in chess/)
// Needs stories/<name>/story.json, lines.json and voice/ (player/voice.js). Writes videos/<name>_story.mp4.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { chromium } = require('playwright');
const canvas = path.join(__dirname, '../../canvas'), ffmpeg = require(path.join(canvas, 'node_modules/@ffmpeg-installer/ffmpeg')).path, Synth = require(path.join(canvas, 'lib/synth.js'));
const [dir, mode = 'video', arg] = process.argv.slice(2), name = path.basename(dir), FPS = 30, J = f => JSON.parse(fs.readFileSync(f));
const cfg = J(path.join(dir, 'story.json')), lines = J(path.join(dir, 'lines.json')), dur = J(path.join(dir, 'voice/durations.json'));
cfg.game = J(cfg.game); cfg.pieces = J(path.join(__dirname, 'pieces.json')); const DUR = cfg.duration, work = path.join('videos', '.work-' + name + '_story'); fs.mkdirSync(work, { recursive: true });
cfg.words.forEach((w, i) => {
  w.text = lines.lines[w.id]; w.at = w.voiceAt ?? w.t0 + 0.03; const end = w.at + dur[w.id], nx = cfg.words[i + 1];
  if (end > w.t1 + 0.02) console.warn(`! "${w.text}" is spoken until ${end.toFixed(2)} but leaves the screen at ${w.t1}`);
  if (nx && end > (nx.voiceAt ?? nx.t0 + 0.03)) throw new Error(`"${w.text}" overlaps the next line`);
});
cfg.moves.forEach((m, i) => { const p = cfg.moves[i - 1]; if (p && (m.ply !== p.ply + 1 || m.at < p.at + p.slide)) throw new Error('move timing/order wrong at ply ' + m.ply); });

function audio(file) {
  const S = Synth(DUR), n = S.n;
  const knock = (t, v, f, pan = 0) => { S.noise(t, 0.03, { vol: v * 0.55, decay: 170, lp: 0.45, a: 0.0006, pan }); S.tone(t, 0.16, f, { vol: v * 0.8, decay: 38, a: 0.0008, pan }); S.tone(t, 0.1, f * 2.41, { vol: v * 0.42, decay: 62, a: 0.0006, pan }); S.tone(t, 0.06, f * 4.3, { vol: v * 0.2, decay: 95, a: 0.0005, pan }); };
  const boom = (t, v, f = 95) => { S.tone(t, 0.9, f, { f1: 36, vol: v, decay: 5, a: 0.002 }); S.noise(t, 0.25, { vol: v * 0.35, decay: 18, lp: 0.12 }); };
  const drum = (t, v, f = 120) => { S.tone(t, 0.4, f, { f1: 52, vol: v, decay: 10, a: 0.001 }); S.noise(t, 0.05, { vol: v * 0.3, decay: 90, lp: 0.3 }); };
  const heart = (t, v) => { S.tone(t, 0.16, 74, { f1: 48, vol: v, decay: 17 }); S.tone(t, 0.1, 148, { f1: 90, vol: v * 0.35, decay: 30 }); S.tone(t + 0.17, 0.14, 66, { f1: 44, vol: v * 0.7, decay: 19 }); S.tone(t + 0.17, 0.09, 132, { f1: 80, vol: v * 0.22, decay: 32 }); };
  const coin = (t, v, det = 0) => { S.tone(t, 0.9, n('D6') * (1 + det), { type: 'bell', vol: v, decay: 6 }); S.tone(t + 0.07, 1.1, n('A6') * (1 - det * 1.6), { type: 'bell', vol: v * 0.8, decay: 5 }); };
  const pad = (t, d, notes, v, a = 0.4, r = 0.5) => notes.forEach((x, i) => { for (const e of [-0.003, 0.003]) S.tone(t, d, n(x) * (1 + e), { type: 'reed', vol: v, a, r, vib: 0.002, vibHz: 5, pan: (i % 2 ? 0.35 : -0.35) }); });
  const slide = (t, d, v) => S.noise(t, d, { vol: v, decay: 0.6, lp: 0.09, hp: 0.05, a: d * 0.3 });
  const rise = (t, d, v) => S.noise(t, d, { vol: v, decay: 0.01, lp: 0.03, lp1: 0.6, hp: 0.25, a: d * 0.9 });
  for (const m of cfg.moves) { const p = cfg.game.plies[m.ply - 1], land = m.at + m.slide - 0.02, pan = (p.uci.charCodeAt(2) - 100.5) / 12, f = (m.ply % 2 ? 330 : 285) * (1 + ((m.ply * 7) % 5 - 2) * 0.012), v = m.drop || m.big ? 0.75 : m.slide > 0.5 ? 0.2 : 0.42; if (m.slide > 0.5) slide(m.at, m.slide, 0.16); if (p.capture) knock(land - 0.08, v * 0.65, f * 1.35, pan); knock(land, v, f, pan); }
  for (const c of cfg.sound) { const a = c.args || []; ({ boom, drum, heart, coin, pad, rise, knock })[c.kind](c.t, ...a); }
  for (const h of cfg.heartbeat) { let t = h.t0; while (t < h.t1) { heart(t, h.vol); t += 60 / (h.bpm0 + (h.bpm1 - h.bpm0) * (t - h.t0) / (h.t1 - h.t0)); } }
  for (const w of cfg.words) S.mixWav(path.join(dir, 'voice', w.id + '.wav'), w.at, { vol: 1.35 });
  S.write(file, { duck: 0.26, peak: 0.84 });
}
(async () => {
  const wav = path.join(work, 'audio.wav'); if (mode === 'audio' || mode === 'video') audio(wav); if (mode === 'audio') return;
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const open = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.error('PAGE', e.message); process.exit(1); }); await p.goto('file://' + path.join(__dirname, 'story.html')); await p.evaluate(c => window.setup(c), cfg); return p; };
  if (mode !== 'video') { const p = await open(); for (const t of arg.split(',')) { await p.evaluate(t => window.renderAt(t), +t); await p.screenshot({ path: path.join(work, `f_${(+t).toFixed(2).padStart(5, '0')}.png`) }); } await b.close(); return; }
  const out = path.join('videos', name + '_story.mp4'), total = Math.round(DUR * FPS), ready = new Map(), N = 6; let next = 0, wake = () => {};
  const ff = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-i', wav, '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-t', DUR + '', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((r, j) => ff.on('close', c => c ? j(new Error('ffmpeg ' + c)) : r()));
  const work1 = async () => { const p = await open(); while (next < total) { const i = next++; await p.evaluate(t => window.renderAt(t), i / FPS); ready.set(i, await p.screenshot({ type: 'jpeg', quality: 95 })); wake(); } };
  const W = Promise.all(Array.from({ length: N }, work1));
  for (let i = 0; i < total; i++) { while (!ready.has(i)) await new Promise(r => { wake = r; }); if (!ff.stdin.write(ready.get(i))) await new Promise(r => ff.stdin.once('drain', r)); ready.delete(i); }
  ff.stdin.end(); await W; await done; await b.close(); console.log('wrote', out, DUR + 's');
})().catch(e => { console.error(e); process.exit(1); });
