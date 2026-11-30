# World Food Championship: winner stays in the ring (120 s, 9:16)

**Format:** 15 dishes, 14 fights. Two dishes fight; the winner keeps the belt and faces the next challenger, drawn at random,
until it loses. The last dish holding the belt is the champion.
**Judge (so results aren't made up):** TasteAtlas Awards 2025/26 "100 Best Dishes in the World", built from ~450,000 ratings of
11,781 dishes. Higher-rated dish wins. **KO** = clear gap (5+ places or 0.05+ stars). **TKO** = close fight.
**Draw:** the challenger order is shuffled; I picked the shuffle with the best drama (the No. 1 dish enters last).

| # | Champion | Challenger | Result | Why (TasteAtlas 25/26) |
|---|---|---|---|---|
| 1 | Phở bò 🇻🇳 | Sushi (sake nigiri) 🇯🇵 | **Sushi, TKO** | 4.35 vs 4.34 |
| 2 | Sushi 🇯🇵 | Yokohama-style ramen 🇯🇵 | **Ramen, KO** | 4.43 vs 4.35 |
| 3 | Ramen 🇯🇵 | Butter chicken 🇮🇳 | **Ramen, KO** | 4.43 vs #66 (≈4.35)* |
| 4 | Ramen 🇯🇵 | Birria tacos 🇲🇽 | **Birria, KO** | #9, 4.49 vs 4.43 |
| 5 | Birria 🇲🇽 | Amritsari kulcha 🇮🇳 | **Birria, KO** | #9 vs #17 |
| 6 | Birria 🇲🇽 | Pizza Napoletana 🇮🇹 | **Pizza, KO** | #2 vs #9 |
| 7 | Pizza 🇮🇹 | Arroz tapado 🇵🇪 | **Pizza, KO** | #2 vs #7 |
| 8 | Pizza 🇮🇹 | Komplet lepinja 🇷🇸 | **Pizza, KO** | #2 vs #8 |
| 9 | Pizza 🇮🇹 | **Beef rendang 🇮🇩** | **Pizza, KO** | #2 vs outside the top 20 (not in 2026's top 20)* |
| 10 | Pizza 🇮🇹 | Kontosouvli 🇬🇷 | **Pizza, TKO** | #2 vs #6 |
| 11 | Pizza 🇮🇹 | Sate kambing 🇮🇩 | **Pizza, TKO** | #2 vs #4 |
| 12 | Pizza 🇮🇹 | Cağ kebabı 🇹🇷 | **Pizza, TKO** | #2 vs #5 |
| 13 | Pizza 🇮🇹 | Tajarin al tartufo 🇮🇹 | **Pizza, TKO** (Italian derby) | #2 vs #3 |
| 14 | Pizza 🇮🇹 | **Vori-vori 🇵🇾** | **VORI-VORI, TKO! Upset!** | #1 vs #2 |
\* Ramen, sushi and phở aren't in the published top 10, so their order comes from their TasteAtlas star scores; butter chicken's
place (#66) is from news coverage. Rendang's exact 2026 rank wasn't found; coverage of the 2026 top 20 doesn't include it. Exact positions for these four should be double-checked on tasteatlas.com before posting.

## Timeline (120 s)
| Time | Part | On screen |
|---|---|---|
| 0–8 s | Intro | Spotlights, ring, belt spins in; "WORLD FOOD CHAMPIONSHIP"; 14 dishes flash by |
| 8–56 s | Fights 1–6 (8 s each) | VS screen (1.5 s) → **TASTE METER face-off** (3 s): the dishes lean in face to face, the needle shakes and swings, the score boxes count up, the tug-of-war bar pushes → clash + KO/TKO stamp, winner raises the belt (3.5 s) |
| 56–81 s | Fights 7–12, quick-fire (≈4 s each; rendang gets a short spotlight) | Pizza's winning streak counter: 1… 2… 3… 4… 5… 6 |
| 81–89 s | Fight 13: Italian derby | Pizza vs tajarin, slow-motion clash |
| 89–106 s | Fight 14: the final | Lights dim, "ONE LAST CHALLENGER…", vori-vori walks in, huge clash, upset TKO |
| 106–120 s | Champion | Confetti, belt on vori-vori, "Disagree? Fight it out in the comments! 👇" |

## Announcer script (boxing-ring style)
- **Intro:** "Ladies and gentlemen… welcome to the WORLD FOOD CHAMPIONSHIP! Fourteen dishes. One belt. Winner stays in the ring! Let's… get… COOKING!"
- **1:** "From Vietnam, phở! From Japan, sushi!… So close! TKO! Sushi wins by a grain of rice!"
- **2:** "Here comes ramen! A Japanese civil war!… KO! Ramen slurps the champ!"
- **3:** "Butter chicken steps in!… KO! Ramen stays standing!"
- **4:** "From Mexico, birria tacos! Dip… dunk… KO! New champion!"
- **5:** "Amritsari kulcha from India!… KO! Birria defends the belt!"
- **6:** "Ohhh! It's PIZZA NAPOLETANA!… KO! Pizza takes the crown!"
- **7–12 (quick-fire):** "Peru!… KO! Serbia!… KO! From Indonesia, the king of slow-cooked beef… RENDANG!… KO! Greece!… TKO! Satay!… TKO! Turkey!… TKO! Pizza is unstoppable!"
- **13:** "An Italian derby! Truffle pasta versus pizza!… TKO! Pizza by a whisker!"
- **14:** "One… last… challenger. A little soup from Paraguay… VORI-VORI!… I can't believe it! TKO! The soup takes down the pizza!"
- **Champion:** "Your undisputed world food champion… VORI-VORI, from PARAGUAY! Disagree? Fight it out in the comments!"

## Look
- **Taste meter (every fight):** a neon speedometer between the two dishes (red corner left, blue corner right). The needle jitters with ghost trails, swings back and forth, then slams toward the winner: far for a KO, just past the middle for a TKO. Score boxes count up to the real TasteAtlas number (★ score, or #rank). A tug-of-war power bar pushes toward the winner, with a lightning bolt between the dishes. Quick-fire fights show a 1-second version. See `mock/0_taste_meter.jpg`.
- **Food:** code-drawn semi-real cartoon dishes (`foods.js`, see `mock/4_fighters_lineup.jpg`), so they can bounce, squash and slam into each other.
- **Ring:** code-drawn arena with ropes, spotlights, crowd silhouettes and camera flashes; VS screens split red/blue with flags.
- **Effects:** health bars, impact stars, screen shake, KO/TKO stamps, winning-streak counter, belt, confetti.
- **Sound:** synthesized bell "ding-ding", punches, crowd roars (code, 0 credits) + the free offline announcer voice (Piper).

## Credits: 0 (by request)
| Tool | What | Credits |
|---|---|---|
| Code-drawn food (`foods.js`) | all 15 dishes, semi-real cartoon style | 0 |
| Piper (free, offline text-to-speech, runs on this machine) | announcer voice "Ryan", with arena echo, bass and compression added | 0 |
| Code: ring, VS screens, effects, sound, render | everything else | 0 |
| ElevenLabs / Higgsfield | not used | 0 |

ElevenLabs balance stays at 8,652 of 10,000.
