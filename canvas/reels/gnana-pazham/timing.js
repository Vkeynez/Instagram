// timing.js: scene timeline for the Gnana Pazham reel, built from the measured voice clips (out/vo/durs.json).
// Shared by audio.js (Node: require) and reel.html (browser: <script src="timing.js">, sets window.TIMING).
// Scene = 0.3 s lead + trimmed clip + 0.5 s tail, rounded to 0.1 s; the last scene adds a 0.6 s hold for the loop.
// Every scene start and DUR are whole tenths, so DUR * 44100 is a whole number (lib/synth needs that).
// CUE = moments inside each clip as FRACTIONS of the clip (word times measured with Whisper on the English clips), so a
// Tamil copy only swaps CAPS + voice; re-measure the fractions if the Tamil word order differs.
(function () {
  const ORDER = ['hook', 'gift', 'contest', 'peacock', 'parents', 'palani', 'name', 'cta'];
  const LEAD = 0.3, TAIL = 0.5, END_HOLD = 0.6;
  // last measured values, used only if durs.json cannot be read (keep in step after running voice.js)
  const FALLBACK = { hook: 4.6, gift: 9.66, contest: 5.37, peacock: 4.16, parents: 8.42, palani: 10.41, name: 6.14, cta: 4.35 };
  const CUE = {
    hook:    { vin: 0.12, mur: 0.84 },
    gift:    { narada: 0.21, shiva: 0.33, parvati: 0.44, fruit: 0.555, wisdom: 0.745, mango: 0.79 },
    contest: { son: 0.44, world: 0.6 },
    peacock: { go: 0.0, circle: 0.72 },
    parents: { walk: 0.11, three: 0.33, world: 0.6, won: 0.86 },
    palani:  { hill: 0.18, said: 0.22, parents: 0.39, you: 0.6, nee: 0.9 },
    name:    { pazham: 0.2, palani: 0.34, popular: 0.62 },
    cta:     { follow: 0.0 },
  };
  function build(durs) {
    const A = {}, LEN = {};
    let a10 = 0;
    for (const id of ORDER) {
      const len10 = Math.round((LEAD + durs[id] + TAIL + (id === 'cta' ? END_HOLD : 0)) * 10);
      A[id] = a10 / 10; LEN[id] = len10 / 10; a10 += len10;
    }
    const cue = (id, k) => LEAD + CUE[id][k] * durs[id];   // local scene time of a cue
    return { ORDER, LEAD, TAIL, A, LEN, DUR: a10 / 10, durs, CUE, cue };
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
    try {   // render.js starts Chrome with file access, so a file:// XHR works
      const x = new XMLHttpRequest(); x.open('GET', 'out/vo/durs.json', false); x.send();
      if (x.responseText) durs = JSON.parse(x.responseText);
    } catch (e) { console.warn('timing.js: out/vo/durs.json not readable, using fallback durations'); }
    window.TIMING = build(durs);
  }
})();
