#!/usr/bin/env python3
"""realscore.py: background music played on RECORDED instruments (FluidR3 GM soundfont, MIT licence), chosen by topic.
Setup: apt-get install -y fluidsynth fluid-soundfont-gm ; pip install mido numpy scipy soundfile

  import realscore as RS
  wav = RS.score([(t0, t1, 'theme'), (t0, t1, 'tension'), ...], dur, topic='farm')   -> float array (N, 2) at 48 kHz
  python3 realscore.py --topic farm --out demo.wav            16 s demo of a topic

Cue moods: theme (melody + groove), light (groove, no melody), rise (time-lapse build), sad, win, explain (calm pulse for science),
tension, finale (theme, fuller), button (last chord). Every cue starts with its scene; harmony, tempo and band come from the topic."""
import argparse, os, subprocess, tempfile, numpy as np, soundfile as sf, mido
SR = 48000
SF2 = os.environ.get('SF2') or '/usr/share/sounds/sf2/FluidR3_GM.sf2'
# General MIDI programs (0-based)
I = dict(piano=0, epiano=4, celesta=8, glock=9, vibes=11, marimba=12, xylo=13, accordion=21, nylon=24, steel=25, jazzgtr=26, mute=28, upright=32, fbass=33, violin=40, cello=42, trem=44, pizz=45, harp=46, timp=47,
  strings=48, slow=49, choir=52, trumpet=56, trombone=57, horn=60, brass=61, sax=65, oboe=68, clarinet=71, flute=73, recorder=74, pan=75, shaku=77, whistle=78, sitar=104, koto=107, kalimba=108, bagpipe=109, fiddle=110, shanai=111, steeldrum=114, taiko=116, pad=89)
# topic: bpm, key (midi root), scale, chords (degrees), lead, second lead, strum/arp, bass, sustained, groove
MAJ, MIN, PEN, PELOG, DOR, HARM = [0,2,4,5,7,9,11], [0,2,3,5,7,8,10], [0,2,4,7,9], [0,1,3,7,8], [0,2,3,5,7,9,10], [0,2,3,5,7,8,11]
TOPICS = {
 'farm':     dict(bpm=108, key=60, sc=MAJ, ch=[0,4,5,3], lead='flute', lead2='clarinet', arp='nylon', bass='upright', sus='strings', perc='folk'),
 'nusantara':dict(bpm=100, key=62, sc=MAJ, ch=[0,3,4,0], lead='shaku', lead2='kalimba', arp='marimba', bass='upright', sus='slow', perc='gamelan'),
 'city':     dict(bpm=112, key=57, sc=DOR, ch=[0,3,0,4], lead='epiano', lead2='vibes', arp='mute', bass='fbass', sus='strings', perc='kit'),
 'sea':      dict(bpm=104, key=62, sc=MAJ, ch=[0,3,4,3], lead='accordion', lead2='fiddle', arp='nylon', bass='upright', sus='strings', perc='folk'),
 'history':  dict(bpm=84,  key=57, sc=HARM, ch=[0,5,3,4], lead='oboe', lead2='horn', arp='harp', bass='cello', sus='slow', perc='epic'),
 'mystery':  dict(bpm=80,  key=57, sc=MIN, ch=[0,5,0,4], lead='celesta', lead2='clarinet', arp='pizz', bass='cello', sus='trem', perc='soft'),
 'space':    dict(bpm=76,  key=60, sc=MAJ, ch=[0,5,3,0], lead='horn', lead2='celesta', arp='harp', bass='cello', sus='slow', perc='epic'),
 'sport':    dict(bpm=126, key=57, sc=MIN, ch=[0,5,2,6], lead='trumpet', lead2='sax', arp='mute', bass='fbass', sus='brass', perc='kit'),
 'food':     dict(bpm=116, key=60, sc=MAJ, ch=[0,5,1,4], lead='clarinet', lead2='vibes', arp='jazzgtr', bass='upright', sus='accordion', perc='brush'),
 'tech':     dict(bpm=110, key=57, sc=MIN, ch=[0,5,2,6], lead='vibes', lead2='epiano', arp='marimba', bass='fbass', sus='strings', perc='kit'),
 'nature':   dict(bpm=92,  key=62, sc=MAJ, ch=[0,3,5,4], lead='flute', lead2='oboe', arp='harp', bass='cello', sus='strings', perc='soft'),
 'health':   dict(bpm=96,  key=60, sc=MAJ, ch=[0,4,5,3], lead='piano', lead2='flute', arp='nylon', bass='upright', sus='strings', perc='soft'),
}
TUNE = [(0,1,4),(1,.5,5),(1.5,.5,4),(2,1,2),(3,1,0),(4,1,1),(5,.5,2),(5.5,.5,1),(6,2,-1),(8,1,2),(9,.5,4),(9.5,.5,5),(10,1,7),(11,1,5),(12,.5,4),(12.5,.5,2),(13,1,1),(14,2,0)]   # beat, length, scale step
class Band:
    def __init__(s, topic, seed=3): s.p = TOPICS[topic]; s.ev = {}; s.r = np.random.default_rng(seed); s.B = 60 / s.p['bpm']
    def deg(s, d, o=0): sc = s.p['sc']; return s.p['key'] + 12 * (o + d // len(sc)) + sc[d % len(sc)]
    def n(s, ins, t, m, d, v): # humanised: a few ms and a few velocity steps off the grid
        s.ev.setdefault(ins, []).append((max(0, t + s.r.normal(0, .006)), int(m), max(.05, d), int(np.clip(v + s.r.normal(0, 5), 12, 124))))
    def chord(s, c): return [s.deg(c), s.deg(c + 2), s.deg(c + 4)]
    def drums(s, t, k, v):  # one eighth note
        P = s.p['perc']; e = k % 8; D = lambda m, vv, dt=0: s.n('drums', t + dt, m, .2, vv * v)
        if P in ('folk', 'brush', 'soft'):
            D(82 if P != 'brush' else 42, 46 if e % 2 else 62)                      # shaker / hat
            if P != 'soft':
                if e in (0, 5): D(64 if P == 'folk' else 36, 70)                     # low conga / kick
                if e in (2, 6): D(63 if P == 'folk' else 40, 58)                     # high conga / brush snare
                if e == 7: D(62 if P == 'folk' else 42, 44)
                if e in (2, 6) and P == 'folk': D(54, 40)                            # tambourine
        elif P == 'gamelan':
            if e == 0: s.n('timp', t, s.p['key'] - 24, 1.2, 60 * v)
            if e in (0, 3, 4, 6, 7): D([64, 0, 0, 63, 64, 0, 62, 63][e], 66)
            if k % 16 == 8: D(52, 34)
        elif P == 'epic':
            if e in (0, 3, 6): s.n('taiko', t, 48 if e else 43, .8, (84 if e == 0 else 62) * v)
            if e == 4: D(54, 34)
        else:
            if e in (0, 5): D(36, 88)
            if e in (2, 6): D(38, 74)
            D(42, 48 if e % 2 else 62)
    def groove(s, a, b, v=1, tune=None, sus=True, arp=True, drums=True, minor=0):
        p, B = s.p, s.B; k = 0; t = a
        while t < b - .06:
            c = p['ch'][(k // 8) % 4] + minor; tri = s.chord(c); e = k % 8; L = b - t
            if e == 0 and sus:
                for m in tri: s.n(p['sus'], t, m, min(4 * B * 1.02, L), 46 * v)
            if e in (0, 4) or (e == 6 and k % 16 > 8): s.n(p['bass'], t, tri[0 if e != 4 else 2] - (24 if tri[0] >= 60 else 12), min(B * 1.6, L), 84 * v)
            if arp:
                if p['arp'] in ('nylon', 'steel', 'jazzgtr', 'mute') and e in (2, 3, 6, 7):
                    for i, m in enumerate(tri + [tri[0] + 12] if e % 2 == 0 else (tri + [tri[0] + 12])[::-1]): s.n(p['arp'], t + i * .012, m, min(B * .7, L), (66 if e % 2 == 0 else 50) * v)
                elif p['arp'] not in ('nylon', 'steel', 'jazzgtr', 'mute') or e in (0, 1, 4, 5): s.n(p['arp'], t, (tri + [tri[0] + 12])[[0, 2, 1, 3, 2, 1, 3, 2][e]], min(B * 1.1, L), 62 * v)
            if drums: s.drums(t, k, v)
            k += 1; t += B / 2
        if tune:
            q = a; r = 0
            while q < b:
                for bt, ln, d in TUNE:
                    tt = q + bt * B
                    if tt < b - .15: s.n(tune, tt, s.deg(d, 1), min(ln * B * .95, b - tt), 88 * v); (r % 2) and s.n(p['lead2'], tt, s.deg(d - 2, 1), min(ln * B * .9, b - tt), 58 * v)
                q += 16 * B; r += 1
    def cue(s, a, b, mood):
        p, B = s.p, s.B; L = b - a
        if mood == 'theme': s.groove(a, b, 1, p['lead'])
        elif mood == 'finale': s.groove(a, b, 1.12, p['lead'])
        elif mood == 'light': s.groove(a, b, .9)
        elif mood == 'explain':
            s.groove(a, b, .78, None, drums=False); k = 0; t = a
            while t < b - .1:
                if k % 2: s.n('drums', t, 82, .1, 38)
                if k % 8 == 0: s.n('drums', t, 36, .2, 52)
                if k % 16 in (4, 7, 10): s.n(p['lead2'], t, s.deg(p['ch'][(k // 8) % 4] + [4, 2, 5][[4, 7, 10].index(k % 16)], 1), B * 1.4, 56)
                k += 1; t += B / 2
        elif mood == 'rise':
            n = max(4, int(L / (B / 4))); 
            for i in range(n):
                u = i / n; t = a + i * L / n; s.n(p['arp'], t, s.deg(int(u * 12) + [0, 2, 4, 2][i % 4]), .4, 52 + 44 * u); s.n('drums', t, 82, .1, 26 + 44 * u)
                if i % 4 == 0: s.n('pizz', t, s.deg(int(u * 7), -1), .3, 66 + 26 * u); s.n('drums', t, 36, .2, 56 + 30 * u)
            for d in (0, 2, 4): s.n('strings', a, s.deg(d), L * .52, 44); s.n('strings', a + L * .5, s.deg(d + 4), L * .5, 70)
        elif mood == 'sad':
            for i, m in enumerate([4, 3, 2, 1]): s.n('trombone', a + .1 + i * .4, s.deg(m, -1) - (1 if i == 3 else 0), .38 if i < 3 else max(.5, L - 1.4), 86 - 6 * i)
            for d in (0, 2, 4): s.n('slow', a, s.deg(5 + d, -1), L, 44)
            for i in range(int(L / B)): s.n('pizz', a + i * B, s.deg([0, 4][i % 2], -1), .4, 60)
        elif mood == 'win':
            for i, (d, x) in enumerate([(4, .14), (4, .14), (7, .27), (9, .27), (11, .9)]):
                tt = a + .04 + [0, .14, .28, .55, .82][i]; s.n('trumpet', tt, s.deg(d), x, 92); s.n('horn', tt, s.deg(d - 2), x, 82); s.n('trombone', tt, s.deg(d - 7), x, 74)
            s.n('drums', a + .82, 49, 1.5, 70); s.n('timp', a + .82, p['key'] - 12, 1.2, 84); s.groove(a + 1.0, b, .95, None)
        elif mood == 'tension':
            for d in (0, 2, 4): s.n('trem', a, s.deg(d + 5, -1), L, 62)
            for i in range(int(L / (B / 2))): s.n('cello', a + i * B / 2, p['key'] - 24 + (1 if i % 8 > 5 else 0), B * .4, 70 + 10 * (i % 2 == 0))
            for i in range(int(L / (2 * B))): s.n('taiko', a + i * 2 * B, 43, .8, 78)
        elif mood == 'button':
            for i, d in enumerate([-7, 0, 2, 4, 7, 9]): s.n(p['arp'], a + i * .02, s.deg(d), 2.4, 86)
            for d in (0, 2, 4, 7): s.n('strings', a, s.deg(d), max(.8, L), 62)
            s.n(p['bass'], a, s.deg(-7, 0) - 12, 1.5, 92); s.n('drums', a, 49, 2, 46); s.n('glock', a + .1, s.deg(7, 1), 1.5, 60)
        else: raise ValueError(mood)
# stem level and pan: the instruments sit in different places, like a small live band
MIXER = dict(drums=(.80, .05), strings=(.62, 0), slow=(.6, 0), trem=(.55, 0), flute=(.95, .18), nylon=(.95, -.3), upright=(1.15, 0), fbass=(1, 0), clarinet=(.75, -.18), trumpet=(.62, .22), trombone=(.7, -.22), horn=(.7, -.1), pizz=(.8, .25), taiko=(1.0, 0))
def render(ev, ins, dur):
    m = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); m.tracks.append(tr); ch = 9 if ins == 'drums' else 0; L = []
    if ins != 'drums': tr.append(mido.Message('program_change', program=I[ins], channel=ch))
    for t, n, d, v in ev: L += [(t, 1, n, v), (t + d, 0, n, 0)]
    L.sort(); last = 0
    for t, on, n, v in L: k = int(round(t * 960)); tr.append(mido.Message('note_on' if on else 'note_off', note=n, velocity=v, channel=ch, time=k - last)); last = k
    with tempfile.TemporaryDirectory() as w:
        m.save(w + '/a.mid'); subprocess.run(['fluidsynth', '-ni', '-q', '-r', str(SR), '-g', '0.7', '-o', 'synth.reverb.active=0', '-o', 'synth.chorus.active=0', '-O', 'float', '-T', 'wav', '-F', w + '/a.wav', SF2, w + '/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); x, _ = sf.read(w + '/a.wav')
    N = int(dur * SR); y = np.zeros((N, 2)); x = x[:N]; y[:len(x)] = x; return y
def room(x, secs=1.3, wet=.17, seed=1):   # one shared room glues the recorded instruments together
    from scipy.signal import fftconvolve, butter, sosfilt
    n = int(secs * SR); r = np.random.default_rng(seed); t = np.arange(n) / SR; ir = r.standard_normal((n, 2)) * np.exp(-t * 5.2 / secs)[:, None]; ir[:int(.012 * SR)] = 0; ir = sosfilt(butter(1, [180, 5200], 'band', fs=SR, output='sos'), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
    return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1) * 2
def score(cues, dur, topic='farm', seed=3):
    b = Band(topic, seed)
    for a, z, mood in cues: b.cue(a, z, mood)
    out = np.zeros((int(dur * SR), 2))
    for ins, ev in b.ev.items():
        g, pan = MIXER.get(ins, (.8, .12)); x = render(ev, ins, dur); out += x * g * np.array([np.sqrt((1 - pan)), np.sqrt((1 + pan))])
    out = room(out); return out / (np.abs(out).max() + 1e-9) * .9
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('--topic', default='farm', choices=TOPICS); p.add_argument('--out', default='demo.wav'); a = p.parse_args()
    sf.write(a.out, score([(0, 9, 'theme'), (9, 12, 'explain'), (12, 15, 'win'), (15, 18, 'button')], 18, a.topic), SR); print('wrote', a.out)
