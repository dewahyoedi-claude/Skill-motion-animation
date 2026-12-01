# Characters

All characters are code-drawn. Never describe them to an image model; draw them with `lib/`.

## Bang Bule (host, narrator)
A Western expat who came to Indonesia "for a 2-week holiday… 8 years ago". Friendly, curious, easily amazed, loves sambal now.
Voice: ElevenLabs **James – Natural, Conversational, Warm** (`c1rY2UegY9FCAFayo2PO`, model `eleven_v4`).

| Look | Params | Used in |
|---|---|---|
| Tourist | `outfit:'tourist', skin:'P'` (blond tourist hair, shades on head, hibiscus shirt, camera, backpack) | Part 1 "Day 1" |
| Local | `outfit:'local', skin:'T'` (blond man-bun, tanned, white singlet, wave board shorts, sandals) | Part 1–3 |
| **Bule C** (current default) | `outfit:'local', skin:'T', hair:'crew', stubble:1, shades:'up'` (crew cut, stubble, wayfarer-style shades — never a real brand logo) | Coffee, Africa, banner, profile photo |
| Alpine | `BUL()` — gingham shirt, lederhosen with H-braces, wool socks, Tyrolean hat with feather, shades tucked in the hat band | Liechtenstein |
| Gho | `BUG()` — Bhutanese gho with white lagey cuffs, kera belt, knee socks | Bhutan |
| Jersey | `BUJ()` — plain blue football kit "COMO", blue/white scarf (no real club crest) | Como 1907 |

Other params: `hair` ('quiff', 'curtain', 'crew', 'bun', 'tourist'), `shades` ('on' | 'up' | 0), `mouth`
(grin, smile, smirk, flat, frown, o, bigo, chew, sip, wavy, talk), `eyes` ('normal', 'happy', 'squeeze'), `brow`, `lid`,
`look`, `blush`, `red`, `sweat`, `tears`, `tilt`, `lean`. Set `blinkOff` so stills don't catch a blink.

## The Indonesian crew (`lib/cast.js`)
| Key | Name | Role / look |
|---|---|---|
| `budi` | **Pak Budi** | Kind stranger who helps, warung-kopi regular. Peci, blue check shirt, green sarung, mustache |
| `adit` | **Mas Adit** | Young stranger who helps. Blue cap, red tee, jeans |
| `jali` | **Bang Jali** | Ojek driver. Green helmet and jacket with a generic "OJEK" patch (never a real Gojek/Grab logo) |
| `siti` | **Bu Siti** | The neighbor who always says "Ayo makan!". Pink hijab, purple flower daster |
| `darto` | **Pak Darto** | Night-market sate vendor. Headband, teal apron |
| `raka` | **Raka** | Neighbor kid in SD uniform |
| `dinda` | **Dinda** | Neighbor kid, yellow dress, pigtails |
| `mom` / `momCoat` / `momBatik` | **Mom** | Bang Bule's mom from Europe: blonde bob, glasses. Cardigan, winter coat on arrival, batik in week two |

## Episode guests (reusable)
- `lib/inventors.js`: Cai Lun, Karl Benz, Wilbur & Orville Wright, Alexander Fleming, Momofuku Ando, Tim Berners-Lee.
- `lib/people.js`: Ethiopian woman, Kaldi, Brazilian, Indian woman, Finnish woman, Nigerian, Latina, Yemeni, monk, two Ottomans.
- `lib/elder.js`, `lib/africa_cast.js`: village elder (wax-print robe), Mama (turban).
- `lib/outfits/alpine_cast.js`: prince (crown + ermine), emperor, Napoleon (bicorne), Swiss soldier, villager in dirndl, banker; `miniSoldier()`.
- `lib/outfits/gho.js`: king (generic raven crown + yellow kabney), monk, lady in kira, traffic police, pilot.
- `lib/outfits/jersey.js`: generic players, fan; `photoHead()` can put a real person's cut-out photo head on a cartoon body
  (only CC-licensed photos, credited in the video description).

Real public figures: draw them as generic characters with name tags, or use a properly licensed photo head. Never caricature a real face by hand.
