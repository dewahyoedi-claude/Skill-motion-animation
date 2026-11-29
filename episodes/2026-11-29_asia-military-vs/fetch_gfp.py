#!/usr/bin/env python3
"""Fetch Global Firepower 2026 stats for the Asian line-up -> data/gfp2026.json (rank, PwrIndx, key stats)."""
import json, re, subprocess, time
IDS = {'china': 'CHN', 'india': 'IND', 'south-korea': 'KOR', 'japan': 'JPN', 'turkey': 'TUR', 'indonesia': 'IDN', 'pakistan': 'PAK',
       'israel': 'ISR', 'iran': 'IRN', 'taiwan': 'TWN', 'vietnam': 'VNM', 'thailand': 'THA', 'saudi-arabia': 'SAU', 'north-korea': 'PRK'}
UA = ['-A', 'Mozilla/5.0']
lst = subprocess.run(['curl', '-sSL', *UA, 'https://www.globalfirepower.com/countries-listing.php'], capture_output=True, text=True).stdout
rank = {cid: (i + 1, float(s)) for i, (cid, s) in enumerate(re.findall(r'country_id=([a-z\-]+)" title="Military strength values of [^"]+? for the year 2026".*?PwrIndx: ([0-9.]+)', lst, re.S))}
def num(s): return int(s.replace(',', '')) if s else None
out = {}
for cid, code in IDS.items():
    h = subprocess.run(['curl', '-sSL', *UA, f'https://www.globalfirepower.com/country-military-strength-detail.php?country_id={cid}'], capture_output=True, text=True).stdout
    t = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', h))
    g = lambda pat: (m.group(1) if (m := re.search(pat, t)) else None)
    out[code] = {'gfp_id': cid, 'rank': rank[cid][0], 'pwrindx': rank[cid][1],
        'active': num(g(r'Active Personnel ([\d,]+)')), 'reserve': num(g(r'Reserve Personnel ([\d,]+)')),
        'aircraft': num(g(r'Aircraft Total: Stock: ([\d,]+)')), 'fighters': num(g(r'Fighters: Stock: ([\d,]+)')),
        'tanks': num(g(r'Tanks: Stock: ([\d,]+)')), 'naval': num(g(r'Total Assets: ([\d,]+)')),
        'submarines': num(g(r'Submarines: ([\d,]+)')), 'carriers': num(g(r'Aircraft Carriers: ([\d,]+)')),
        'budget_usd': num(g(r'Defense Budget: \$([\d,]+)'))}
    print(code, out[code]); time.sleep(1)
json.dump({'source': 'Global Firepower 2026 (globalfirepower.com), fetched 2026-11-29', 'countries': out}, open('data/gfp2026.json', 'w'), indent=1)
