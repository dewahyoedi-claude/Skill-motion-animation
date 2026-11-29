#!/usr/bin/env python3
"""GFP 2026: bottom 10 of 145 + USA, with key stats -> data/gfp_bottom10.json"""
import json, re, subprocess, time
UA = ['-A', 'Mozilla/5.0']
lst = subprocess.run(['curl', '-sSL', *UA, 'https://www.globalfirepower.com/countries-listing.php'], capture_output=True, text=True).stdout
ent = re.findall(r'country_id=([a-z\-]+)" title="Military strength values of ([^"]+?) for the year 2026".*?PwrIndx: ([0-9.]+)', lst, re.S)
pick = ent[-10:] + [e for e in ent if e[0] == 'united-states-of-america']
def num(s): return int(s.replace(',', '')) if s else None
out = {}
for cid, name, pi in pick:
    h = subprocess.run(['curl', '-sSL', *UA, f'https://www.globalfirepower.com/country-military-strength-detail.php?country_id={cid}'], capture_output=True, text=True).stdout
    t = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', h))
    g = lambda pat: (m.group(1) if (m := re.search(pat, t)) else None)
    out[cid] = {'name': name.strip(), 'rank': [e[0] for e in ent].index(cid) + 1, 'pwrindx': float(pi),
        'active': num(g(r'Active Personnel ([\d,]+)')), 'aircraft': num(g(r'Aircraft Total: Stock: ([\d,]+)')), 'fighters': num(g(r'Fighters: Stock: ([\d,]+)')),
        'tanks': num(g(r'Tanks: Stock: ([\d,]+)')), 'naval': num(g(r'Total Assets: ([\d,]+)')), 'budget_usd': num(g(r'Defense Budget: \$([\d,]+)'))}
    print(out[cid]); time.sleep(1)
json.dump({'source': 'Global Firepower 2026, fetched 2026-11-29', 'countries': out}, open('data/gfp_bottom10.json', 'w'), indent=1)
