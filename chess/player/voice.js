// node player/voice.js stories/<name>   makes voice/<id>.wav (44.1 kHz mono, silence trimmed) and voice/durations.json from lines.json
// Finished mp3s are reused: delete one to re-record it. Free edge-tts voice; set EDGE_TTS to the command.
const fs = require('fs'), path = require('path'), { execFile } = require('child_process'), { promisify } = require('util'); const run = promisify(execFile);
const ffmpeg = require(path.join(__dirname, '../../canvas/node_modules/@ffmpeg-installer/ffmpeg')).path;
(async () => {
  const dir = process.argv[2], c = JSON.parse(fs.readFileSync(path.join(dir, 'lines.json'))), V = path.join(dir, 'voice'), dur = {};
  const ids = Object.keys(c.lines); fs.mkdirSync(V, { recursive: true });
  const one = async id => {
    const mp3 = path.join(V, id + '.mp3'), wav = path.join(V, id + '.wav');
    for (let i = 0; !(fs.existsSync(mp3) && fs.statSync(mp3).size > 1000); i++) try { await run(process.env.EDGE_TTS || 'edge-tts', ['--voice', c.voice, `--rate=${(c.rates || {})[id] || c.rate}`, `--pitch=${(c.pitch || {})[id] || '+0Hz'}`, '--text', (c.speak || {})[id] || c.lines[id], '--write-media', mp3], { timeout: 15000 }); } catch (e) { if (i > 5) throw e; await new Promise(r => setTimeout(r, 1000 * (i + 1))); }
    await run(ffmpeg, ['-y', '-loglevel', 'error', '-i', mp3, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-2:LRA=7,aresample=44100', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
    dur[id] = +((fs.statSync(wav).size - 44) / 88200).toFixed(2);
  };
  for (let i = 0; i < ids.length; i += 3) await Promise.all(ids.slice(i, i + 3).map(one));
  fs.writeFileSync(path.join(V, 'durations.json'), JSON.stringify(dur, ids, 1)); console.log(dur);
})().catch(e => { console.error(e.message); process.exit(1); });
