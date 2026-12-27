// timing.js: one timeline for reel.html (window.TIMING) and audio.js (require), built from out/vo/durs.json.
// Scene = 0.3 s lead + trimmed clip + tail (confident A scenes: short tail; B scenes hold the gag), rounded to 0.1 s.
// T0 / LEN: scene start and length. B: comedy beats in seconds from the start of their scene, mostly tied to words.js.
(function () {
  const SCENES = [['hook', 0.15], ['swimA', 0.15], ['swimB', 0.6], ['runA', 0.2], ['runB', 0.62], ['jumpA', 0.25], ['jumpB', 0.6], ['podium', 0.3], ['cta', 0.36]];
  const LEAD = 0.3;
  function build(durs, W) {
    const T0 = {}, LEN = {}; let a10 = 0;
    for (const [id, tail] of SCENES) { const l = Math.ceil((LEAD + durs[id] + tail) * 10 - 1e-6); T0[id] = a10 / 10; LEN[id] = l / 10; a10 += l; }
    const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const word = (id, w) => { const x = W[id].words.find(v => norm(v[0]).includes(w)); if (!x) throw new Error('no word ' + w + ' in ' + id); return x; };
    const at = (id, w) => LEAD + word(id, w)[1], end = id => LEAD + W[id].words[W[id].words.length - 1][2];
    const B = {
      champWord: at('hook', 'champion'), gamesWord: at('hook', 'games'),
      launch: at('swimA', 'perfect') - 0.1, entry: at('swimA', 'perfect') + 0.5,
      tip: at('swimB', 'belly') - 0.15, flop: end('swimB') + 0.02,
      gone: at('runA', 'gone'),
      fall: end('runB') - 0.02,
      takeoff: at('jumpA', 'champion') + 0.15, land: end('jumpA') + 0.06,
      under: at('jumpB', 'under'), pose: at('jumpB', 'still'), drop: end('jumpB') + 0.05,
      medalC: at('podium', 'champion'), hop: at('podium', 'and'), medalS: at('podium', 'biggest') - 0.1,
      cards: [at('podium', 'biggest') + 0.05, at('podium', 'splash'), at('podium', 'splash') + 0.3],
    };
    return { T0, LEN, DUR: a10 / 10, LEAD, B };
  }
  if (typeof module !== 'undefined' && module.exports) {
    const fs = require('fs'), path = require('path'), vm = require('vm');
    module.exports = () => {
      const box = { window: {} };
      vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'words.js'), 'utf8'), box);
      return build(JSON.parse(fs.readFileSync(path.join(__dirname, 'out', 'vo', 'durs.json'), 'utf8')), box.window.VO_WORDS.lines);
    };
  } else {
    const x = new XMLHttpRequest(); x.open('GET', 'out/vo/durs.json', false); x.send();
    window.TIMING = build(JSON.parse(x.responseText), window.VO_WORDS.lines);
  }
})();
