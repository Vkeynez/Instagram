// Renders a canvas reel (a folder holding reel.html) to MP4: 1080x1920, 30 fps, H.264 + AAC.
//
//   node render.js reels/5am-routine                  full render  -> <reel>/out/reel.mp4        (uses out/audio.wav)
//   node render.js reels/5am-routine --sfx            full render  -> <reel>/out/reel_sfx.mp4    (uses out/audio-sfx.wav)
//   node render.js reels/5am-routine --silent         full render  -> <reel>/out/reel_silent.mp4 (no audio track)
//   node render.js reels/5am-routine sheet 0.5,3,7    contact sheet of those timestamps -> <reel>/out/sheet.png
//   node render.js reels/5am-routine frame 4.2        one full-size frame -> <reel>/out/frame.png
//
// Generate the audio first with the reel's own audio.js. Set CHROME_PATH if Chrome is somewhere unusual.
// Add --fallback-font to any command to render with the bundled Fredoka font instead of Arial Rounded
// (what a machine without Arial Rounded, such as Linux, will produce).
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const puppeteer = require('puppeteer-core');
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ].filter(Boolean);
  const found = candidates.find(p => fs.existsSync(p));
  if (!found) throw new Error('No Chrome/Chromium found. Set CHROME_PATH to the browser binary.');
  return found;
}

(async () => {
  const argv = process.argv.slice(2);
  const flags = argv.filter(a => a.startsWith('--'));
  const [reelArg, mode, arg] = argv.filter(a => !a.startsWith('--'));
  if (!reelArg) throw new Error('usage: node render.js <reel-folder> [sheet t1,t2,.. | frame t] [--sfx | --silent]');
  const reelDir = path.resolve(reelArg);
  const html = path.join(reelDir, 'reel.html');
  if (!fs.existsSync(html)) throw new Error('No reel.html in ' + reelDir);
  const OUT = path.join(reelDir, 'out');
  fs.mkdirSync(OUT, { recursive: true });

  const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ['--allow-file-access-from-files', '--hide-scrollbars'].concat(process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : []) });   // Chrome refuses to run as root (Linux containers) without --no-sandbox
  const page = await browser.newPage();
  let pageFailed = false;
  page.on('pageerror', e => { pageFailed = true; console.error('PAGE ERROR:', e.message); });
  page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE:', m.text()); });
  await page.setViewport({ width: 1080, height: 1920 });
  await page.goto('file://' + html + (flags.includes('--fallback-font') ? '?fallbackfont' : ''));
  await page.waitForFunction('window.REEL && window.REEL.ready', { timeout: 15000 }).catch(() => {});
  const info = await page.evaluate(() => window.REEL);
  if (!info || !info.ready || pageFailed) throw new Error('reel.html did not start (startReel not reached or a script error above).');
  const { FPS, DUR } = info;

  if (mode === 'sheet') {
    const times = arg.split(',').map(Number);
    const b64 = await page.evaluate((times) => {
      const cols = Math.min(5, times.length), rows = Math.ceil(times.length / cols), tw = 324, th = 576;
      const sheet = document.createElement('canvas'); sheet.width = cols * tw; sheet.height = rows * th;
      const sc = sheet.getContext('2d');
      const c = document.getElementById('c');
      times.forEach((t, i) => {
        window.renderFrame(t);
        const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
        sc.drawImage(c, x, y, tw, th);
        sc.fillStyle = '#000'; sc.fillRect(x, y, 70, 26); sc.fillStyle = '#0f0'; sc.font = '18px monospace'; sc.fillText(t.toFixed(2), x + 6, y + 19);
      });
      return sheet.toDataURL('image/png').split(',')[1];
    }, times);
    fs.writeFileSync(path.join(OUT, 'sheet.png'), Buffer.from(b64, 'base64'));
    console.log('wrote ' + path.join(OUT, 'sheet.png'));
  } else if (mode === 'frame') {
    const b64 = await page.evaluate((t) => { window.renderFrame(t); return document.getElementById('c').toDataURL('image/png').split(',')[1]; }, Number(arg));
    fs.writeFileSync(path.join(OUT, 'frame.png'), Buffer.from(b64, 'base64'));
    console.log('wrote ' + path.join(OUT, 'frame.png'));
  } else {
    const silent = flags.includes('--silent'), sfx = flags.includes('--sfx');
    const audio = silent ? null : path.join(OUT, sfx ? 'audio-sfx.wav' : 'audio.wav');
    if (audio && !fs.existsSync(audio)) throw new Error(`Missing ${audio}. Run the reel's audio.js first${sfx ? ' with --sfx-only' : ''}, or pass --silent.`);
    const outFile = path.join(OUT, silent ? 'reel_silent.mp4' : sfx ? 'reel_sfx.mp4' : 'reel.mp4');
    const total = Math.round(FPS * DUR);
    const args = ['-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-'];
    if (audio) args.push('-i', audio);
    args.push('-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16',
      '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', String(FPS));
    if (audio) args.push('-c:a', 'aac', '-b:a', '192k', '-ar', '44100');
    args.push('-t', String(DUR), '-movflags', '+faststart', outFile);
    const ff = spawn(ffmpegPath, args, { stdio: ['pipe', 'ignore', 'pipe'] });
    let err = ''; ff.stderr.on('data', d => { err += d; if (err.length > 20000) err = err.slice(-10000); });
    const done = new Promise((res, rej) => ff.on('close', code => code === 0 ? res() : rej(new Error('ffmpeg failed:\n' + err.slice(-3000)))));
    for (let f = 0; f < total; f++) {
      const b64 = await page.evaluate((t) => { window.renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.95).split(',')[1]; }, f / FPS);
      if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 120 === 0) console.log(`frame ${f}/${total}`);
    }
    ff.stdin.end();
    await done;
    console.log('wrote ' + outFile);
  }
  await browser.close();
})().catch(e => { console.error(e.message || e); process.exit(1); });
