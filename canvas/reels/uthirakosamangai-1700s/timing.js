// timing.js: scene timeline for the Uthirakosamangai 1700s reel, built from the measured voice clips (out/vo/durs.json).
// Shared by audio.js (Node: require) and reel.html (browser: sets window.TIMING).
// Scene = 0.3 s lead + trimmed clip + a short tail, rounded to 0.1 s. The tail is shorter than the series' usual 0.45 s
// because the fact-checked narration is long and the reel must stay within 48 s.
(function () {
  const ORDER = ['hook', 'tree', 'cyclone', 'plate', 'repeat_gifts', 'repeat_king', 'festival', 'cta'];
  const LEAD = 0.3, TAIL = 0.15, EXTRA = { repeat_king: 0.2, cta: 0.5 };
  function build(durs) {
    const T0 = {}, LEN = {};
    let a10 = 0;
    for (const id of ORDER) {
      const len10 = Math.ceil((LEAD + durs[id] + TAIL + (EXTRA[id] || 0)) * 10 - 1e-6);
      T0[id] = a10 / 10; LEN[id] = len10 / 10; a10 += len10;
    }
    return { ORDER, LEAD, T0, LEN, DUR: a10 / 10, durs };
  }
  if (typeof module !== 'undefined' && module.exports) {
    const fs = require('fs'), path = require('path');
    module.exports = durs => build(durs || JSON.parse(fs.readFileSync(path.join(__dirname, 'out', 'vo', 'durs.json'), 'utf8')));
  } else {
    const x = new XMLHttpRequest(); x.open('GET', 'out/vo/durs.json', false); x.send();   // render.js allows file access
    window.TIMING = build(JSON.parse(x.responseText));
  }
})();
