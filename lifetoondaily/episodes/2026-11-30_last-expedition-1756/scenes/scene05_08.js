/* Scenes 05 (lost temple), 06 (secret door), 07 (discovery), 08 (the twist). Temple design is original fiction. */
(function () {
const L = window.LIB, R = L.R, M = R.MOVES, J = window.JUNGLE;
const { f, rnd, layer, OUT, W, H, lerp, ease, clamp, OUTFIT } = L;
const draw = (T, o) => R.draw('jake', { y: 0, scale: 1, outfit: OUTFIT, t: T, blink: (T % 3.3) < 0.11, ...o, expr: L.speak(T, o.expr || 'determined') });
const where = (o, j) => R.where('jake', { y: 0, scale: 1, outfit: OUTFIT, ...o }, j);
const STONE = '#9A9282', STONE_D = '#7C7466', MOSS = '#5E8F4A';

/* ---------- temple facade (x 700–1700), door at 1080–1320 ---------- */
function spiral(x, y, r, col, w = 6) { return `<path d="M${x},${y} m${-r},0 a${r},${r} 0 1,1 ${2 * r},0 a${r * 0.65},${r * 0.65} 0 1,1 ${-1.3 * r},0 a${r * 0.35},${r * 0.35} 0 1,1 ${0.7 * r},0" stroke="${col}" stroke-width="${w}" fill="none"/>`; }
function guardian(x, y, s, eyes = 0, headTurn = 0, glowCol = '#FFB347') { // original stone guardian statue (seated)
  let g = `<g transform="translate(${x},${y}) scale(${s})">`;
  g += `<rect x="-170" y="-40" width="340" height="40" fill="${STONE_D}" stroke="${OUT}" stroke-width="6"/>`;
  g += `<path d="M-140,-40 L-150,-420 Q0,-470 150,-420 L140,-40 Z" fill="${STONE}" stroke="${OUT}" stroke-width="6"/>`;
  g += `<path d="M-150,-300 L-210,-120 L-150,-60 M150,-300 L210,-120 L150,-60" stroke="${OUT}" stroke-width="6" fill="${STONE_D}"/>`;
  g += spiral(0, -250, 50, STONE_D, 8) + `<path d="M-110,-150 q30,-20 60,0 t60,0 t60,0" stroke="${STONE_D}" stroke-width="8" fill="none"/>`;
  g += `<g transform="translate(0,-470) rotate(${f(headTurn)})"><path d="M-110,0 L-120,-230 Q0,-280 120,-230 L110,0 Z" fill="${STONE}" stroke="${OUT}" stroke-width="6"/>`;
  g += `<path d="M-120,-230 L-150,-300 L-60,-260 L0,-320 L60,-260 L150,-300 L120,-230" fill="${STONE_D}" stroke="${OUT}" stroke-width="6"/>`;
  g += `<rect x="-80" y="-150" width="60" height="26" rx="6" fill="${eyes > 0 ? glowCol : '#3A3630'}"/><rect x="20" y="-150" width="60" height="26" rx="6" fill="${eyes > 0 ? glowCol : '#3A3630'}"/>`;
  if (eyes > 0) g += `<rect x="-80" y="-150" width="60" height="26" rx="6" fill="${glowCol}" opacity="${f(eyes * 0.6 * 100) / 100}" filter="url(#glowF)"/><rect x="20" y="-150" width="60" height="26" rx="6" fill="${glowCol}" opacity="${f(eyes * 0.6 * 100) / 100}" filter="url(#glowF)"/>`;
  g += `<path d="M-50,-70 L50,-70" stroke="${OUT}" stroke-width="8"/></g></g>`;
  return g;
}
function temple(t, doorOpen = 0, light = 0, touch = 0) {
  let g = `<path d="M560,0 L600,-1500 Q1200,-1720 1800,-1500 L1840,0 Z" fill="${STONE}" stroke="${OUT}" stroke-width="8"/>`;
  for (let r = 0; r < 9; r++) g += `<path d="M${600 - r * 4},${-150 - r * 150} L${1800 + r * 4},${-150 - r * 150}" stroke="${STONE_D}" stroke-width="5"/>`;
  g += `<path d="M900,-1450 L1500,-1450 L1440,-1300 L960,-1300 Z" fill="${STONE_D}" stroke="${OUT}" stroke-width="6"/>` + spiral(1200, -1380, 46, '#C9B07A', 8);
  for (let k = 0; k < 6; k++) g += spiral(700 + k * 200, -1050, 34, STONE_D, 7);
  // arched doorway (dark interior) + sliding stone slab
  g += `<path d="M1060,0 L1060,-560 Q1200,-680 1340,-560 L1340,0 Z" fill="#20160E" stroke="${OUT}" stroke-width="8"/>`;
  if (light > 0) g += `<path d="M1060,0 L1060,-560 Q1200,-680 1340,-560 L1340,0 Z" fill="#FFCF5A" opacity="${f(light * 0.85 * 100) / 100}"/>`;
  const dx = 270 * doorOpen;
  g += `<g transform="translate(${f(dx)},0)"><path d="M1066,0 L1066,-556 Q1200,-670 1334,-556 L1334,0 Z" fill="${STONE_D}" stroke="${OUT}" stroke-width="7"/>${spiral(1200, -360, 60, '#5E574C', 9)}<path d="M1110,-140 q30,-24 60,0 t60,0 t60,0" stroke="#5E574C" stroke-width="9" fill="none"/></g>`;
  // carved panel left of the door (the one Jake touches)
  g += `<rect x="740" y="-520" width="200" height="300" fill="${STONE_D}" stroke="${OUT}" stroke-width="6"/>${spiral(840, -400, 50, touch > 0 ? '#F2C230' : '#5E574C', 8)}`;
  if (touch > 0) g += `<circle cx="840" cy="-400" r="${f(80 + 30 * touch)}" fill="#F2C230" opacity="${f(touch * 0.3 * 100) / 100}"/>`;
  // moss and roots
  for (let k = 0; k < 9; k++) g += `<path d="M${640 + k * 140},${-1450 + rnd(k, 3) * 300} q${20 - rnd(k, 4) * 40},180 ${rnd(k, 5) * 30},${360 + rnd(k, 6) * 300}" stroke="${MOSS}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
  for (let k = 0; k < 14; k++) g += `<circle cx="${620 + k * 90}" cy="${-1480 + 40 * Math.sin(k)}" r="${30 + rnd(k, 7) * 30}" fill="${MOSS}" stroke="${OUT}" stroke-width="4"/>`;
  g += guardian(470, 0, 0.9) + guardian(1950, 0, 0.9);
  g += `<path d="M560,0 L1840,0 L1900,60 L500,60 Z" fill="${STONE_D}" stroke="${OUT}" stroke-width="6"/>`;
  return g;
}
function fallingDust(t, amt, x0 = 0, x1 = 1080) { if (amt <= 0) return ''; let g = ''; for (let i = 0; i < 22; i++) { const x = x0 + rnd(i, 80) * (x1 - x0), y = ((rnd(i, 81) * 1900 + t * (300 + rnd(i, 82) * 300)) % 1900);
  g += `<rect x="${f(x)}" y="${f(y)}" width="${f(4 + rnd(i, 83) * 8)}" height="${f(4 + rnd(i, 83) * 8)}" fill="#B9AE96" opacity="${f(amt * 80) / 100}"/>`; } return g; }

/* ============================================================ SCENE 05 · THE LOST TEMPLE (31.0–37.6) */
(function () {
  const T0 = 31.0, DUR = 6.6;
  const reach = R.pose({ spine: 6, head: -10, arms: { f: { sh: 98, el: 8, hand: 'open' }, b: { sh: -6, el: 12 } } });
  function jake(lt) {
    if (lt < 1.1) return { x: 205 * lt, facing: 1, pose: M.walk(lt), expr: 'curious' };
    if (lt < 2.7) return { x: 225, facing: 1, pose: R.pose({ head: lt > 1.6 ? 6 : 0, breath: lt * 2 }, M.idleFront(lt)), expr: lt < 1.6 ? 'surprised' : { brow: [-12, -6, -12, -6], eyes: 'wide', look: [3, -8], mouth: 'o' } };
    if (lt < 4.6) return { x: 225 + 205 * (lt - 2.7), facing: 1, pose: M.walk(lt), expr: 'happy' };
    return { x: 615, facing: 1, pose: R.keyed(lt, [[4.6, M.idle(lt)], [5.0, reach], [6.6, reach]]), expr: lt < 5.2 ? 'curious' : 'laugh' };
  }
  function frame(lt) {
    const T = T0 + lt, j = jake(lt);
    let c;
    if (lt < 1.6) c = { x: 260, y: -330, z: 1.35 };
    else if (lt < 3.4) { const e = ease((lt - 1.6) / 1.8); c = { x: lerp(260, 900, e), y: lerp(-330, -900, e), z: lerp(1.35, 0.55, e) }; }   // pull back + tilt up: the reveal
    else { const e = ease((lt - 3.4) / 3.2); c = { x: lerp(900, 720, e), y: lerp(-900, -520, e), z: lerp(0.55, 0.95, e) }; }
    const touch = clamp((lt - 5.0) / 0.6);
    let m = temple(lt, 0, 0, touch) + draw(T, { x: j.x, facing: j.facing, pose: j.pose, expr: j.expr });
    let g = J.all(c, lt, m, { front: 0.2, rays: 1.3, mist: 0.6 });
    // big leaves parting in the foreground (first second)
    const pu = ease(clamp(lt / 1.0));
    if (pu < 1) g += `<g opacity="${f((1 - pu) * 100) / 100}"><g transform="translate(${f(300 - 500 * pu)},1300) rotate(${f(-20 - 50 * pu)})">${J.leaf(1300, 420, '#2E6E3A', 8)}</g><g transform="translate(${f(800 + 500 * pu)},1300) rotate(${f(20 + 50 * pu)})">${J.leaf(1300, 420, '#2A6636', 8)}</g></g>`;
    return g + L.vignette(0.6);
  }
  window.SCENES.push({ n: 5, t0: T0, dur: DUR, frame, defs: `<filter id="glowF" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="14"/></filter>` });
})();

/* ============================================================ SCENE 06 · THE SECRET DOOR (37.6–44.2) */
(function () {
  const T0 = 37.6, DUR = 6.6;
  const hands = R.pose({ spine: 18, head: -6, arms: { f: { sh: 90, el: 6, hand: 'open' }, b: { sh: 84, el: 10, hand: 'open' } }, legs: { f: { hip: 18, knee: -10 }, b: { hip: -16, knee: -8 } } });
  const push = k => R.pose({ spine: 34 + 3 * k, head: -14, arms: { f: { sh: 76 - 6 * k, el: 18, hand: 'open' }, b: { sh: 72 - 6 * k, el: 22, hand: 'open' } }, legs: { f: { hip: 34, knee: -46 - 8 * k }, b: { hip: -34, knee: -18 }, } });
  function jake(lt) {
    if (lt < 1.4) return { x: 820 + 160 * lt, facing: 1, pose: M.walk(lt), expr: 'curious' };
    if (lt < 2.6) return { x: 1044 - 80, facing: 1, pose: R.keyed(lt, [[1.4, M.idleFront(lt)], [1.8, R.pose({ arms: { r: { sh: 120, el: 20, hand: 'point' } } }, M.idleFront(lt))], [2.6, R.pose({ arms: { r: { sh: 120, el: 20, hand: 'point' } } }, M.idleFront(lt))]]), expr: 'thinking' };
    if (lt < 3.4) return { x: 964, facing: 1, pose: R.keyed(lt, [[2.6, M.idle(lt)], [3.1, hands]]), expr: 'determined' };
    const k = Math.sin(lt * 9) * 0.5 + 0.5, door = clamp((lt - 4.4) / 2.2);
    return { x: 964 + 120 * ease(door), facing: 1, pose: R.keyed(lt, [[3.4, hands], [3.8, push(k)]]), expr: lt > 5.8 ? 'surprised' : { brow: [4, 16, 4, 16], eyes: 'closed', mouth: 'flat' }, door };
  }
  function frame(lt) {
    const T = T0 + lt, j = jake(lt), door = j.door || 0;
    let c;
    if (lt < 2.6) { const e = ease(lt / 2.6); c = { x: lerp(1000, 1050, e), y: lerp(-560, -620, e), z: lerp(0.8, 0.95, e) }; }
    else if (lt < 3.6) c = { x: 1130, y: -380, z: 2.0 };                                                   // close-up: hands on the stone
    else { const e = ease((lt - 3.6) / 3.0); c = { x: lerp(1100, 1200, e), y: lerp(-520, -470, e), z: lerp(0.9, 1.25, e) }; }   // low angle, slow dolly-in on the opening
    const shk = door > 0 && door < 1 ? 4 * Math.sin(lt * 31) : 0; c.x += shk; c.y += shk;
    let m = temple(lt, door * 0.55, clamp((door - 0.1) * 1.4), 1) + draw(T, { x: j.x, facing: j.facing, pose: j.pose, expr: j.expr });
    let g = J.all(c, lt, m, { front: 0.15, rays: 1, mist: 0.4 });
    if (door > 0.1) { const a = clamp((door - 0.1) * 1.4); g += `<g opacity="${f(a * 0.6 * 100) / 100}">${[0, 1, 2, 3].map(k => `<path d="M${560 + k * 40},${700} L${300 - k * 140},2000 L${420 - k * 120},2000 Z" fill="#FFE08A"/>`).join('')}</g>`; }
    g += fallingDust(lt, door > 0 && door < 1 ? 0.8 : 0, 300, 900);
    return g + L.vignette(0.7);
  }
  window.SCENES.push({ n: 6, t0: T0, dur: DUR, frame, defs: '' });
})();

/* ---------- treasure chamber (scenes 07–08) ---------- */
function chamber(t, lightX, lightY, quake = 0) {
  let g = `<rect x="-2000" y="-2400" width="5000" height="2400" fill="#2A2018"/>`;
  for (let r = 0; r < 14; r++) for (let k = -8; k < 16; k++) g += `<rect x="${k * 180 + (r % 2) * 90}" y="${-2400 + r * 170}" width="176" height="166" fill="#33281E" stroke="#1E160F" stroke-width="4"/>`;
  for (let k = 0; k < 5; k++) g += spiral(-200 + k * 420, -1500, 60, '#4A3C2C', 9);
  g += `<rect x="-2000" y="0" width="5000" height="1600" fill="#3A2E22"/>`;
  // treasure piles
  const pile = (x, s) => { let p = `<g transform="translate(${x},0) scale(${s})"><path d="M-260,0 Q-200,-120 -60,-170 Q60,-200 180,-120 Q260,-60 280,0 Z" fill="#D9A62E" stroke="${OUT}" stroke-width="6"/>`;
    for (let k = 0; k < 16; k++) p += `<circle cx="${-200 + rnd(k, 1) * 420}" cy="${-20 - rnd(k, 2) * 130}" r="16" fill="#F2C230" stroke="${OUT}" stroke-width="3"/>`;
    p += `<path d="M-60,-170 l20,-60 l40,0 l20,60 Z" fill="#E8B830" stroke="${OUT}" stroke-width="4"/><rect x="100" y="-230" width="120" height="90" rx="10" fill="#8A5A32" stroke="${OUT}" stroke-width="5"/><rect x="96" y="-250" width="128" height="34" rx="14" fill="#A06A3A" stroke="${OUT}" stroke-width="5"/>`;
    for (let k = 0; k < 3; k++) p += `<path transform="translate(${-120 + k * 90},${-150 - k * 20})" d="M0,0 l6,-14 l6,14 l14,6 l-14,6 l-6,14 l-6,-14 l-14,-6 Z" fill="#FFF6C2" opacity="${f((0.4 + 0.6 * Math.abs(Math.sin(t * 3 + k))) * 100) / 100}"/>`;
    return p + '</g>'; };
  g += pile(-300, 1.1) + pile(1700, 1.2) + pile(2400, 0.9);
  // pedestal
  g += `<rect x="1020" y="-300" width="180" height="300" fill="#7C7466" stroke="${OUT}" stroke-width="6"/><rect x="990" y="-330" width="240" height="40" fill="#9A9282" stroke="${OUT}" stroke-width="6"/>`;
  g += guardian(150, 0, 2.2, 0);
  // torch light: warm pool around the torch, darkness elsewhere
  return g;
}
function artifact(x, y, s, t, glow = 1) { return `<g transform="translate(${f(x)},${f(y)}) scale(${s})"><circle r="${f(60 + 10 * Math.sin(t * 4))}" fill="#FFD86A" opacity="${f(glow * 0.35 * 100) / 100}" filter="url(#glowF)"/><circle r="36" fill="#E8B830" stroke="${OUT}" stroke-width="5"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<path transform="rotate(${k * 45})" d="M-8,-36 L0,-56 L8,-36 Z" fill="#E8B830" stroke="${OUT}" stroke-width="3"/>`).join('')}<circle r="16" fill="#4FC3F7" stroke="${OUT}" stroke-width="4"/><circle cx="-5" cy="-5" r="5" fill="#E8FAFF"/></g>`; }
function torch(x, y, t) { const fl = Math.sin(t * 17) * 4 + Math.sin(t * 29) * 3;
  return `<g transform="translate(${f(x)},${f(y)})"><rect x="-8" y="-10" width="16" height="90" rx="5" fill="#5A3A20" stroke="${OUT}" stroke-width="3"/><path d="M0,-12 Q${f(-22 + fl)},-40 ${f(fl * 0.5)},-${f(86 + fl)} Q${f(24 + fl)},-40 0,-12 Z" fill="#FF9A2E"/><path d="M0,-14 Q${f(-10 + fl)},-34 ${f(fl * 0.3)},-${f(56 + fl)} Q${f(12 + fl)},-34 0,-14 Z" fill="#FFE27A"/></g>`; }
function darkness(sx, sy, r, amb = 0.15) { // screen-space darkness with a warm hole around the light
  return `<defs><radialGradient id="tl" cx="${f(sx / 1080)}" cy="${f(sy / 1920)}" r="${f(r / 1080)}" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#FFB347" stop-opacity="0.12"/><stop offset=".35" stop-color="#000" stop-opacity="${0.1 + amb}"/><stop offset="1" stop-color="#000" stop-opacity=".88"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#tl)"/>`; }

/* ============================================================ SCENE 07 · THE DISCOVERY (44.2–51.4) */
(function () {
  const T0 = 44.2, DUR = 7.2;
  const holdTorch = (p) => R.pose({ arms: { f: { sh: 118, el: 26, hand: 'fist' } } }, p);
  function jake(lt) {
    if (lt < 2.0) return { x: 200 + 160 * lt, facing: 1, pose: holdTorch(M.sneak(lt, 1.4)), expr: 'curious', torch: 'wrist_f' };
    if (lt < 3.2) { const u = (lt - 2.0) / 1.2; return { x: 520, facing: 1, pose: R.pose({ arms: { r: { sh: 150, el: 16, hand: 'fist' } }, head: 6 * Math.sin(u * Math.PI * 2) }, M.idleFront(lt)), expr: { brow: [-10, -4, -10, -4], eyes: 'look', look: [lerp(-8, 8, u), -3], mouth: u > 0.5 ? 'o' : 'flat' }, torch: 'wrist_r' }; }
    if (lt < 4.8) return { x: 520 + 210 * (lt - 3.2), facing: 1, pose: holdTorch(M.walk(lt)), expr: 'happy', torch: 'wrist_f' };
    const bend = R.pose({ spine: 22, head: -12, arms: { f: { sh: 70, el: 12, hand: 'open' }, b: { sh: 90, el: 40, hand: 'fist' } } });
    const hold = R.pose({ spine: 0, head: -10, arms: { f: { sh: 52, el: 76, hand: 'fist' }, b: { sh: 90, el: 40, hand: 'fist' } } });
    return { x: 856, facing: 1, pose: R.keyed(lt, [[4.8, holdTorch(M.idle(lt))], [5.4, bend], [5.75, bend], [6.4, hold]]), expr: lt < 5.6 ? 'curious' : { brow: [-12, -6, -12, -6], eyes: 'wide', mouth: 'o' }, torch: 'wrist_b', grab: lt > 5.6 };
  }
  function frame(lt) {
    const T = T0 + lt, j = jake(lt);
    let c;
    if (lt < 2.0) c = { x: 560, y: -560, z: 0.82 };
    else if (lt < 3.2) { const e = ease((lt - 2.0) / 1.2); c = { x: lerp(560, 760, e), y: lerp(-560, -900, e), z: lerp(0.82, 0.5, e) }; }   // wide chamber reveal
    else if (lt < 6.2) { const e = ease((lt - 3.2) / 3.0); c = { x: lerp(760, 980, e), y: lerp(-900, -480, e), z: lerp(0.5, 1.1, e) }; }
    else { const e = ease((lt - 6.2) / 1.0); c = { x: lerp(980, 1010, e), y: lerp(-480, -420, e), z: lerp(1.1, 2.2, e) }; }   // artifact close-up
    const o = { x: j.x, facing: j.facing, pose: j.pose };
    let m = chamber(lt, 0, 0) + draw(T, { ...o, expr: j.expr });
    const tw = where(o, j.torch); m += torch(tw[0], tw[1] - 10, lt);
    if (j.grab) { const w = where(o, 'wrist_f'); m += artifact(w[0] + 10, w[1] - 30, 0.9, lt, 1.4); } else m += artifact(1110, -380, 0.9, lt, 0.8);
    let g = layer(1, c, m);
    const sx = (tw[0] - c.x) * c.z + 540, sy = (tw[1] - 60 - c.y) * c.z + 960;
    g += darkness(sx, sy, 900 * c.z, lt > 2.0 && lt < 3.4 ? 0.0 : 0.12);
    g += L.dust(lt, 0.6, '#E8C890');
    if (lt < 0.25) g += `<rect width="${W}" height="${H}" fill="#FFCF5A" opacity="${f((1 - lt / 0.25) * 100) / 100}"/>`;
    return g;
  }
  window.SCENES.push({ n: 7, t0: T0, dur: DUR, frame, defs: '' });
})();

/* ============================================================ SCENE 08 · THE TWIST (51.4–60.0) */
(function () {
  const T0 = 51.4, DUR = 8.6;
  function jake(lt) {
    if (lt < 1.6) { const u = ease(clamp(lt / 0.8)); return { x: 860, facing: 1, pose: R.pose({ arms: { l: { sh: lerp(60, 160, u), el: lerp(90, 14, u), hand: 'fist' }, r: { sh: lerp(60, 160, u), el: lerp(90, 14, u), hand: 'fist' } }, breath: lt * 2 }, R.STAND_FRONT), expr: { brow: [-10, -6, -10, -6], eyes: 'look', look: [0, -7], mouth: 'smallsmile' }, art: 'up' }; }
    if (lt < 3.2) { const s = Math.sin(lt * 9); return { x: 860 + 24 * s, facing: 1, pose: R.pose({ spine: 12 * s, head: -6 * s, arms: { l: { sh: 85 + 20 * s, el: 30, hand: 'open' }, r: { sh: 60, el: 80, hand: 'fist' } }, legs: { l: { hip: 12, knee: 14 }, r: { hip: 12, knee: 14 } } }, R.STAND_FRONT), expr: 'scared', art: 'chest' }; }
    if (lt < 4.0) return { x: 860, facing: -1, pose: R.keyed(lt, [[3.2, M.idle(lt)], [3.6, R.pose({ spine: -6, arms: { f: { sh: 50, el: 80, hand: 'fist' } } })]]), expr: 'surprised', art: 'side' };
    const back = lt > 5.0 ? (lt - 5.0) : 0;
    return { x: 860 + 150 * Math.min(back, 1.6), facing: -1, pose: back > 0 ? R.pose({ spine: -10, head: 6, arms: { f: { sh: 60, el: 70, hand: 'fist' }, b: { sh: 70, el: 40, hand: 'open' } } }, M.walk(-lt, 1.2)) : R.pose({ spine: -8, arms: { f: { sh: 50, el: 80, hand: 'fist' } } }), expr: 'scared', art: 'side' };
  }
  function frame(lt) {
    const T = T0 + lt, j = jake(lt);
    if (lt > 6.6) { // cut to black → TO BE CONTINUED...
      const u = clamp((lt - 6.9) / 0.6), e = Math.max(0, 1 - (lt - 6.6) / 1.2);
      return `<rect width="${W}" height="${H}" fill="#000"/>` + (e > 0 ? `<rect x="390" y="820" width="110" height="40" rx="10" fill="#FF5A2E" opacity="${f(e * 100) / 100}"/><rect x="580" y="820" width="110" height="40" rx="10" fill="#FF5A2E" opacity="${f(e * 100) / 100}"/>` : '') +
        `<text x="540" y="1000" text-anchor="middle" font-family="DejaVu Serif, Georgia, serif" font-weight="700" font-size="76" fill="#E8C870" letter-spacing="4" opacity="${f(u * 100) / 100}">TO BE CONTINUED...</text>`;
    }
    const quake = lt > 1.5 ? 1 : 0, eyes = clamp((lt - 4.0) / 0.6), headTurn = lt > 4.0 ? -10 * ease(clamp((lt - 4.0) / 1.0)) : 0;
    let c;
    if (lt < 1.6) c = { x: 870, y: -620, z: 1.7 };                                                      // artifact close-up
    else if (lt < 3.2) c = { x: 760, y: -700, z: 0.75 };                                                // the chamber shakes
    else if (lt < 5.6) { const e = ease((lt - 3.2) / 1.4); c = { x: lerp(760, 560, e), y: lerp(-700, -1050, e), z: lerp(0.75, 0.6, e) }; }  // over-the-shoulder reveal of the statue
    else { const e = ease((lt - 5.6) / 0.7); c = { x: lerp(560, 150, e), y: lerp(-1050, -1360, e), z: lerp(0.6, 2.4, e) }; }   // extreme close-up on the eyes
    if (quake) { const a = 12 * (lt < 3.2 ? 1 : 0.6); c.x += a * Math.sin(lt * 41); c.y += a * Math.sin(lt * 33); }
    const o = { x: j.x, facing: j.facing, pose: j.pose };
    let m = chamber(lt, 0, 0);
    m = m.replace(guardian(150, 0, 2.2, 0), guardian(150, 0, 2.2, eyes, headTurn, '#FF6A2E'));
    m += draw(T, { ...o, expr: j.expr });
    const wr = where(o, j.art === 'up' ? 'wrist_r' : j.art === 'chest' ? 'wrist_r' : 'wrist_f');
    m += artifact(j.art === 'up' ? (wr[0] + where(o, 'wrist_l')[0]) / 2 : wr[0] + 10, wr[1] - 30, 0.9, lt, 1.6 + Math.sin(lt * 8) * 0.4);
    // falling stones
    if (quake) for (let k = 0; k < 7; k++) { const t0 = 1.5 + k * 0.35, u = lt - t0; if (u < 0 || u > 1.4) continue; const x = 300 + rnd(k, 9) * 1100, y = -1800 + 2200 * u * u;
      m += `<path transform="translate(${f(x)},${f(Math.min(y, -30))}) rotate(${f(u * 200)})" d="M-40,-30 L30,-40 L44,20 L-20,40 Z" fill="#6E6456" stroke="${OUT}" stroke-width="5"/>`; }
    let g = layer(1, c, m);
    const sx = (wr[0] - c.x) * c.z + 540, sy = (wr[1] - 60 - c.y) * c.z + 960;
    g += darkness(sx, sy, 1000 * Math.min(c.z, 1.2), 0.1);
    if (eyes > 0) g += `<rect width="${W}" height="${H}" fill="#FF3A1A" opacity="${f(eyes * 0.08 * 100) / 100}"/>`;
    g += L.dust(lt, quake ? 0.9 : 0.4, '#D9C9A0') + fallingDust(lt, quake ? 0.7 : 0);
    return g;
  }
  window.SCENES.push({ n: 8, t0: T0, dur: DUR, frame, defs: '' });
})();
})();
