# LifeToonDaily Crew plugin

![Jake & Crew](skills/jake-and-crew/assets/crew_wardrobe.png)

A Claude Code plugin with three skills:
- **`lifetoon-standard`** (start here): the approved LifeToonDaily house style for every new video, modelled on the Komodo,
  Lake Toba, Sarung and Klakson episodes: 60 s at 60 fps, realistic 3D sets and animals, Jake as sole narrator (Kokoro),
  real Wikimedia photos, maps, fact cards, Bahasa word-by-word captions, original score, thumbnail and SEO. Template:
  `skills/lifetoon-standard/templates/episode/`.
- **`jake-and-crew`**: ask Claude for a Jake (or Jake & friends) video and it plans the shots, writes the scene, previews stills,
  synthesizes the sound and renders a 9:16 MP4, all in code.
- **`lifetoon-3d`** (Lifetoon 3D): the realistic version. Real 3D sets with scanned PBR materials, HDRI skies, soft shadows and
  CC0 scanned props (three.js, rendered on CPU), with the 2D crew acting on top, energetic voices, a loud scene-matched score,
  subtitles, a thumbnail and copy-ready description and tags. Reference: `episodes/2026-12-07_buried_cities/`.
  Setup: `cd skills/lifetoon-3d && npm i`, then `python3 skills/lifetoon-3d/scripts/fetch_assets.py <episode>/assets.json`.

## Install
```
/plugin marketplace add dewahyoedi-claude/Skill-motion-animation
/plugin install lifetoondaily-crew@skill-motion-animation
```
Then just ask, for example: *"Make a 30-second short: Jake and Budi explore a market in Yogyakarta, Budi in batik, market sounds, no narration."*

Requirements on the machine that renders: Node with Playwright, ffmpeg, Python 3 with numpy and scipy.

## What's inside
| Path | What |
|---|---|
| `skills/jake-and-crew/SKILL.md` | the workflow Claude follows |
| `scripts/toonrig.js` | the rig: 4 characters, skeleton, 32 moves (sit, lie down, push-up, kick, punch, handshake, flip, spin…), 13 expressions, 16 outfits, smooth spline poses |
| `scripts/props.js` | background dressing (trees, bushes, flowers, rocks, lamps, benches…) and motion effects (shake, impact, dust, speed lines, wipes) |
| `scripts/world3d.js` | perspective 3D camera: billboards, tiled floor, solid boxes, depth sorting, keyframed moves, Dutch tilt, dolly zoom |
| `scripts/cues.js` | builds the sound spec from a scene's `window.STORY`, so the sound follows the story |
| `scripts/render.js` | scene to preview stills or MP4 (Playwright + ffmpeg) |
| `scripts/soundscape.py` | ambience beds and timed sound effects to WAV |
| `scripts/sheet.js` | character and wardrobe reference sheet to PNG |
| `templates/starter_scene.js` | simplest scene: a list of beats |
| `templates/jungle_walk_scene.js` + `jungle_walk_sound.json` | the first episode (parallax jungle, animals, 5 camera moves) |
| `scripts/depth.js` | the required 3D world look: lit buildings with window depth, roofs, columns, revolved props, sphere trees, brick paving, one-sun shadows |
| `templates/town_square_depth_scene.js` | the approved reference look (v1.4+): detailed 3D town square, orbit and crane-up, 9 s |
| `templates/market_scene.js` + `market_sound.json` | street-market episode with sizzle and chew sounds (flat set: rebuild in 3D before use) |
| `templates/cinematic_drone_scene.js` | cinematic drone story (v1.2): drone, low angle, Dutch tilt, dolly zoom, orbit, story sound, 15 s |
| `templates/action_montage_scene.js` | 3D action montage (v1.1): 8 fast shots, moving camera, impacts, shake, wipes, 12 s |
| `templates/moves_gallery_scene.js` | every human move on one QA sheet |
| `templates/move_test_scene.js` | every move and prop |
| `references/*.md` | characters, moves and poses, outfits, scenes, camera and sound |
| `skills/lifetoon-3d/SKILL.md` | Lifetoon 3D workflow, look standard and QC list |
| `skills/lifetoon-3d/scripts/` | `render3d.js` (renderer), `lib3d.js` (PBR set helpers), `fetch_assets.py` (CC0 asset download) |
| `skills/lifetoon-3d/templates/episode/` | a complete episode to copy: lines, TTS, timeline + lip-sync, shots, 8 sets, score, thumbnail |
| `skills/lifetoon-3d/references/` | asset catalogue and set recipes |

Quick manual use:
```
cd skills/jake-and-crew
node scripts/render.js templates/starter_scene.js --preview 1,5,9
node scripts/render.js templates/action_montage_scene.js montage.mp4
python3 scripts/soundscape.py templates/jungle_walk_sound.json jungle.wav
node scripts/render.js templates/jungle_walk_scene.js jungle.mp4 --audio jungle.wav
```
