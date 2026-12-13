// timing.js (TAMIL VERSION): scene timeline for the Gnana Pazham Tamil reel, built from the measured voice clips (out/vo/durs.json).
// Shared by audio.js (Node: require) and reel.html (browser: <script src="timing.js">, sets window.TIMING).
// Scene = 0.3 s lead + trimmed clip + 0.5 s tail, rounded to 0.1 s; the last scene adds a 0.6 s hold for the loop.
// Every scene start and DUR are whole tenths, so DUR * 44100 is a whole number (lib/synth needs that).
// CUE = moments inside each clip as FRACTIONS of the clip (word times measured with Whisper on the English clips), re-measured here on the
// Tamil clips.
(function () {
  const ORDER = ['hook', 'gift', 'contest', 'peacock', 'parents', 'palani', 'name', 'cta'];
  const LEAD = 0.3, TAIL = 0.5, END_HOLD = 0.6;
  // last measured values, used only if durs.json cannot be read (keep in step after running voice.js)
  const FALLBACK = { hook: 6.25, gift: 11.38, contest: 5.23, peacock: 4.32, parents: 9.37, palani: 11.52, name: 8.08, cta: 5.37 };
  // TAMIL: fractions re-measured on the Tamil clips (out/try/hear.py, Whisper medium word starts). Tamil word order
  // differs from English, so some keys mean the matching Tamil word (noted) and a few keys are Tamil-only:
  //   contest.pazham ("அந்தப் பழம்"), parents.circle ("அவர்களைச் சுற்றி"), parents.end (mouse finishes its 3 turns, at "வந்து").
  const CUE = {
    hook:    { vin: 0.16, mur: 0.73 },
    gift:    { narada: 0.25, shiva: 0.34, parvati: 0.44, fruit: 0.54, wisdom: 0.54, mango: 0.76 },
    contest: { world: 0.1, son: 0.38, pazham: 0.49 },          // "உலகத்தை" is the first word: the globe rises at once
    peacock: { go: 0.0, circle: 0.63 },
    parents: { walk: 0.10, world: 0.22, circle: 0.41, end: 0.51, won: 0.56, three: 0.71 },
    palani:  { hill: 0.16, said: 0.28, parents: 0.33, you: 0.53, nee: 0.68 },
    name:    { pazham: 0.02, palani: 0.18, popular: 0.60 },   // "பழனி" opens the line; the arrow lands on "இப்படித்தான்"
    cta:     { follow: 0.0 },
  };
  function build(durs) {
    const A = {}, LEN = {};
    let a10 = 0;
    for (const id of ORDER) {
      const len10 = Math.round((LEAD + durs[id] + TAIL + (id === 'cta' ? END_HOLD : 0)) * 10);
      A[id] = a10 / 10; LEN[id] = len10 / 10; a10 += len10;
    }
    // lib/synth sizes its buffer as 44100 * DUR in floating point: some whole tenths (e.g. 68.6) come out as x.9999999,
    // which overruns the buffer. Hold the end card 0.1 s longer until 44100 * DUR is exact (Tamil: 68.6 -> 68.7).
    while (!Number.isInteger(a10 / 10 * 44100)) { a10++; LEN[ORDER[ORDER.length - 1]] = Math.round(LEN[ORDER[ORDER.length - 1]] * 10 + 1) / 10; }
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
