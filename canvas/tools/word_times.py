"""word_times.py: word-by-word timings for voiceover captions, so the words on screen are EXACTLY the words being spoken.

Reads the narration of a reel and its trimmed voice clips, finds when each word is spoken (Whisper word timestamps,
aligned to the known script letter by letter), and writes <reel>/words.js for lib/karaoke.js. words.js is COMMITTED,
so renders need no Whisper. Rerun this after any change to the voice (text, respelling, rate, voice).

  ./.venv-tts/bin/python tools/word_times.py reels/<name> [--lang en|ta] [--model small|medium]

Narration source, first found:
  1. <reel>/out/vo/lines.json   [{"id": "hook", "say": "spoken text", "show": "on-screen text"}, ...]
  2. voice.js exporting LINES    module.exports.LINES = LINES, items { id, text, say? }  (text = on screen, say = spoken
                                 respelling, defaults to text)
Clips: <reel>/out/vo/<id>.wav (run voice.js first). Output times are seconds from the start of each trimmed clip.

`show` (on-screen) and `say` (spoken) may differ only by respellings such as Vel -> Vhayl; keep the same number of words
where you can ("Mar-ga-zhi" with hyphens is one word). Uneven counts are mapped by alignment, so they still work.
The tool prints a match score per line: 1.00 = every letter of the script found in what Whisper heard. Low scores
mean the timing there is interpolated (still usable); this is a timing tool, not a pronunciation check: use
tools/check_voice.py (strict, no prompt) for that.
"""
import argparse, difflib, json, os, re, subprocess, sys, unicodedata

ap = argparse.ArgumentParser()
ap.add_argument('reel')
ap.add_argument('--lang', default='', help='en or ta (default: guessed from the script)')
ap.add_argument('--model', default='', help='Whisper model (default: small for English, medium for Tamil)')
a = ap.parse_args()
REEL = a.reel.rstrip('/')
CANVAS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load_lines():
    lj = os.path.join(REEL, 'out', 'vo', 'lines.json')
    if os.path.exists(lj):
        rows = json.load(open(lj, encoding='utf-8'))
        return [{'id': r['id'], 'say': r.get('say') or r['show'], 'show': r.get('show') or r['say']} for r in rows]
    vj = os.path.abspath(os.path.join(REEL, 'voice.js'))
    js = "const L=require(process.argv[1]).LINES; if(!Array.isArray(L)) process.exit(3); console.log(JSON.stringify(L))"
    p = subprocess.run(['node', '-e', js, vj], capture_output=True, text=True, cwd=CANVAS)
    if p.returncode:
        sys.exit('no narration found: write out/vo/lines.json or export LINES from ' + vj + ' (module.exports.LINES = LINES)')
    return [{'id': r['id'], 'say': r.get('say') or r['text'], 'show': r['text']} for r in json.loads(p.stdout)]


def ffmpeg_path():
    p = subprocess.run(['node', '-e', "console.log(require('@ffmpeg-installer/ffmpeg').path)"], capture_output=True, text=True, cwd=CANVAS)
    return p.stdout.strip() or 'ffmpeg'


FF = ffmpeg_path()


def load16k(path):
    import numpy as np
    raw = subprocess.run([FF, '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0


def norm(w):
    # letters, combining marks (Tamil vowel signs) and digits only, lower case
    return ''.join(ch for ch in unicodedata.normalize('NFC', w).lower() if unicodedata.category(ch)[0] in 'LMN')


def align(script_words, heard, dur):
    """script_words: [str]; heard: [(word, start, end)] -> ([(s, e)] per script word, share of letters matched)."""
    S, smap = [], []          # script letters, letter -> script word index
    for i, w in enumerate(script_words):
        for ch in norm(w):
            S.append(ch); smap.append(i)
    R, rmap = [], []          # heard letters, letter -> (heard word index, offset in word, word length)
    for j, (w, _, _) in enumerate(heard):
        n = norm(w)
        for k, ch in enumerate(n):
            R.append(ch); rmap.append((j, k, len(n)))
    def tat(pos, after=False):    # time of heard letter pos, interpolated inside its word
        j, k, n = rmap[pos]
        s, e = heard[j][1], heard[j][2]
        return s + (e - s) * ((k + (1 if after else 0)) / max(1, n))
    got = [[] for _ in script_words]
    if S and R:
        for blk in difflib.SequenceMatcher(None, S, R, autojunk=False).get_matching_blocks():
            for q in range(blk.size):
                got[smap[blk.a + q]].append(blk.b + q)
    letters = [len(norm(w)) for w in script_words]
    times, last = [None] * len(script_words), -1.0
    for i, g in enumerate(got):
        if letters[i] and len(g) >= max(1, 0.5 * letters[i]):
            s, e = tat(min(g)), tat(max(g), after=True)
            if s >= last - 0.02:              # keep the order: an out-of-order match is treated as unmatched
                times[i] = (s, max(e, s + 0.05)); last = s
    matched = sum(letters[i] for i in range(len(times)) if times[i])
    # interpolate unmatched words between their matched neighbours, by letter count
    i = 0
    while i < len(times):
        if times[i]:
            i += 1; continue
        j = i
        while j < len(times) and not times[j]:
            j += 1
        lo = times[i - 1][1] if i > 0 else (heard[0][1] if heard else 0.0)
        hi = times[j][0] if j < len(times) else (heard[-1][2] if heard else dur)
        if hi < lo:
            hi = lo
        span, tot, acc = hi - lo, sum(letters[i:j]) + (j - i), 0
        for k in range(i, j):
            w0 = acc / tot; acc += letters[k] + 1; w1 = acc / tot
            times[k] = (lo + span * w0, lo + span * w1)
        i = j
    return times, matched / max(1, sum(letters))


def map_show(say_words, say_times, show_words):
    """Give each on-screen word a time from the spoken words (respellings can change the word count)."""
    if len(say_words) == len(show_words):
        return list(say_times)
    out = [None] * len(show_words)
    sm = difflib.SequenceMatcher(None, [norm(w) for w in show_words], [norm(w) for w in say_words], autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal':
            for k in range(i2 - i1):
                out[i1 + k] = say_times[j1 + k]
            continue
        if i2 == i1:
            continue
        if j2 > j1:
            lo, hi = say_times[j1][0], say_times[j2 - 1][1]
        else:
            lo = say_times[j1 - 1][1] if j1 > 0 else (say_times[0][0] if say_times else 0.0)
            hi = say_times[j1][0] if j1 < len(say_times) else lo
            hi = max(hi, lo)
        letters = [len(norm(w)) + 1 for w in show_words[i1:i2]]
        tot, acc = sum(letters), 0
        for k, n in enumerate(letters):
            out[i1 + k] = (lo + (hi - lo) * acc / tot, lo + (hi - lo) * (acc + n) / tot); acc += n
    return out


def main():
    lines = load_lines()
    script = ' '.join(l['show'] for l in lines)
    lang = a.lang or ('ta' if re.search('[஀-௿]', script) else 'en')
    model_name = a.model or ('medium' if lang == 'ta' else 'small')
    from faster_whisper import WhisperModel
    model = WhisperModel(model_name, device='cpu', compute_type='int8')
    out, worst = {}, 1.0
    for l in lines:
        wav = os.path.join(REEL, 'out', 'vo', l['id'] + '.wav')
        if not os.path.exists(wav):
            sys.exit('missing clip ' + wav + ' (run voice.js first)')
        audio = load16k(wav)
        dur = len(audio) / 16000.0
        say_words = l['say'].split()
        best = None
        # first with the script as context (best timing), then without, keep the better letter match
        for prompt in (l['say'], None):
            segs, _ = model.transcribe(audio, language=lang, word_timestamps=True, beam_size=5,
                                       initial_prompt=prompt, condition_on_previous_text=False, vad_filter=False)
            heard = [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in s.words if w.word.strip()]
            times, score = align(say_words, heard, dur)
            if best is None or score > best[1]:
                best = (times, score, heard)
            if score >= 0.9:
                break
        times, score, heard = best
        show_words = l['show'].split()
        st = map_show(say_words, times, show_words)
        prev = 0.0
        words = []
        for w, (s, e) in zip(show_words, st):
            s = max(prev, min(s, dur)); e = max(s + 0.04, min(e, dur))
            words.append([w, round(s, 3), round(e, 3)]); prev = s
        out[l['id']] = {'show': l['show'], 'say': l['say'], 'dur': round(dur, 3), 'match': round(score, 2), 'words': words}
        worst = min(worst, score)
        flag = '' if score >= 0.8 else '   <- low: timing partly interpolated'
        print('%-10s %.2f  %5.2fs  %s%s' % (l['id'], score, dur, ' '.join(h[0] for h in heard), flag))
    data = {'lang': lang, 'model': model_name, 'lines': out}
    path = os.path.join(REEL, 'words.js')
    with open(path, 'w', encoding='utf-8') as f:
        f.write('// Word timings for lib/karaoke.js, written by tools/word_times.py from the voice clips (seconds from the start of\n'
                '// each trimmed clip). Do not edit by hand: rerun the tool after any change to the voice.\n')
        f.write('window.VO_WORDS = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('wrote %s (%d lines, lowest match %.2f)' % (path, len(out), worst))


main()
