---
name: jake-and-crew
description: Make LifeToonDaily cartoon videos (vertical YouTube Shorts / Reels / TikToks) and stills starring the fixed crew, Jake (host), Emma, Kwame and Budi, drawn and animated entirely in code (SVG + Playwright + ffmpeg, synthesized sound, no AI image/video services or credits). Use when the user asks for a Jake / Jake & friends / LifeToonDaily / "the crew" video, episode, short, scene, character sheet, new outfit, new pose or move, or a new crew member.
---

# Jake & Crew

Every video uses the same four characters, drawn by `scripts/toonrig.js`. Their faces, hair, skin, build and colour
palette are **locked**: never redraw them by hand or describe them to an image model. Only the outfit, pose,
expression, scene and camera change per story.

| Character | Identity (locked) | Default outfit |
|---|---|---|
| **Jake** (host) | fair skin, spiky black hair, big round glasses, mole under his LEFT eye, rosy cheeks | `jake_explorer` |
| **Emma** | fair skin, freckles, wavy auburn shoulder-length hair, green eyes, small gold earrings | `emma_casual` |
| **Kwame** | dark brown skin, short coily hair, short full beard, tall and broad | `kwame_casual` |
| **Budi** | warm tan skin, neat side-parted black hair | `budi_casual` |
| **Bang Bule** (`bule`) | fair rosy skin, blond swept-up quiff, blue eyes, short blond beard, tall | `bule_bali` |

Reference picture: `assets/crew_wardrobe.png` (all four in every outfit, plus side views).

## Requirements
Node with Playwright (`require('playwright')`), ffmpeg, Python 3 with numpy + scipy (`pip install numpy scipy`).
Check they exist before starting; install only what is missing.

## Workflow

1. **Agree the brief before rendering anything.** Confirm: story / beats, which crew members, outfits, setting,
   length (Shorts: 15–60 s), sound (ambience only, or with SFX; narration only if the user asks), and anything they
   said not to do. If the user says "don't make the video before I confirm", show options or stills and stop.
2. **Plan shots** in a short table: time, who, move, expression, outfit, camera, transition. Never two identical
   camera moves in a row; keep every character doing something (idle breathing counts) — no frozen poses over ~2 s.
3. **Write the scene** as a scene file (contract in `references/scenes.md`). Start from a template:
   - `templates/starter_scene.js`: simple stage plus a list of beats. Best for most stories.
   - `templates/jungle_walk_scene.js`: full parallax forest episode (5 camera moves, leaf wipes, sniffing animals).
     Copy it for nature episodes; swap `CAST`/`OUTFIT`.
   - `templates/market_scene.js`: street-market episode (stalls, crowd, cloth wipes, characters holding props).
   - `templates/move_test_scene.js`: every move and prop (table, ladder, chair, coconut, banana, puff, stars, notes).
4. **Preview stills** of key moments and look at them yourself before rendering the whole clip:
   `node scripts/render.js scene.js --preview 1.5,6,12.4 --outdir preview`
   Check: feet on the floor, hands not covering faces, props lined up, nobody cropped, text inside the safe zone
   (not in the bottom 20% or at the right edge, where the Shorts UI sits).
5. **Sound**: write a spec and run `python3 scripts/soundscape.py sound.json sound.wav`. Beds: `jungle forest beach rain
   night city market room`; effects: `step sniff whoosh pop boing thud toucan bird chime sizzle chew`. Time every effect to the
   scene (footsteps from the walk period, a whoosh on each wipe, a pop on outfit changes, a thud on landings).
   `templates/jungle_walk_sound.json` is a complete example.
6. **Render**: `node scripts/render.js scene.js out.mp4 --audio sound.wav` (1080×1920, 30 fps, H.264, AAC,
   loudness-normalised to −16 LUFS). Then pull 4–6 frames from the MP4 with ffmpeg and inspect them.
7. **Deliver**: the MP4, a thumbnail frame (the most expressive moment), a title under 60 characters, a 2–3 line
   description, and hashtags (`#LifeToonDaily #Shorts` + 3–6 topic tags). Never upload or post anywhere unless the
   user explicitly asks.

## Using the rig (quick reference)
```js
const R = window.ToonRig;                       // in scene files (Node: require('./scripts/toonrig.js'))
R.draw('emma', { x, y: FLOOR, scale: 1, facing: 1, pose: R.MOVES.run(t), expr: 'determined', outfit: 'emma_explorer', blink, t })
R.where('budi', sameOpts, 'wrist_f')            // joint position on screen: hold props, aim speech bubbles
```
- Moves (side view): `idle walk run sneak jump crawl climb sitChair sitGround kneel point waveSide pickup slipFall`.
- Moves (front view): `idleFront waveFront cheer dance(t,T,variant) talkFront jumpFront shrug`.
- Expressions: `neutral happy laugh surprised curious sad scared angry thinking determined dizzy talkA talkO` + `blink`.
- Talking: alternate `talkA`/`talkO` about 8 times a second while the line plays; `talkFront` adds hand gestures.
- New poses: `R.pose({...})` and `R.keyed(t, [[time, pose], ...])`; details and angle conventions in `references/moves.md`.
- Outfits and adding new ones: `references/outfits.md`. Characters and adding a crew member: `references/characters.md`.

## Rules
- **Consistency first.** Use the rig's characters as they are. A new look is a new *outfit*, never a changed face, skin,
  hair or body. Changing a character's identity needs the user's explicit OK, then update `toonrig.js` and the
  reference sheet (`scripts/sheet.js`) so every later video matches.
- **Respectful clothing and settings.** Dress characters in everyday clothing that is accurate for the place and era; no
  costume-shop or caricature versions of a culture. Ceremonial or religious dress appears only when the story is about
  that occasion. Ethnicity is never a joke or a punchline.
- **Facts.** If an episode teaches history or culture, research it, keep sources, and mark legends as legends.
- **Never ship** a render with: a face covered by a hand for more than a moment, a character floating or sinking
  through the floor, a cropped head during a key line, a scene error in the render log, or audio out of sync.
- Work in a project folder (`episodes/<date>_<slug>/`): scene.js, sound.json, preview/, final MP4, post text.
