# The Last Expedition – 1756 · Production Resource Report (Phases 1–2)

Inspected on 2026-11-30. Everything below was opened and checked in this session; nothing is assumed.

## A. Character references (visual source of truth)

| Reference | Location | Status |
|---|---|---|
| Jake rig (approved, locked) | `plugins/lifetoondaily-crew/skills/jake-and-crew/scripts/toonrig.js` → `CHARACTERS.jake` | ✅ used for every frame |
| Identity card | `host/host_identity.md` | ✅ read |
| Character sheet (approved look) | `host/host_cartoon_sheet.png`, plugin `assets/jake_original_sheet.png` | ✅ |
| Crew wardrobe sheet | plugin `assets/crew_wardrobe.png` | ✅ |
| Earlier pencil-sketch turnaround | `host/host_ref_turnaround.png` | ⚠️ superseded draft; NOT used |

**Jake (locked):** adult man ~30; fair skin with a warm peach tone (#F2C7A4 / shadow #DFA582); spiky messy black hair (#1F1A1A);
thick expressive brows; big round wire glasses; small mole under his LEFT eye; rosy cheeks; slim build; flat cartoon style,
thick dark outlines (#2B2118). Proportions: torso 138, legs 100+86, arms 76+62, head 68×74 (rig units).

**Existing poses / animation (rig moves):** idle, walk, run, sneak, jump, crawl, climb, sitChair, sitGround, kneel, point,
waveSide, pickup, slipFall (side view); idleFront, waveFront, cheer, dance, talkFront, jumpFront, shrug (front view).
**Expressions:** neutral, happy, laugh, surprised, curious, sad, scared, angry, thinking, determined, dizzy, cry, cryHappy,
ashamed, shout, pray, talkA/talkO, plus blinking and free eye direction.

**Story role:** the brief calls the explorer "Edward". To honour "do not create a replacement character", **Jake plays the
explorer** (the narration never names him, so no on-screen conflict). New for this episode is an *outfit layer only*:
`jake_1756`: tricorne hat, brown frock coat, red waistcoat, linen cravat, breeches with stockings, knee boots and a
leather satchel. His face, hair, glasses and mole are unchanged. Period note: round wire spectacles were in use in the 1750s.

## B. Installed Skills

| Skill | Where | Relevant to | Use in this production |
|---|---|---|---|
| **lifetoondaily-crew:jake-and-crew** (v1.1.0) | plugin from `dewahyoedi-claude/Skill-motion-animation` | character consistency, 2D animation, storyboard→scene code, camera, sound, rendering, editing | **Primary pipeline.** Full-body rig animation in code (SVG → Playwright → ffmpeg), scene templates, soundscape synthesis, render/QA |
| anthropic-skills:lifetoondaily-shorts | claude.ai synced skill | story structure, AI image / image-to-video workflow (Higgsfield), ElevenLabs voice | Story and QA rules; its AI-generation path is **blocked** (see D) |
| cartoon-motion | repo `.claude/skills/` + anthropic-skills | animation principles, rigging guidance | Reference for anticipation, arcs, follow-through |
| stick-figure | anthropic-skills | code-animated explainer reels | Not used (different art style) |

No duplicate skills were created.

## C. What each tool does in this production

| Step | Tool | Automated? |
|---|---|---|
| Story, storyboard, shot design | Claude + skill rules | ✅ |
| Character animation (walk, run, climb, crawl, jump, push, reach, pick up, fall, recover…) | ToonRig (`toonrig.js`) | ✅ procedural full-body animation, real joint motion each frame |
| Backgrounds and environment animation (waves, sails, rain, foliage, dust, torches) | Scene code (SVG) | ✅ |
| Camera (tracking, dolly, tilt, shake, push-in) | Scene camera functions | ✅ |
| Sound effects and ambience | `soundscape.py` | ✅ synthesized |
| Music score | Python synthesis (to be written) | ⚠️ automated, but a synthesized score, **not a real orchestra** |
| Voice-over (male, deep, English) | ElevenLabs TTS | ⚠️ possible, needs your OK (uses credits, see D) |
| Subtitles, mix, render 1080×1920 @ 24 fps | `render.js` + ffmpeg | ✅ |
| AI image generation / image-to-video | Higgsfield, ElevenLabs | ❌ no credits; prompts are written for later use only |

## D. Missing or limited resources

1. **Higgsfield: 0 credits (free plan).** AI image generation and image-to-video can't run now. The image and I2V prompts in
   each scene file are written and **not executed**; they're for optional future use.
2. **ElevenLabs: 1,005 of 10,000 monthly credits left (free plan).** The full narration is about 650 characters, so one
   take fits. Image or video generation there would exceed it. **Needs your approval before use.**
3. **No real orchestral samples or composer software.** The score will be synthesized in code (strings, low brass, timpani
   hits): functional and mood-correct, but simpler than a live orchestra. For a real score, add a licensed track in an
   editor (DaVinci Resolve, Premiere, CapCut).
4. **External software is optional:** everything renders here. An editor would only be needed to swap in licensed music or a human voice.

## E. Historical-authenticity notes

- 1756: the start of the Seven Years' War; long ocean voyages on three-masted wooden sailing ships with square sails.
- Clothing: tricorne hat, frock coat, waistcoat, linen shirt with cravat, breeches, stockings, buckled shoes or boots.
- Tools: parchment map, brass or wooden-box magnetic compass, spyglass, hanger or cutlass for cutting vegetation,
  tinderbox and pitch torch.
- **The lost civilization, temple, traps, artifact and the awakening statue are fiction.** The temple will be an original
  invented design, deliberately not copying any real culture's sacred architecture, and the jungle coast is left unnamed.
