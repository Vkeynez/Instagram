// cues.js: TAMIL VERSION of reels/vinayagar-thoppukaranam. Caption, animation and sound cue points, as fractions of
// each trimmed Tamil voice clip (0 = when speech starts, 1 = when it ends). Tamil word order differs from English, so
// these were re-measured from faster-whisper (medium) word start times on out/vo/*.wav (scratch script out/words.py).
// Shared by reel.html (browser: <script src="cues.js">, sets window.CUES) and audio.js (Node: require('./cues')).
(function () {
  const CUES = {
    name:    { gold: 0.24, cap2: 0.64 },                          // தோப்புக்கரணம் 0.24, தமிழ்நாட்டில் 0.64
    legend:  { cap2: 0.28, cap3: 0.71,                            // குழந்தை 0.28, அவர் அதை விழுங்கி 0.71
               go0: 0.44, go1: 0.66, sink0: 0.76, sink1: 0.94 },  // திருமாலின் சக்கரத்தை எடுத்து 0.46-0.64, விழுங்கி 0.78
    trick:   { cap2: 0.23, cap3: 0.65,                            // கைகளைக் 0.23, குழந்தையை 0.65
               steps: [0.30, 0.43, 0.82], pulse: 0.78 },          // குறுக்காக 0.31, காதுகளைப் 0.43, தோப்புக்கரணம் 0.83
    laugh:   { cap2: 0.48, back0: 0.48, back1: 0.88 },            // சக்கரம் மீண்டும் 0.48
    tap:     { cap2: 0.33, gold: 0.82 },                          // விரல் 0.33, இதைக் குட்டு 0.82
    meaning: { cap2: 0.16, cap3: 0.43, cap4: 0.60,                // தடைகளை 0.16, அகந்தையை 0.43, ஒரு குழந்தையைப் 0.60
               light0: 0.25, light1: 0.37 },                      // நீக்கும் விநாயகர் 0.25-0.39
    cta:     { badges: [0.05, 0.22, 0.60] },                      // விநாயகர் 0.0, முருகன் 0.20, கோவில் மரபுகள் 0.58
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = CUES; else window.CUES = CUES;
})();
