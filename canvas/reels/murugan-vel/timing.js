// timing.js: scene timeline for the Murugan Vel reel, built from the measured voice clips (out/vo/durs.json).
// Shared by audio.js (Node: require) and reel.html (browser: <script src="timing.js">, sets window.TIMING).
// Scene = 0.3 s lead + trimmed clip + 0.5 s tail, rounded UP to 0.1 s, so every scene start and the total DUR are whole
// tenths of a second (DUR * 44100 is then a whole number, as lib/synth needs).
// A Tamil copy of this reel only has to swap the clips: the timeline follows durs.json automatically.
(function () {
  const ORDER = ['hook', 'gift', 'war', 'tree', 'split', 'grace', 'meaning', 'cta'];
  const LEAD = 0.3, TAIL = 0.5;
  // last measured values, used only if durs.json cannot be read (keep in step after running voice.js)
  const FALLBACK = { hook: 4.48, gift: 7.47, war: 6.33, tree: 6.68, split: 6.28, grace: 6.34, meaning: 6.93, cta: 4.35 };
  function build(durs) {
    const T0 = {}, LEN = {};
    let a10 = 0;
    for (const id of ORDER) {
      const len10 = Math.ceil((LEAD + durs[id] + TAIL) * 10 - 1e-6);
      T0[id] = a10 / 10; LEN[id] = len10 / 10; a10 += len10;
    }
    return { ORDER, LEAD, TAIL, T0, LEN, DUR: a10 / 10, durs };
  }
  if (typeof module !== 'undefined' && module.exports) {
    const fs = require('fs'), path = require('path');
    module.exports = (durs) => {
      if (!durs) {
        const f = path.join(__dirname, 'out', 'vo', 'durs.json');
        durs = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : FALLBACK;
      }
      return build(durs);
    };
  } else {
    let durs = FALLBACK;
    try {   // render.js starts Chrome with --allow-file-access-from-files, so a file:// XHR works
      const x = new XMLHttpRequest(); x.open('GET', 'out/vo/durs.json', false); x.send();
      if (x.responseText) durs = JSON.parse(x.responseText);
    } catch (e) { console.warn('timing.js: out/vo/durs.json not readable, using fallback durations'); }
    window.TIMING = build(durs);
  }
})();
