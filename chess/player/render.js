// node player/render.js <config.json> <out.mp4> [stills t1,t2,...]   (run in chess/)
// config: { game: json path, white, black, event, year, resultNote, startPly, endPly, intro, pace, duration, slow: { ply: extraSeconds } }
const fs = require('fs'), path = require('path'), { execFileSync, spawn } = require('child_process');
const { chromium } = require('playwright');
const canvasDir = path.join(__dirname, '../../canvas');
const ffmpeg = require(path.join(canvasDir, 'node_modules/@ffmpeg-installer/ffmpeg')).path;
const Synth = require(path.join(canvasDir, 'lib/synth.js'));
const FPS = 30, SLIDE = 0.3, [cfgFile, outFile, mode, arg] = process.argv.slice(2);
const cfg = JSON.parse(fs.readFileSync(cfgFile)); cfg.game = JSON.parse(fs.readFileSync(cfg.game)); cfg.pieces = JSON.parse(fs.readFileSync(path.join(__dirname, 'pieces.json'))); cfg.slide = SLIDE;
cfg.moves = []; let t = cfg.intro;
for (let p = cfg.startPly + 1; p <= cfg.endPly; p++) { cfg.moves.push({ ply: p, at: Math.round(t * FPS) / FPS }); t += cfg.pace + ((cfg.slow || {})[p] || 0); }
const DUR = cfg.duration, lastAt = cfg.moves.at(-1).at;
if (lastAt + SLIDE + 1 > DUR) throw new Error('last move at ' + lastAt.toFixed(2) + ' leaves too little time');
const work = path.join(path.dirname(outFile), '.work-' + path.basename(outFile, '.mp4')); fs.mkdirSync(work, { recursive: true });

// Wooden piece sounds, synthesized: a felt-soft knock on wood when the piece lands. Captures get two knocks, checks a firmer one.
function audio(file) {
  const S = Synth(DUR);
  const knock = (t, v, f, pan) => {
    S.noise(t, 0.03, { vol: v * 0.55, decay: 170, lp: 0.45, a: 0.0006, pan });
    S.tone(t, 0.16, f, { vol: v * 0.8, decay: 38, a: 0.0008, pan });
    S.tone(t, 0.1, f * 2.41, { vol: v * 0.42, decay: 62, a: 0.0006, pan });
    S.tone(t, 0.06, f * 4.3, { vol: v * 0.2, decay: 95, a: 0.0005, pan });
  };
  for (const m of cfg.moves) {
    const p = cfg.game.plies[m.ply - 1], file8 = p.uci.charCodeAt(2) - 97, pan = (file8 - 3.5) / 12, land = m.at + SLIDE - 0.03;
    const f = (m.ply % 2 ? 330 : 285) * (1 + ((m.ply * 7) % 5 - 2) * 0.012);
    if (p.capture) knock(land - 0.085, 0.3, f * 1.35, pan);
    knock(land, p.capture ? 0.52 : 0.42, f, pan);
    if (p.check) knock(land + 0.11, 0.3, f * 1.6, pan);
  }
  S.write(file);
}
(async () => {
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const open = async () => { const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', e => { console.error('PAGE', e.message); process.exit(1); }); await pg.goto('file://' + path.join(__dirname, 'player.html')); await pg.evaluate(c => window.setup(c), cfg); return pg; };
  if (mode === 'stills') {
    const pg = await open(); for (const s of arg.split(',')) { await pg.evaluate(t => window.renderAt(t), +s); await pg.screenshot({ path: path.join(work, `still_${s}.png`) }); }
    await browser.close(); return;
  }
  // render only distinct frames (the board is still between moves), then repeat them
  const total = Math.round(DUR * FPS), key = [], uniq = [];
  for (let i = 0; i < total; i++) { const t = i / FPS; let c = null; for (const m of cfg.moves) if (t >= m.at - 1e-6) c = m; const mv = c && t - c.at < SLIDE; const k = mv ? 'f' + i : 'p' + (c ? c.ply : cfg.startPly); key.push(k); if (!uniq.some(u => u.k === k)) uniq.push({ k, t }); }
  const N = 4, imgs = {}; await Promise.all(Array.from({ length: N }, async (_, w) => { const pg = await open(); for (let j = w; j < uniq.length; j += N) { await pg.evaluate(t => window.renderAt(t), uniq[j].t); imgs[uniq[j].k] = await pg.screenshot({ type: 'jpeg', quality: 97 }); } }));
  await browser.close();
  const wav = path.join(work, 'audio.wav'); audio(wav);
  const ff = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', FPS + '', '-i', '-', '-i', wav, '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-t', DUR + '', '-movflags', '+faststart', outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((r, j) => ff.on('close', c => c ? j(new Error('ffmpeg ' + c)) : r()));
  for (const k of key) if (!ff.stdin.write(imgs[k])) await new Promise(r => ff.stdin.once('drain', r));
  ff.stdin.end(); await done; console.log('wrote', outFile, DUR + 's', uniq.length, 'distinct frames; last move at', lastAt.toFixed(2)); cfg.moves.forEach(m => process.stdout.write(`${m.at.toFixed(2)}:${cfg.game.plies[m.ply - 1].san}  `)); console.log();
})().catch(e => { console.error(e); process.exit(1); });
