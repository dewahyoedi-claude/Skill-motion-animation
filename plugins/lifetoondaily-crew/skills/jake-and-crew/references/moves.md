# Moves, poses and expressions

## Skeleton
Pelvis (root) → spine → neck/head; shoulders → elbows → wrists (hand: `open`, `fist`, `point`);
hips → knees → ankles (the shoe follows the foot angle). All angles are in degrees.

### Side view (`view:'side'`, faces +x; `facing:-1` in `draw()` mirrors)
| Field | Meaning |
|---|---|
| `spine` | lean forward (+) / back (−). 0 = upright, ~78 = on all fours |
| `head` | extra head tilt (− looks up / forward when leaning) |
| `arms.f` / `arms.b` | near / far arm: `sh` angle **relative to the spine** (0 hangs down, 90 points forward, 180 straight up), `el` elbow bend (+ bends forward), `hand` |
| `legs.f` / `legs.b` | `hip` world angle (+ forward), `knee` (≤ 0, bends back), `foot` extra ankle angle |
| `lift` | raise the whole body (jumps, bounces) |
| `bodyRot` | rotate the whole character around the pelvis |
| `ground` | default auto: the lowest foot touches y. `groundAll:true` also lets knees, hands and the bottom touch (kneel, crawl, sit on the floor). `groundFeetOnly:true` uses feet only. `ground:false` hangs from the pelvis (ladders, swings). |
| `squash` | 1 = normal, 0.94 = squashed (landing) |

Keep side-view arm angles at or below ~105° (`sh`) when the hand would otherwise sweep across the face; aim raised
hands forward of the face.

### Front view (`view:'front'`)
`arms.l` / `arms.r`: `sh` raises the arm outward (0 down, 90 sideways, 160 up), `el` bends it further.
`legs.l` / `legs.r`: `hip` spreads the leg outward, `knee` bends the knees out (crouch, dance bounce). `spine` tilts sideways.
Keep `sh + el` under ~175° unless the hand should cross over the head.

## Built-in moves (`R.MOVES`)
| Move | Kind | Notes |
|---|---|---|
| `idle(t)` / `idleFront(t)` | loop | breathing; use whenever a character waits |
| `walk(t, T=1.1)` | loop | move the character ≈ 205·scale px/s to keep the feet planted |
| `run(t, T=0.62)` | loop | ≈ 500·scale px/s, arms pumping, lean |
| `sneak(t, T=1.6)` | loop | crouched tiptoe, ≈ 100·scale px/s (tune by eye) |
| `jump(t, 1.4)` | one-shot | crouch, take off, air, land with squash |
| `jumpFront(t, 1.2)` | one-shot | front-view jump |
| `walkFront(t, T=1.0)` | loop | front-view walk toward/away from the camera (knees lift in turn, arms swing, bob) |
| `shovel(t, T=1.9)` | loop | side view: dig low (u 0–0.16), lift, fling forward (u ≈ 0.58), swing back; draw the shovel from `wrist_b` through `wrist_f` |
| `carry(t, T=1.2)` | loop | side-view walk holding a load at the chest (draw it between `wrist_f` and `wrist_b`) |
| `pull(t, T=1.2)` | loop | side-view walk leaning in, far hand back on a rope (`wrist_b`), e.g. pulling a sled |
| `crawl(t, T=1.3)` | loop | hands and knees, ≈ 310·scale px/s |
| `climb(t, T=1.2)` | loop | ladder in front; raise `y` yourself ≈ 150·scale px/s, `shadow:false` |
| `sitChair(t)` | loop | feet on the floor; chair seat height ≈ `(leg[1]+22)·body.s·scale` |
| `sitGround(t)` / `kneel(t)` | loop | floor contact via `groundAll` |
| `point(t)` / `waveSide(t)` | loop | side-view gestures |
| `pickup(t, 2.4)` | one-shot | object follows `R.where(id, opts, 'wrist_f')` after t ≈ 1.08 |
| `slipFall(t, 3.6)` | one-shot | slip, land on the bottom, dazed, kneel, stand |
| `waveFront`, `cheer`, `dance(t,T,variant 0/1)`, `talkFront`, `shrug` | loop | front-view |

### Human actions (v1.1)
| Move | Kind | Notes |
|---|---|---|
| `sitFloorCross(t)` | loop | sitting on the floor, legs folded, hands on knees; `groundAll` |
| `lieProne(t)` | loop | lying on the stomach (tiarap), head looking around; `groundAll` |
| `pushUp(t, T=1.3)` | loop | plank push-up: arms bend by `bell(t,T)`, toes and hands stay on the floor |
| `squat(t, T=1.6)` | loop | squat and rise, arms forward for balance |
| `kick(t, 1.0)` | one-shot | front kick with the near leg; impact at `R.where(id, o, 'ankle_f')` near t ≈ 0.46 of the duration |
| `punch(t, 0.8)` | one-shot | jab with the near fist; impact at `'wrist_f'` near t ≈ 0.4 |
| `handshake(t)` | loop | near arm extended at chest height; put two characters facing each other and place them so the wrists meet (use `R.where(id, {x:0, facing}, 'wrist_f')`) |
| `highFive(t, 1.1)` | one-shot | arm up, slap, recoil |
| `throwBall(t, 1.1)` | one-shot | windup, release and follow-through; release at t ≈ 0.6 of the duration |
| `flip(t, 1.25)` | one-shot | forward somersault: crouch, tuck, `bodyRot` 0→360, lift arc, landing; land dust at t ≈ 0.97 |
| `spinFront(t, T=1.2)` | loop | front-view 3D turn (`pose.turn`); pair with an orbiting camera |

Because `keyed` now uses a Catmull-Rom spline, a key's velocity carries into the next key (smooth follow-through),
and holding a pose means putting two identical keys in a row.

Bell helper: `R.bell(t, T)` returns a 0→1→0 cosine cycle, for any move that loops between two poses.

Foot contact: the solver sets the lowest contact point on the ground. For poses lying on the floor, use
`groundAll:true`. Check the stills for floating toes or hands that sink through the floor.

### Front-view turn
`pose.turn` (radians) squeezes the whole figure horizontally by `cos(turn)`, with a minimum of 14% so the figure stays
visible as a sliver at 90°. Use it for spins or for turning a character to the side without a new drawing.

## Making a new move
```js
const reach = R.pose({ spine: 30, arms: { f: { sh: 100, el: 10, hand: 'open' } } });          // side by default
const crouchFront = R.pose({ legs: { l: { knee: 40 }, r: { knee: 40 } } }, R.STAND_FRONT);    // front
const move = t => R.keyed(t, [[0, R.STAND], [0.4, reach], [1.0, R.STAND]]);                   // eased blend
```
For loops use `Math.sin(2πt/T)` on the angles (see `walk`). Add finished moves to `MOVES` in `toonrig.js`, then test
them on all four characters with a preview: different limb lengths can make the same angles look different.

## Expressions (`R.EXPR`)
`neutral happy laugh surprised curious sad scared angry thinking determined dizzy talkA talkO`, plus `blink:true`.
Custom: pass an object `{ brow:[dL, tiltL, dR, tiltR], eyes:'open|wide|closed|happy|spiral|look', look:[dx,dy], mouth:'grin|laugh|o|smirk|frown|wavy|flat|flatsmile|side|talkA|talkO|smallsmile' }`.
Brow tilt: negative raises the inner end (worried or sad), positive lowers it (angry or determined).
Blink every 3–4 s for 0.12 s; stagger the timing per character.
