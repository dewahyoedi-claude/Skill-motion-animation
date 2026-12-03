# Characters

All four live in `CHARACTERS` in `scripts/toonrig.js`. A character is data: palette, hair style, facial features,
body proportions and a default outfit. The drawing code is shared, so every character moves with the same skeleton.

| Field | Jake | Emma | Kwame | Budi |
|---|---|---|---|---|
| skin / shadow | `#F2C7A4` / `#DFA582` | `#F7D3BD` / `#E6B49A` | `#7A4A2C` / `#5E3720` | `#C98D5E` / `#AE7346` |
| hair (style) | `#1F1A1A` spiky | `#B8732F` wavy | `#151010` coily | `#141212` sidepart |
| eyes | dark brown | green `#2F5E3A` | dark brown | dark brown |
| features | `glasses`, `mole` (left eye) | `freckles`, `lashes`, `earrings` | `beard`, `nose:'wide'` | (clean-shaven) |
| scale `body.s` | 1.00 | 0.94 | 1.06 | 0.96 |
| shoulders `body.sw` | 64 | 54 | 72 | 62 |

Body fields: `Lt` torso length, `Ln` neck-to-head-centre, `arm:[upper, fore]`, `leg:[thigh, shin]`,
`w:{arm, fore, thigh, shin}` limb thickness, `head:[rx, ry]`, `waist` (front-view taper), `side` (side-view torso width).

## Personalities (for writing stories)
- **Jake**: the curious host who asks the questions; easily amazed, a bit clumsy (he's the one who slips on bananas).
- **Emma**: organised and adventurous; reads the map and knows the plants.
- **Kwame**: calm, strong and funny; the friend who climbs first and laughs loudest.
- **Budi**: friendly local guide energy; knows the food, the shortcuts and the stories.
- **Bang Bule** (`bule`): the friendly Western foreigner who speaks Indonesian with an accent; hosts fact/ranking Shorts.
  Outfits `bule_bali` (teal floral shirt, shorts, sandals), `bule_casual`, `bule_formal`; hair style `quiff`; narrated with Kokoro `am_fenrir`.

These are suggestions; follow the user if they define the characters differently.

## Adding a new crew member
1. Agree the look with the user first (age, skin tone, hair, one or two distinctive features, build, default outfit).
2. Add an entry to `CHARACTERS` by copying the closest existing one. Reuse a hair style (`spiky`, `wavy`, `coily`,
   `sidepart`) or add a new one in **both** `hairFront()` and `headSide()` (front and back layers for long hair).
3. Feature flags that already work: `glasses`, `mole`, `freckles`, `lashes`, `earrings:<colour>`, `beard`, `mustache`,
   `nose:'wide'`. New ones go in `faceFront()` and `headSide()`.
4. Give them at least a casual outfit (`<id>_casual`) in `OUTFITS`.
5. Run `node scripts/sheet.js check.png --chars <id>` and look at the front and side views; then render a short
   walk, jump and wave to check limbs and ground contact.
6. Keep the design respectful: no exaggerated ethnic features, and distinct people, not stereotypes.
