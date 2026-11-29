#!/usr/bin/env python3
"""Random winner-stays bracket + auto 'why' cards from GFP 2026 data -> data/bracket.json"""
import json, random
D = json.load(open('data/gfp2026.json'))['countries']
NAME = {'CHN': 'China', 'IND': 'India', 'KOR': 'South Korea', 'JPN': 'Japan', 'TUR': 'Türkiye', 'IDN': 'Indonesia', 'PAK': 'Pakistan', 'ISR': 'Israel',
        'IRN': 'Iran', 'TWN': 'Taiwan', 'VNM': 'Vietnam', 'THA': 'Thailand', 'SAU': 'Saudi Arabia', 'PRK': 'North Korea'}
FIELDS = [('active', 'active troops'), ('aircraft', 'aircraft'), ('fighters', 'fighter jets'), ('tanks', 'tanks'), ('naval', 'naval vessels'), ('submarines', 'submarines'), ('budget_usd', 'defence budget')]
def fmt(f, v):
    if f == 'budget_usd': return f'${v / 1e9:.1f}B' if v < 1e11 else f'${v / 1e9:.0f}B'
    return f'{v:,}'
SEED = 2026
rng = random.Random(SEED); order = list(D)
while True:                       # random shuffle; keep re-drawing until the No.1 enters last (the final is the big one)
    rng.shuffle(order)
    if order.index(min(D, key=lambda c: D[c]['rank'])) == len(order) - 1: break
champ, fights = order[0], []
for ch in order[1:]:
    a, b = D[champ], D[ch]; w, l = (champ, ch) if a['rank'] < b['rank'] else (ch, champ)
    W, L = D[w], D[l]
    adv = sorted([(W[f] / max(1, L[f]), f, lab) for f, lab in FIELDS if W[f] and L[f] is not None and W[f] > L[f]], reverse=True)[:3]
    counter = sorted([(L[f] / max(1, W[f]), f, lab) for f, lab in FIELDS if L[f] and W[f] is not None and L[f] > W[f]], reverse=True)[:1]
    why = [(f'Bigger budget' if f == 'budget_usd' else f'More {lab}') + f': {fmt(f, W[f])} vs {fmt(f, L[f])}' for _, f, lab in adv]
    but = [f'{NAME[l]} has ' + ('a bigger ' if f == 'budget_usd' else 'more ') + f'{lab} ({fmt(f, L[f])} vs {fmt(f, W[f])})' for _, f, lab in counter] or [f'{NAME[l]} trails on every key stat']
    gap = L['rank'] - W['rank']
    whyf = [f for _, f, _ in adv]; butf = counter[0][1] if counter else None
    fights.append({'whyf': whyf, 'butf': butf, 'champ': champ, 'chal': ch, 'winner': w, 'loser': l, 'margin': 'CLEAR WIN' if gap >= 8 else 'CLOSE WIN',
                   'wrank': W['rank'], 'lrank': L['rank'], 'wpi': W['pwrindx'], 'lpi': L['pwrindx'], 'why': why, 'but': but})
    print(f"{NAME[champ]:12s} vs {NAME[ch]:12s} -> {NAME[w]:12s} ({fights[-1]['margin']}, #{W['rank']} vs #{L['rank']}) | {'; '.join(why)} | but {'; '.join(but)}")
    champ = w
json.dump({'seed': SEED, 'order': order, 'names': NAME, 'fights': fights, 'stats': D}, open('data/bracket.json', 'w'), indent=1, ensure_ascii=False)
