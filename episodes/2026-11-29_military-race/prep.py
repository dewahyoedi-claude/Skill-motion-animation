#!/usr/bin/env python3
"""Military strength index per country per year from Correlates of War NMC v7 (1816-2022).
index = average of (share of world military expenditure, share of world military personnel), in %.
If one part is missing (-9) for a country-year, the other part alone is used. Writes data/series.json."""
import csv, json, collections
rows = list(csv.DictReader(open('data/NMC-70-abridged.csv')))
Y0, Y1 = 1880, 2022
# merge successor states into one line
ALIAS = {'GFR': 'GMY'}          # West Germany 1955-90 continues the Germany line
tot = collections.defaultdict(lambda: [0.0, 0.0]); val = {}
for r in rows:
    y = int(r['year'])
    if y < Y0 or y > Y1: continue
    me, mp = float(r['milex']), float(r['milper'])
    if me > 0: tot[y][0] += me
    if mp > 0: tot[y][1] += mp
    val[(r['stateabb'], y)] = (me, mp)
idx = collections.defaultdict(dict)
for (s, y), (me, mp) in val.items():
    parts = [p for p in ((me / tot[y][0]) if me >= 0 and tot[y][0] else None, (mp / tot[y][1]) if mp >= 0 and tot[y][1] else None) if p is not None]
    if not parts: continue
    s2 = ALIAS.get(s, s)
    if s2 in idx and y in idx[s2] and s2 != s: continue  # keep unified Germany if both exist
    idx[s2][y] = 100 * sum(parts) / len(parts)
# which countries ever reach the top 6
top = collections.Counter()
for y in range(Y0, Y1 + 1):
    rank = sorted(((idx[s][y], s) for s in idx if y in idx[s]), reverse=True)[:6]
    for _, s in rank: top[s] += 1
print('years in top 6:', top.most_common(20))
for y in (1880, 1900, 1913, 1918, 1930, 1940, 1944, 1950, 1970, 1990, 2000, 2010, 2022):
    rank = sorted(((round(idx[s][y], 1), s) for s in idx if y in idx[s]), reverse=True)[:8]
    print(y, rank)
json.dump({s: idx[s] for s in idx}, open('data/series_all.json', 'w'))

# ------------------------------------------------------------ the lines shown in the video
SHOW = ['USA', 'RUS', 'CHN', 'UKG', 'FRN', 'GMY', 'JPN', 'ITA', 'AUH', 'IND', 'PRK', 'TUR', 'SPN', 'ROK', 'POL', 'ETH', 'TAW', 'IRN', 'SAU', 'DRV']
out = {}
for s in SHOW:
    ys = sorted(idx[s]); d = {}
    for y in range(ys[0], ys[-1] + 1):
        if y in idx[s]: d[y] = round(idx[s][y], 3)
        else:  # short gaps (e.g. Russia 1917-1921): interpolate, flag as gap
            a = max(k for k in ys if k < y); b = min(k for k in ys if k > y)
            d[y] = round(idx[s][a] + (idx[s][b] - idx[s][a]) * (y - a) / (b - a), 3); d[f'gap{y}'] = 1
    out[s] = d
json.dump(out, open('data/series.json', 'w'))
print({s: (min(int(k) for k in out[s] if not str(k).startswith('gap')), max(int(k) for k in out[s] if not str(k).startswith('gap'))) for s in out})
print('gaps:', {s: [k for k in out[s] if str(k).startswith('gap')] for s in out if any(str(k).startswith('gap') for k in out[s])})
