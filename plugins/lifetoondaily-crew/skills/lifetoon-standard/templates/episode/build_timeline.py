"""Audio-driven lip-sync + timeline. Reads lines.json and audio/*.wav (the real voice takes), writes:
   timeline.js  (window.TL: scene times, each line's start/end, speaker, subtitle (English), per-frame visemes)
   dialogue.wav (all lines placed on the timeline, 48 kHz mono)"""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
FPS, SR = 30, 48000
L = json.load(open('lines.json'))
SUBKEY = 'en_sub'          # caption language: English (en_sub, *keywords* highlighted); falls back to id_sub
PRE = {1: 0.9, 2: 1.1, 3: 1.2, 4: 1.1, 5: 1.2, 6: 1.2, 7: 1.1, 8: 1.2}   # lead-ins: picture before each scene's first line   # lead-ins: a beat of picture before each scene's first line
GAP, TAIL, END = 0.12, 0.3, 2.6
def visemes(a, sr):
    hop = sr // 120; win = int(0.04 * sr); n = len(a) // hop + 1
    pad = np.pad(a, (win, win)); freqs = np.fft.rfftfreq(win, 1 / sr); hann = np.hanning(win)
    rms, low, mid, high, cen = [], [], [], [], []
    for i in range(n):
        seg = pad[i * hop + win // 2: i * hop + win // 2 + win] * hann
        S = np.abs(np.fft.rfft(seg)) ** 2
        band = lambda f0, f1: S[(freqs >= f0) & (freqs < f1)].sum() + 1e-12
        rms.append(np.sqrt(np.mean(seg ** 2)) + 1e-9); low.append(band(150, 900)); mid.append(band(900, 2600)); high.append(band(3500, 9000))
        m = (freqs > 300) & (freqs < 3500); cen.append((freqs[m] * S[m]).sum() / (S[m].sum() + 1e-12))
    rms, low, mid, high, cen = map(np.array, (rms, low, mid, high, cen))
    db = 20 * np.log10(rms); top = np.percentile(db, 97)
    voiced = (db > top - 30).astype(float)
    open_ = np.clip((db - (top - 30)) / 28, 0, 1) ** 1.5
    hf = high / (low + mid + high)
    teeth = np.clip((hf - 0.22) / 0.35, 0, 1) * voiced
    open_ *= 1 - 0.55 * teeth
    med = np.median(cen[voiced > 0]) if voiced.sum() else 1500
    rnd = np.clip((med - cen - 120) / 420, 0, 1) * (open_ > 0.12)
    wide = np.clip((cen - med - 80) / 450, 0, 1) * (open_ > 0.08)
    def smooth(x, a_up=0.65, a_dn=0.45):  # fast attack, softer release: the jaw does not chatter
        y = np.zeros_like(x)
        for i in range(len(x)): p = y[i - 1] if i else 0; y[i] = p + (x[i] - p) * (a_up if x[i] > p else a_dn)
        return y
    out = []
    lead = 2  # visemes lead the sound by ~1/60 s, as in real speech
    for fi in range(int(len(a) / sr * FPS) + 1):
        j = min(n - 1, int(fi * 120 / FPS) + lead); k = slice(max(0, j - 2), j + 2)
        out.append([round(float(v), 3) for v in (smooth(open_)[j], wide[k].mean(), rnd[k].mean(), teeth[k].mean())])
    return out
def voiced_curve(a, sr):   # cumulative speaking time (s) sampled every 10 ms: pauses add nothing, so words skip them
    hop = sr // 100; e = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a), hop)]) + 1e-9
    db = 20 * np.log10(e); on = (db > np.percentile(db, 95) - 28).astype(float)
    on = np.convolve(on, np.ones(5) / 5, 'same') > 0.2
    return np.concatenate([[0], np.cumsum(on) * 0.01]).round(3).tolist()
t = 0.0; scenes = []; lines = []; mix = []
NSC = max(int(l['id'][1]) for l in L)
for sc in range(1, NSC + 1):
    s0 = t; t += 0.25 + PRE.get(sc, 0)
    for l in [x for x in L if x['id'].startswith(f's{sc}')]:
        a, sr = sf.read(f"audio/{l['id']}.wav")
        if a.ndim > 1: a = a.mean(1)
        d = len(a) / sr
        lines.append({'id': l['id'], 'who': l['who'], 't0': round(t, 3), 't1': round(t + d, 3), 'sub': l.get(SUBKEY) or l['id_sub'], 'en': l['en'], 'v': visemes(a, sr), 'voiced': voiced_curve(a, sr)})
        mix.append((t, resample_poly(a, SR, sr)))
        t += d + GAP
    t += TAIL - GAP
    scenes.append([round(s0, 3), round(t, 3)])
total = t + END
scenes[-1][1] = round(total, 3)
out = np.zeros(int(total * SR) + SR)
for t0, a in mix: i = int(t0 * SR); out[i:i + len(a)] += a
sf.write('dialogue.wav', out[:int(total * SR)] / max(1e-6, np.abs(out).max()) * 0.9, SR)
open('timeline.js', 'w').write('window.TL = ' + json.dumps({'duration': round(total, 3), 'scenes': scenes, 'lines': [{k: v for k, v in x.items() if k != 'voiced'} for x in lines]}) + ';\n')
print('duration', round(total, 2)); print('scenes', scenes)
for l in lines: print(l['id'], l['who'], l['t0'], l['t1'])

# ---------- subtitle cards (English): max two lines, keywords (*word*) highlighted
FS, MAXW = 50, 900
def cw(ch):
    if ch in "iljtf.,!?'I:;|": return 0.30
    if ch in 'rJ- ': return 0.36
    if ch in 'mwMW': return 0.86
    if ch.isupper(): return 0.70
    if ch.isdigit(): return 0.56
    return 0.58
from PIL import ImageFont
_FONT = ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', FS)
def width(s): return _FONT.getlength(s)
def words(s):
    out = []
    for w in s.split():
        hl = w.startswith('*') or '*' in w
        out.append((w.replace('*', ''), hl))
    # a highlighted phrase is *a b c*: mark the words between the stars
    res, on = [], False
    for w in s.split():
        st, en = w.startswith('*'), w.rstrip('!?.,').endswith('*')
        if st: on = True
        res.append((w.replace('*', ''), on))
        if en: on = False
    return res
def wrap(ws):  # one line if it fits, else the most balanced two lines; None if two lines are not enough
    txt = lambda a: ' '.join(x[0] for x in a)
    if width(txt(ws)) <= MAXW: return [ws]
    best = None
    for i in range(1, len(ws)):
        a, b = ws[:i], ws[i:]; m = max(width(txt(a)), width(txt(b)))
        if m <= MAXW and (best is None or m < best[0]): best = (m, i)
    return None if best is None else [ws[:best[1]], ws[best[1]:]]
def word_times(l, ws):
    """start time of every caption word: share the line's voiced time by word length (+ a little for punctuation)."""
    cv = np.array(l['voiced']); tot = cv[-1] or 1e-3
    spoken = lambda w: sum(4.5 if c.isdigit() else 1 for c in w)   # digits are said as words: 1933 = 'nineteen thirty-three'
    wt = np.array([spoken(w) + 2.5 + (3 if w[-1] in ',.!?' else 0) for w, _ in ws], float); c0 = np.concatenate([[0], np.cumsum(wt)[:-1]]) / wt.sum()
    return [round(l['t0'] + float(np.searchsorted(cv, f * tot)) * 0.01, 3) for f in c0]
def timed(lines_, wts):
    out, k = [], 0
    for ln in lines_:
        out.append([[w, h, wts[k + j]] for j, (w, h) in enumerate(ln)]); k += len(ln)
    return out
def split_cards(ws, wts, t0, t1):
    """one card if it fits in two lines, else split near the middle (preferring punctuation) and recurse."""
    wl = wrap(ws)
    if wl: return [{'t0': round(t0, 3), 't1': round(t1, 3), 'lines': timed(wl, wts)}]
    n = len(ws); best = None
    for i in range(2, n - 1):
        score = abs(len(' '.join(x[0] for x in ws[:i])) - len(' '.join(x[0] for x in ws[i:]))) - (25 if ws[i - 1][0].endswith(',') else 0) - (40 if ws[i - 1][0][-1] in '!?.' else 0) + (60 if ws[i - 1][1] and ws[i][1] else 0)
        if best is None or score < best[0]: best = (score, i)
    i = best[1]; tm = wts[i] - 0.02
    return split_cards(ws[:i], wts[:i], t0, tm) + split_cards(ws[i:], wts[i:], tm, t1)
def make_cards(key):
    cards = []
    for l in lines:
        ws = words(l[key]); cards += split_cards(ws, word_times(l, ws), l['t0'], l['t1'])
    return cards
# window.TL.subs = the captions shown (English); window.TL.subs_id = Bahasa Indonesia captions, shown instead when TL.subLang = 'id'
SRC = {l['id']: l for l in json.load(open('lines.json'))}
for l in lines: l['sub_id'] = SRC[l['id']]['id_sub']
cards = make_cards('sub'); cards_id = make_cards('sub_id')
for l in lines: del l['sub_id']
with open('timeline.js', 'a') as fo: fo.write('window.TL.subs = ' + json.dumps(cards) + ';\nwindow.TL.subs_id = ' + json.dumps(cards_id) + ';\n')
for c in cards + cards_id: print(round(c['t0'], 2), ' / '.join(' '.join((('[' + w + ']') if h else w) + '@' + str(round(tt - c['t0'], 2)) for w, h, tt in ln) for ln in c['lines']))
