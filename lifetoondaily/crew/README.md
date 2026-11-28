# ToonRig: Jake & Friends character rig (LifeToonDaily)

![Crew wardrobe sheet](crew_wardrobe.png)

**Download:** `JakeAndFriends_pack.zip` contains the rig (`toonrig/`), Jake's identity card (`host/`), the move-test reel
`toonrig/JakeAndFriends_MoveTest.mp4`, and all the code below.

A code-drawn cartoon rig (pure SVG, no AI services or credits) for the LifeToonDaily crew:

| Character | Look | Default outfit |
|---|---|---|
| **Jake** (host) | fair skin, spiky black hair, round glasses, mole under left eye | Explorer |
| **Emma** | fair skin, freckles, wavy auburn hair, green eyes, small earrings | Casual |
| **Kwame** | dark brown skin, short coily hair, full short beard, tall & broad | Casual |
| **Budi** | warm tan skin, neat side-parted black hair | Casual |

## Skeleton
Every character has a pelvis, a bendable spine, neck/head (tilt), shoulders → **elbows** → wrists (hands: open / fist / point),
hips → **knees** → ankles (shoe follows the foot angle). Side view (faces right, `facing:-1` mirrors) and front view.
Ground contact is automatic (feet, knees, hands or bottom touch the floor depending on the pose).

## Moves (`ToonRig.MOVES`)
Side: `idle walk run sneak jump crawl climb sitChair sitGround kneel point waveSide pickup slipFall`
Front: `idleFront waveFront cheer dance(t,T,variant) talkFront jumpFront shrug`
Cycles take a time `t`; one-shots (`jump`, `pickup`, `slipFall`, `jumpFront`) run from t=0 to their duration.
Make new poses with `ToonRig.pose({...})` and blend them with `ToonRig.keyed(t, [[time, pose], ...])`.

## Expressions (`ToonRig.EXPR`)
`neutral happy laugh surprised curious sad scared angry thinking determined dizzy talkA talkO` + `blink:true`.

## Wardrobe (`ToonRig.OUTFITS`), swap any time with `outfit:'<id>'`
- Jake: `jake_explorer jake_casual jake_rain jake_formal`
- Emma: `emma_casual emma_dress emma_explorer emma_winter`
- Kwame: `kwame_casual kwame_print kwame_explorer kwame_formal`
- Budi: `budi_casual budi_batik (batik shirt + peci) budi_explorer budi_formal`
New outfits are plain data: top (colour, sleeve short/rolled/long/none, neck, buttons, pocket, pattern, coat length),
bottom (pants/shorts/skirt), shoes (boots/sneakers/sandals/flats/formal), hat (peci/explorer/sunhat/cap), extras (backpack, tie, scarf, necklace).
Patterns available: `batik`, `print`, `floral`.

## Use
```js
const R = require('./toonrig.js');           // or <script src="toonrig.js"> → window.ToonRig
svg = `<defs>${R.defs()}</defs>` + R.draw('jake', { x: 540, y: 1500, scale: 1, pose: R.MOVES.run(t), expr: 'determined', outfit: 'jake_casual', t });
R.where('budi', opts, 'wrist_f')             // screen position of a joint (to hold props)
```
Files: `toonrig.js` (rig), `clip_scene.js` + `clip_build.js` (the move-test reel), `crew_wardrobe.png` (reference sheet),
`JakeAndFriends_MoveTest.mp4` (42 s test reel). Rendering needs Node + Playwright + ffmpeg.
