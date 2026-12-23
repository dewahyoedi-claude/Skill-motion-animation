---
name: jake-and-crew
description: Make LifeToonDaily videos (vertical YouTube Shorts / Reels / TikToks, 1080x1920) and stills starring the fixed 2D crew, Jake (host), Emma, Kwame and Budi, in the Lifetoon 3D look (realistic three.js world with scanned materials, moving background people, animals and vehicles, cinematic lighting and camera, topic music on recorded instruments, lip-sync, drama dialogue with a science explanation, subtitles, thumbnail, title and hashtags), made in code with no AI image/video credits. Also human actions (sit, push-ups, kicks, flips, handshakes, throws) and a drawn cartoon look on request. Use when the user asks for a Jake / Jake & friends / LifeToonDaily / Lifetoon 3D video, episode, short, scene, documentary or explainer, realistic 3D remake, character sheet, new outfit, pose or move, or a new crew member.
---

# Jake & Crew (v2.0)

Every video uses the same four characters, drawn by `scripts/toonrig.js`. Their faces, hair, skin, build and colour
palette are **locked**: never redraw them by hand or describe them to an image model. Only the outfit, pose,
expression, scene and camera change per story.

| Character | Identity (locked) | Default outfit |
|---|---|---|
| **Jake** (host) | fair skin, spiky black hair, big round glasses, mole under his LEFT eye, rosy cheeks | `jake_explorer` |
| **Emma** | fair skin, freckles, wavy auburn shoulder-length hair, green eyes, small gold earrings | `emma_casual` |
| **Kwame** | dark brown skin, short coily hair, short full beard, tall and broad | `kwame_casual` |
| **Budi** | warm tan skin, neat side-parted black hair | `budi_casual` |

Reference picture: `assets/crew_wardrobe.png` (all four in every outfit, plus side views).

## Two looks, one skill
- **Realistic 3D (default, "Lifetoon 3D")**: every new video, unless the user asks otherwise. Real 3D world, flat 2D crew on top. Everything below describes it.
- **Drawn cartoon**: only when the user asks for a cartoon or a quick drawn draft. Read `references/cartoon_look.md` (workflow, camera, sets, props, sound).
The rules marked "user's standing rule" hold for both looks.

Approved realistic look: `assets/look_reference.jpg`, thumbnail `assets/thumbnail_reference.jpg` (episode `2026-12-07_buried_cities`).

## Show the plan first (user's standing rule, every video)
**Before any production step (voice generation, sound mix, full render), always show the user, in chat and in their language:**
1. **Narration**: the narrator's full text, line by line.
2. **Visual scenes**: a table with time, setting, action, camera, on-screen text.
3. **Dialogue**: every character's lines, with who speaks and the emotion.
4. **ElevenLabs cost**: credits for the whole batch from `estimate_only: true`, the balance now and after (see "ElevenLabs voices").
5. **Scene screenshots**: a preview still of every scene (`--preview`, checked by you first), sent with SendUserFile.
Stills need no voices: build the scene on estimated line times (about 2.5 words a second) and swap in the real times later.
Then wait for the user's OK before generating voices or rendering. If the script or a scene changes afterwards, show the changed
parts and the new cost again before going on.

## Drama dialogue: two methods, mockery, proof, science (user's standing rule, every story video)
The user asked for this conversation technique in every character video: **a narrator explains; one person does it the right way; another does
the same thing with a different method and honestly believes that one is right; the right one is contradicted and mocked, but in the end
proves it with a better result, and science explains why.**

**Roles**
- **Narrator**: a separate voice. Sets up the question, comments briefly on turns, gives the science. Never takes a side before the result.
- **The right one**: calm and specific, answers mockery with one short line and keeps working. Never lectures, never insults back.
- **The challenger**: same task, other method, with a reason that sounds sensible ("more seeds, more corn"). Confident, never stupid.
- **Optional onlookers**: laugh or side with the challenger, then change their minds when the result shows.

**Beats** (60 s; scale for other lengths; about 130 to 150 spoken words in all)
| Time | Beat | What happens |
|---|---|---|
| 0-4 s | Hook | The challenger's bold claim or a mocking line, already in action |
| 4-10 s | Clash | The right one disagrees. Same task, same tools, same conditions: a fair test. The narrator names the question |
| 10-20 s | Two methods | Each works their own way and says why, shown side by side |
| 20-28 s | Mockery | The challenger (and onlookers) laugh, object, doubt. **At least 2 objections or taunts**, each with a short, calm reply. An early sign seems to favour the challenger |
| 28-36 s | Turn | The result. Silence, the challenger's face drops, the right one's better result is seen, with a number or a clear comparison |
| 36-52 s | Science | The narrator explains why in 2 or 3 causes, each shown physically in the picture |
| 52-60 s | Payoff | The challenger admits it, often with a joke at their own expense; the right one shares the method, no gloating. Last line: a question for the viewers |

**Dialogue rules**
1. Lines are short (3 to 10 words), spoken language, and react to the line before: claim, objection, comeback. No speeches.
2. Tension rises line by line. Every line changes something: a new claim, doubt, laugh, sign or result.
3. Give each line an emotion (proud, laughing, doubtful, calm, shocked, embarrassed) that drives face, gesture, voice, camera, light and music:
   mockery = close-ups and a cheeky cue; doubt = quieter, cooler light; proof = golden light and the win cue.
4. **Mockery is about the method or the idea only** ("Is that a farm or a cemetery? So empty!"). Never about body, skin, origin, religion, gender,
   disability or poverty; no slurs, threats or violence. The story never rewards it: the mocker is proven wrong and makes peace.
5. **The science must be true.** Check the facts and numbers before writing; say when a figure is an illustration, and name the limits (the best
   method can depend on conditions). If the "right" method is not really better, choose another topic.
6. Follow the user's casting. Otherwise vary who is right from video to video, so no character is always the fool.
7. In the plan shown to the user, label every line with speaker, role and emotion, and mark the beats, so the drama can be approved first.

**Example (Indonesian, planting corn)**
> KWAME (bangga): "Makin rapat, makin banyak panennya!" / JAKE (tenang): "Jagung juga butuh ruang."
> KWAME (tertawa): "Itu kebun atau kuburan? Kosong begitu!" / JAKE (tersenyum): "Kita lihat waktu panen."
> KWAME (mengejek): "Lihat, punyaku sudah hijau penuh!" / JAKE (santai): "Hijau belum tentu berisi."
> NARATOR: "Tiga bulan kemudian..." / KWAME (kaget): "Lho... kok ompong semua?" / JAKE: "Punyaku penuh. Mau kuajari?"
> NARATOR: "Tanaman yang terlalu rapat berebut cahaya, air, dan nitrogen." / KWAME (malu): "Jadi... yang kosong itu otakku."

## Living 3D scenes: realistic 3D world, 2D crew, everything moving (user's standing rule, every video)
The user asked for this look and wants it kept: **"3D realistic visuals, full of relevant objects that are active, cinematic camera
movement, but the characters stay the same 2D"**, and **"visual objects must be dynamic and active"** (background farmers carrying
water, chickens running, leaves falling, a tractor driving past).
1. **World**: realistic 3D set with real materials, light, shadows and scale. **The crew keep their exact flat 2D design.**
2. **No dead background.** Every outdoor or busy shot shows at least **5 things moving at once**, in three depths:
   near (falling leaves, grass in the wind, butterflies), middle (animals running or pecking, workers, water), far (vehicles with dust,
   smoke, wind pump, birds, clouds). At least **2 background people do a real job** (carry water, hoe, water plants, carry harvest).
3. **Relevant**: each moving object belongs to the topic and place (farm: farmers, tractor, chickens, sprinklers; city: traffic,
   vendors, cyclists; sea: boats, gulls, fishermen; kitchen: steam, boiling pots, hands at work). No random filler.
4. **It explains**: the key fact also happens physically in 3D (seeds land, crops grow, roots drink, a balance tips, crates fill).
5. **Cinematic camera in every shot**: drone dive, crane, orbit, dolly, push-in, low arc, a dive below ground, with a little roll.
   Never a locked-off camera, never two identical moves in a row. Aim with a look-at helper (`LA` in the template).
6. **The story stays readable**: movers pass behind the crew, never cover a face, label or subtitle, and never cross in front of the
   crew (the 2D overlay is drawn on top). Hide animals in tight top-down shots. Movement never stops during dialogue.

### Tools for it: `scripts/props3d.js` and `templates/living_farm`
`import * as P3 from 'lifetoon/props3d.js'` in `sets3d.js` (the renderer maps `lifetoon/` to this skill's scripts). Every mover has
`update(t, camera)`; collect them in an array and update all of them each frame.
| Mover | Call |
|---|---|
| Background people at work (flat 2D style, but real objects in the set, so crops and walls hide them correctly) | `P3.farmer(L, {act:'carry'|'hoe'|'water'|'basket', x, x1, z, ph, speed, shirt})` |
| Chickens running in a flock / walking and pecking | `P3.runner(L, {x0,x1,z,n})`, `P3.chicken(L, {x,z,r,seed,col})` |
| Falling leaves, butterflies, windy grass | `P3.leaves(L, n, [x0,x1,y1,z0,z1])`, `P3.butterflies`, `P3.grass` |
| Tractor with dust (one ploughing far away, one passing close) | `P3.tractor(L, {x0,x1,z,speed,ph,col})` |
| Water and wind | `P3.sprinkler`, `P3.canal`, `P3.windpump`, `P3.scarecrow`, `P3.house` (chimney smoke), `P3.banana` |
| Crops, cobs, seeds, balance | `P3.crop(L, plants, {thin})` with `.set({g, yellow, lean})`, `P3.ear`, `P3.seeds`, `P3.balance` |

`templates/living_farm` is the full example (episode `2026-12-23_lomba_jagung_3d`): farm, cut-away with roots, trial plots. Copy it for a
new living scene and write new movers the same way (a function that returns `{update(t, camera)}`). Tips learned there:
- A 3D object in a 2D hand: `handEar()` / `unproj()` in `shots.js` places it at the wrist's 3D position, under the hand drawing.
- Grass, soil and distant terrain: use `only: 'cna'` (no roughness map), otherwise they sparkle white in the sun.
- `hash(i)` with a missing argument gives NaN and the object silently disappears: use the wrapper with defaults.
- Trees: use `P3.tree` (25k triangles, crown sways). The scanned `jacaranda_tree` really has 3.9 M triangles and doubles the render time.
  Profile a set with `LT3D.renderer.info.render.triangles` in the page; stay under about 1.7 M.
- Long renders: add `--frames DIR`, then the same command resumes after an interruption (about 0.7 s a frame on 4 CPUs with `--workers 4`, one browser per worker).
- Check stills in 4 parallel groups, then a 12 fps draft with sound, before the full 30 fps render.

## Cinematic lighting (user's standing rule, every video)
The user asked: **"add lighting effects, and the lighting must be good"**. Flat, evenly lit pictures are not accepted.
Use `import * as LT from 'lifetoon/light3d.js'`:
1. **One rig per set**: `const rig = await LT.rig(L, THREE, {r: 13, cz: 5, sky})`. It gives a key light with soft shadows, sky fill, ground bounce,
   a rim light from behind, and fog, exposure and grade that match. Return `look: rig.look` from the set: `lib3d.js` then adds
   bloom on the highlights, a warm glow from the sun's side and the colour grade. The 2D crew, labels and subtitles are not touched.
2. **Light tells the story**: choose a mood per shot and call `rig.set(a, b, u)` every frame to blend two moods. Moods: `dawn`, `morning`, `noon`,
   `golden`, `gloom`, `storm`, `night`, `interior`, `studio` (cut-aways and diagrams). Failure = `gloom`, success and finale = `golden`.
   At least 3 moods in a one-minute video, changing with the story, never at random.
3. **Effects that fit the place**: `LT.shafts` (sun rays), `LT.dust` (lit dust), `LT.lamp` (lamps, torches and fires that flicker).
4. **The crew belong to the light**: wrap them in `<g filter="url(#rimL)">` (warm edge from the left; `rimR` right, `rimLc`/`rimRc` cool).
   The edge is on the side of the key light. Their colours and design do not change.
5. **No strobing**: day/night time-lapses and flashes at most about once a second, with soft changes (fast flicker is unpleasant and unsafe for
   photosensitive viewers).
6. **Check every still**: faces and labels readable, clouds and white objects not burnt out over large areas, shadows not black, distant hills
   keep their colour (raise the mood's `far` when fog bleaches them), no banding in the sky at full size.

## Music and background sound (user's standing rule, every video)
The user asked: **"background sound must be realistic music that follows the topic"**. No synthesized beeps or sine-wave tunes.
1. **Recorded instruments**: `scripts/realscore.py` plays the score on sampled real instruments (FluidR3, MIT licence, free, 0 credits).
   Setup: `apt-get install -y fluidsynth fluid-soundfont-gm && pip install mido`.
2. **Topic decides the band**: `farm`, `nusantara`, `city`, `sea`, `history`, `mystery`, `space`, `sport`, `food`, `tech`, `nature`, `health`. For any other
   topic add an entry to `TOPICS` (instruments, tempo, key, chords that belong to that place or subject); do not reuse an unrelated one.
3. **Scenes decide the mood**: `RS.score([(t0, t1, mood), ...], duration, topic)` with `theme`, `light`, `rise`, `sad`, `win`, `tension`, `explain`, `finale`,
   `button`. Cue borders are the scene cuts, so music and lighting change together.
4. **Recorded ambience of the place** under the music: birds, wind and crickets (CC0) are in `assets/sound`. Others: CC0 only, note the source.
5. **Balance**: level the cues, then music about 10 dB under the voice and 4 to 5 dB up between lines, ambience about 22 dB under the voice. Transcribe the final
   mix with faster-whisper to confirm that every line is still understood.
Example: `templates/living_farm/mix3d.py`. ElevenLabs music is an option only after the cost count and the user's OK (see below).

## ElevenLabs voices: always allowed, but count the cost and get the user's OK every time (standing rule)
The user always allows ElevenLabs (voices, music, sound effects, images, video) as a tool for these videos. **Every single use that
spends credits still needs a cost count and the user's explicit OK first. No OK, no generation:**
1. Finish the script first, so nothing is generated twice.
2. Work out the cost of the whole batch: call the generation tool with `estimate_only: true` for every line (one take each,
   `generations_count: 1`) and add up the credits. This costs nothing.
3. Read the balance with `account_get_usage` (`character_limit - character_count`).
4. Tell the user, before executing: number of lines, voices, total credits, balance now and balance after.
5. **Stop and wait for the user's OK**, also for one short line or a small cost. An earlier OK covers only the batch it was given for.
   Free calls (listing voices, estimates, balance) need no OK. If the balance does not cover the batch, say so.
6. Count again and ask again before any retake or extra line, and report the credits really used at delivery.
Indonesian voices used so far: Jake `v06ZpJruknpt3roPZg4p` (Daiyan), Kwame `RWiGLY9uXI70QL540WNd` (Putra), narrator
`Vlt4jqnoS3W7eyQdofEJ` (Kalila), model `eleven_v4`. Example: `episodes/2026-12-23_lomba_jagung/`.

## The look (required)
- **Real 3D sets with real materials.** Every surface uses a scanned PBR material (colour, normal, roughness, AO) at its true
  scale: asphalt, paving, brick, plaster, marble, sandstone, thatch, sand, soil, rock, wood, brushed metal, gold, velvet.
  No flat colours on big surfaces (small painted details and emissive lights are fine).
- **Real light.** An HDRI sky for each location (background + image lighting), one soft-shadow sun or warm practical lights
  (torches, museum spots), ACES filmic tone mapping, fog for aerial depth. Interiors: dark background, low HDRI fill, strong practicals.
- **Real scale.** Metres everywhere. The crew are 1.8 m. Buildings, doors, columns and tools have real sizes.
- **Dense detail in every shot.** Foreground props, a busy midground and a deep backdrop (skyline, volcano, pyramids, tents).
  Use scanned models (vases, chests, ladders, tools, lamps, trees, rocks, statues) plus built geometry (columns, roofs, walls).
- **Things happen in 3D.** Each scene has a physical change that tells the fact: flood water rising, mud burying huts, an eruption
  column with ash filling the street, soil layers rising over miniature towns, dunes swallowing a temple, strata lighting up.
- **The crew stay flat 2D cartoons** (LifeToonDaily brand rule, locked designs, see the table above), drawn as an overlay
  at the projected position of their feet, with a contact shadow and an occlusion pool. Never place 3D objects between the
  camera and the crew. The listener's mouth stays closed; only the speaker lip-syncs.
- **Everything sharp** (no focus blur). Camera moves every shot: drone sweeps, cranes, push-ins, a dive into the ground.
- Hard cuts with a short white flash between scenes, a soft vignette, fade in and out.

## Requirements
- Node + Playwright (Chromium is preinstalled in cloud sessions), ffmpeg, Python 3 with numpy, scipy, soundfile, Pillow.
- three.js: `cd <this skill> && npm i` (pinned 0.170.0).
- The crew rig `toonrig.js` and the overlay helpers are in `scripts/` too (the drawn cartoon look needs only Node, ffmpeg and Python).
- Music: `apt-get install -y fluidsynth fluid-soundfont-gm && pip install mido`.
- Kokoro TTS for the voices (in cloud sessions: `/opt/ttsenv/bin/python`).
- Assets: `python3 scripts/fetch_assets.py <episode>/assets.json` downloads them to `~/.cache/lifetoon3d` (or `$LIFETOON3D_CACHE`).
  All sources are **CC0** (ambientCG textures, Poly Haven HDRIs and models): safe for monetised videos, no credit needed.
  No GPU is needed: Chromium renders WebGL on SwiftShader.

## Workflow
1. **Copy the template**: `cp -r templates/episode episodes/<date>_<slug>` and edit there. It is the complete buried-cities
   episode, so every piece has a working example.
2. **Script** `lines.json`: one object per line `{id: "s1a", who: "jake"|"kwame"|..., en, id_sub}`. Two lines per scene works
   well (question, answer), 6 to 8 scenes, 45 to 60 s. Mark subtitle keywords with `*stars*` (shown yellow).
3. **Voices** `tts.py`: fast and energetic (Kokoro speed 1.3 to 1.4, a +0.7 semitone lift via resample 24/25, presence EQ, soft
   compression). Jake = `am_michael`, Kwame = `bm_george`. Writes `audio/<id>.wav`.
4. **Timeline + lip-sync** `build_timeline.py`: places the lines (gap 0.12 s), measures visemes from the real audio, splits
   subtitles into cards of at most 2 lines, writes `timeline.js` and `dialogue.wav`.
5. **Assets** `assets.json`: list the textures, HDRIs and models the sets use (catalogue: `references/assets.md`), then fetch them.
6. **Sets** `sets3d.js` (ES module, one async builder per scene) and **shots** `shots.js` (cameras in metres, crew, overlays).
   Shared layout and timing go in `window.EP` inside `shots.js`, so the sets and the crew agree. Recipes: `references/sets.md`.
7. **Preview stills** after every change, and look at them:
   `node scripts/render3d.js <ep> --preview 1.0,4.5,9,12 [--outdir dir]` (about 5 s a still), then join them into a contact sheet.
   Check the QC list below before the full render.
8. **Score** `mix3d.py` with `realscore.py` (run it with `CREW_SKILL=<this skill's folder>`): recorded instruments chosen by topic, one cue per scene, plus ambience and SFX (rules and levels
   in "Music and background sound").
9. **Render**: `node scripts/render3d.js <ep> video_noaudio.mp4 --workers 4` (run it in the background; about 0.7 s a frame
   on 4 CPUs, so roughly 20 to 25 min for a minute of video). Each worker renders a contiguous block of frames.
10. **Mux** with loudness for Shorts:
    `ffmpeg -i video_noaudio.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart <name>.mp4`
11. **Thumbnail**: render a strong frame with `--nosubs`, then `python3 make_thumb.py <still> thumbnail.jpg [tagY]`
    (big two-colour title, a red tag and an arrow pointing at the key thing).
12. **Copy**: `PUBLISH.md` with titles (English plus a local-language option), descriptions, tags, hashtags and a pinned comment.
13. Send the video, thumbnail and PUBLISH.md to the user. Never upload or post anywhere unless they ask.

## Episode file contract
- `timeline.js`: `window.TL = {duration, scenes: [[t0,t1],...], lines: [{id, who, t0, t1, v: visemes, ...}], subs: [...]}`.
- `shots.js` (classic script, loaded after the rig): defines `window.SHOT(t) -> {i, cam, svg, s}`.
  `cam = {x, y, z, yaw, pitch, f, roll}` in **metres** (z forward into the picture, +pitch looks down, f = focal length in px; f 1000
  is about a 88 degree vertical view). The overlay world uses 400 units per metre (`U`), so `W3.camera` gets `x*U, y*U, z*U`.
  `svg` holds the crew, people, weather, labels, flashes, subtitles and the end card. Supports `window.NO_SUBS`.
- `sets3d.js` (ES module): `export default [async (L, THREE) => ({ scene, exposure, update(t, shot, camera) }), ...]`, one per
  scene index. Build static geometry with the `L.*` helpers, keep handles to anything animated, and change them in `update`.

## lib3d.js helpers (metres, z forward; the library flips z for three.js)
| Helper | Use |
|---|---|
| `L.mat(id, {tile, tint, rough, metal, nscale, only:'cnra', physical, side, emissive})` | ambientCG PBR material; `tile` = metres per repeat |
| `L.plain({color, roughness, metalness, physical:{clearcoat}, map})` | untextured or canvas-textured material (glass, car paint, paint) |
| `L.box(x0,x1,y0,y1,z0,z1,mat,{dynamic,parent,cast,rot})` | box; static ones are merged per material by `L.flush()` |
| `L.cyl(x,y0,z,r,h,mat,{r2,seg,open})`, `L.sphere`, `L.lathe(x,y,z,[[r,y]..],mat)`, `L.tube([[x,y,z]..],r,mat)`, `L.geo(geometry,mat)` | shapes, columns, pots, ropes, any geometry in world coords |
| `L.terrain(x0,x1,z0,z1,nx,nz,h(x,z),mat)` -> mesh with `.setH(fn)` | ground, dunes, hills, rising mud / ash / sand layers |
| `await L.model(name)`, `L.place(model,x,y,z,{fit,s,ry,tint,parent})` | Poly Haven scanned model; `fit` = height in metres |
| `await L.sky(hdri,{rot,bgI,envI,bg:false})` | sky + image lighting |
| `L.sun([dx,dy,dz],I,color,{r,cx,cz,map})`, `L.spot`, `L.point(...,{shadow})` | lights (point-light shadows are slow: one at most) |
| `L.puff(x,y,z,size,color,opacity)`, `L.smokeTex()` | smoke, steam, ash and eruption sprites |
| `L.canvasTex(w,h,draw)` | painted murals, signs, mosaics, tape, labels, helipads |
| `L.group(parent)`, `L.rng(seed)`, `L.worldUV(geo,tile)` | groups to show or hide (ruin vs intact, above vs below ground), seeded randomness |

## QC checklist (look at stills before rendering)
- The crew's feet sit on the rendered ground (same numbers in `EP` for both files), in the frame, above the subtitles (feet at
  about y 1300 or higher); nothing 3D in front of them.
- No blown-out sky or crushed interior: adjust `bgI`, `envI`, `exposure`, light intensities. Bright textures (white concrete) get a
  darker `tint`.
- No camera inside a building or terrain, no empty voids at the frame edges (extend ground, strata and walls well past the view).
- Sprites far away need `material.fog = false` (otherwise the fog swallows them); a dark-sky event needs a tinted dome, not just
  a dimmer HDRI.
- Every scene shows its fact physically and has foreground, midground and backdrop detail.
- Lighting: at least 3 moods that follow the story, rim light on the crew, readable faces, no large burnt areas.
- Music on recorded instruments, right for the topic, clearly audible over the whole video; integrated loudness about -14 LUFS.

## Performance notes
- Keep a set under about 1.5 M triangles: no scanned trees (`jacaranda_tree` is 3.9 M, use `P3.tree`), avoid models over 1 M.
- `update()` may rebuild a terrain each frame (fine for about 25k vertices); skip the rebuild when the value did not change.
- Shadow maps: one 2048 sun, plus at most one shadowed spot or point light.
- Asset cache is about 600 MB for a full episode; models are 1K textures, HDRIs 2K.

## Using the rig (quick reference)
```js
const R = window.ToonRig;                       // in scene files (Node: require('./scripts/toonrig.js'))
R.draw('emma', { x, y: FLOOR, scale: 1, facing: 1, pose: R.MOVES.run(t), expr: 'determined', outfit: 'emma_explorer', blink, t })
R.where('budi', sameOpts, 'wrist_f')            // joint position on screen: hold props, aim speech bubbles, place impacts
```
- Side-view moves: `idle walk run sneak jump crawl climb sitChair sitGround sitFloorCross kneel lieProne pushUp squat
  kick punch handshake highFive throwBall flip point waveSide pickup slipFall`.
- Front-view moves: `idleFront waveFront cheer dance(t,T,variant) talkFront jumpFront shrug spinFront`.
- Expressions: `neutral happy laugh surprised curious sad scared angry thinking determined dizzy talkA talkO` + `blink`.
- Talking: alternate `talkA`/`talkO` about 8 times a second while the line plays; `talkFront` adds hand gestures.
- **Audio-driven lip-sync (v1.6)**: with real voice takes, use `expr.mouth = 'vis'` and `expr.vis = {open, wide, round, teeth}` (0..1)
  per frame, measured from the audio (see `build_timeline.py` in the buried-cities episode). Only the speaker gets `vis`;
  the listener keeps a closed mouth (`smallsmile`, `flat`), blinks, nods and looks at the speaker.
- Smooth poses: `R.keyed(t, [[time, pose], ...])` is a Catmull-Rom spline (velocity continuous at every key).
  New poses: `R.pose({...})`; details and angle conventions in `references/moves.md`.
- Front view 3D turn: `pose.turn` (radians). The figure squeezes to a sliver and mirrors past 90°.
- Outfits and new ones: `references/outfits.md`. Characters and crew members: `references/characters.md`.

## Rules
- **Consistency first.** Use the rig's characters as they are. A new look is a new *outfit*, never a changed face, skin,
  hair or body. Changing a character's identity needs the user's explicit OK, then update `toonrig.js` and the
  reference sheet (`scripts/sheet.js`) so every later video matches.
- **Respectful clothing and settings.** Dress characters in everyday clothing that is accurate for the place and era; no
  costume-shop or caricature versions of a culture. Ceremonial or religious dress appears only when the story is about
  that occasion. Ethnicity is never a joke or a punchline.
- **Facts.** If an episode teaches history or culture, research it, keep sources, and mark legends as legends.
- **Safety in action.** Stunts stay cartoon-safe: no real weapons, no content that teaches harm, no imitation of
  dangerous real-world acts. Keep kicks and punches clearly playful, with no one hurt.
- **Never ship** a render whose world looks flat (painted backdrop, flat props, no shading or shadows) or uses focus blur the user did not ask for. **Never ship** a render with: a face covered by a hand for more than a moment, a character floating or sinking
  through the floor (check push-ups and sitting on the floor), a cropped head during a key line, a scene error in the
  render log, audio out of sync, or a foreground prop hiding the action.
- Work in a project folder (`episodes/<date>_<slug>/`): scene.js, sound.json, preview/, final MP4, post text.
