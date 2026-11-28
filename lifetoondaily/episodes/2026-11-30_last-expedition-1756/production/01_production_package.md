# The Last Expedition – 1756 · Production Package (Phases 3–10)

**Final render:** `renders/LifeToonDaily_TheLastExpedition_1756.mp4`, 60.0 s, 1080×1920 (9:16), 24 fps, H.264 + AAC, −16.5 LUFS integrated.
**Status legend:** ✅ done and in the video · 📝 written for external tools, not executed.

## Phase 3 · Storyboard and timeline

| # | Scene | Time | Jake's action (beginning → middle → end) | Camera | Dialogue |
|---|---|---|---|---|---|
| 01 | The Departure | 0.0–9.6 | walks the quay → stops, dips, unfolds and reads the map → rolls it up, checks the compass (needle swings and settles), smiles → eyes lock on the ship → walks up the steep gangplank leaning into the slope | wide establishing → dolly-in to medium → follow and pull-back revealing the ship | N1 0.3 s · J1 7.3 s "The legend is real. I'll prove it." |
| 02 | The Storm | 9.6–16.6 | hauls the halyard in a pull cycle (reach → lean back) → a gust shoves him back, arms flailing → lunges to the mast and hugs it → a wave crashes over the deck → drops to one knee → struggles back up | low angle, ±5° roll, shake on the crash | N2 9.8 s · J2 15.1 s "Hold on! Hold on!" |
| 03 | Into the Unknown | 16.6–23.6 | walks through vegetation → raises the cutlass (anticipation) and slashes the vine (follow-through), which falls → crouch-walks under a fallen tree → climbs over a rock → checks map and compass → spots the glowing spiral and points | side tracking, slow push-in | N3 16.8 s · J3 21.95 s "The symbols. This way!" |
| 04 | The Hidden Danger | 23.6–31.0 | steps on the pressure plate (*click*) → freezes, looks back → the boulder rolls → sprints, jumps the log, stumbles and recovers → leaps the ravine; the boulder drops in behind him → turns, panting | foot close-up → pull-out → chase tracking with proximity shake | J4 24.3 s "Oh no. Run!" · N4 25.9 s |
| 05 | The Lost Temple | 31.0–37.6 | pushes through giant leaves → stops, awed, eyes up → walks to the temple → reaches out and touches the carving, which glows | close → pull-back and tilt-up reveal → settle | N5 31.2 s · J5 35.1 s "The lost city. It's real!" |
| 06 | The Secret Door | 37.6–44.2 | approaches → studies the symbols, pointing → plants both hands (hand close-up) → pushes, legs braced, straining; the slab grinds open, golden light and dust pour out | wide → hand close-up → low-angle slow dolly-in | N6 37.8 s · J6 42.0 s "Come on. Open!" |
| 07 | The Discovery | 44.2–51.4 | creeps in, torch raised (flame flickers, warm light pool) → raises the torch and looks left and right as gold glints → walks to the pedestal → leans in, grabs and lifts the artifact | follow → wide chamber reveal → tracking → artifact close-up | N7 44.4 s · J7 49.3 s "Incredible." |
| 08 | The Twist | 51.4–60.0 | raises the artifact overhead (it pulses) → the chamber shakes, stones fall, he loses balance → turns around → the guardian's head turns and its eyes ignite → backs away in terror → black → TO BE CONTINUED… | artifact close-up → shake → over-the-shoulder statue reveal → extreme close-up on the eyes | N8 51.6 s · J8 56.0 s "What is that?!" |

## Phase 4 · Animation notes (applied)
Anticipation (weight dip before the map, raised blade before the slash, crouch before jumps), follow-through and overlap (coat tails,
satchel, rope slack, vine swing), arcs (limb rotations on joints), squash on landings (rig `squash`), secondary motion (breathing,
blinks every ~3.3 s, flapping sails and flags, swaying vines, flickering torch), weight and gravity (feet locked to slopes and decks,
the knee drop in the storm), clear silhouettes (mostly side-on action, front-on for emotion). No static holds over ~2 s.

## Phases 5–6 · Image and image-to-video prompts 📝
Scene 01 has full prompts in `scene_01_the_departure.md`. For Scenes 02–08, use the same character block with each scene's
action, setting and camera from the table above:
> *Character block:* "LifeToon Daily host Jake: adult man ~30, fair peach skin, spiky messy black hair, big round wire glasses,
> small mole under his LEFT eye, rosy cheeks, flat 2D cartoon with thick dark outlines (match the attached reference, no redesign);
> 1756 explorer outfit: black tricorne with gold trim, brown frock coat, red waistcoat, white cravat, buff breeches, cream
> stockings, dark knee boots, leather satchel. Vertical 9:16, cinematic framing, no modern objects, no text."

I2V rule: one physical action per clip (e.g. 02a pull rope, 02b gust and stagger, 02c grab mast, 02d wave crash and kneel,
02e stand up), 2–3 s each, reference attached, "no morphing". Not run: Higgsfield has 0 credits.

## Phase 7 · Voice-over and sound design ✅
- **Narrator:** ElevenLabs "Grant – Deep British Male Narrator" (eleven_v4), 8 lines, 38.3 s after trimming pauses.
- **Jake:** ElevenLabs "Sheldon – Quirky, Clever, Enthusiastic" (eleven_v4), 8 lines, 12.0 s. The mouth is driven by the
  audio's loudness at 24 fps (open on loud syllables, half-open on soft ones, closed in gaps).
- Cost: 788 ElevenLabs credits (626 narrator + 162 Jake); about 217 left this month. Lines were split using word timestamps
  from a local Whisper model (no extra credits).
- **SFX** (synthesized, per scene): harbour waves, gulls, footsteps on stone, wood and leaves, map rustle, compass click,
  thunder, rain, rope creaks, the wave crash, the knee thud, the vine slash, the trap click, the boulder rumble and rolling thuds,
  landing thuds, leaves parting, glyph chimes, stone grinding, torch crackle, falling stones, the final stinger.
- **Music** (synthesized score, `audio/music.py`): D-minor strings and lonely horn → storm tremolo and timpani → mysterious
  plucks → driving taiko → majestic D-major swell with brass → heartbeat build to a golden chord → shimmering bells → dark
  cluster, timpani roll, stinger, drone. Ducks about 10 dB under every voice line.

## Phase 8 · Editing timeline ✅
`scenes/build.sh` assembles `vo_data.js + lib.js + jungle.js + scene01.js + scene02_04.js + scene05_08.js + master.js` →
`episode_build.js`; `render.js --fps 24 --audio audio/final_mix.wav` renders it. Transitions: white storm flash (9.6),
cut to green (16.6), straight cuts on action (23.6, 31.0, 37.6), golden flash (44.2), cut to black (58.0).
Subtitles: narrator in serif white at the top; Jake in yellow italic in quotes lower down; both inside the Shorts safe zone.

## Phase 9 · QC report
| Check | Result |
|---|---|
| Same face, hair, glasses, mole, proportions in every shot | ✅ (drawn by the locked rig every frame) |
| Same costume across scenes | ✅ `jake_1756` throughout |
| Real body movement in every scene, no slideshow | ✅ walk, run, crouch, climb, jump, kneel, push, reach, grab, stagger, back-step |
| Object interactions | ✅ map, compass, rope, mast, cutlass, vine, pressure plate, stone door, torch, artifact |
| Period accuracy | ✅ no modern objects; the lost city, traps, artifact and statue are fiction |
| Duration / format / fps | ✅ 60.0 s, 1080×1920, 24 fps |
| Voice and lip-sync | ✅ checked at "The legend is real" and "Oh no. Run!" |
| Loudness | ✅ −16.5 LUFS integrated |
| Known limits | ⚠️ the score is synthesized, not orchestral; the statue's "movement" is a head turn plus glowing eyes; the temple uses simple shapes |

## Phase 10 · Deliverables
- `renders/LifeToonDaily_TheLastExpedition_1756.mp4`: the final Short
- `renders/thumbnail.jpg`: the statue's glowing eyes and Jake's "What is that?!"
- `production/00_resource_report.md`, `scene_01_the_departure.md`, this file, `jake_1756_costume.png`
- `scenes/*`, `audio/*`: everything needed to re-render or edit

**Title:** The Last Expedition – 1756: He Touched the Artifact… 😱 #Shorts
**Description:** 1756. One explorer, one impossible map, and a temple that should never have been opened.
An original LifeToon Daily adventure (fiction inspired by 18th-century exploration). Part 2 coming soon!
**Hashtags:** #LifeToonDaily #Shorts #Animation #Adventure #History #LostCity #Mystery #ToBeContinued
