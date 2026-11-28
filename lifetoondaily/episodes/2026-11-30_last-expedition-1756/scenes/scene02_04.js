/* Scenes 02 (storm), 03 (into the unknown), 04 (the hidden danger). */
(function () {
const L = window.LIB, R = L.R, M = R.MOVES, J = window.JUNGLE;
const { f, rnd, layer, OUT, W, H, lerp, ease, clamp, OUTFIT } = L;
const draw = (T, o) => R.draw('jake', { y: 0, scale: 1, outfit: OUTFIT, t: T, blink: (T % 3.3) < 0.11, ...o, expr: L.speak(T, o.expr || 'determined') });
const where = (o, j) => R.where('jake', { y: 0, scale: 1, outfit: OUTFIT, ...o }, j);
const cutlass = (o, a = 0) => { const w = where(o, o.pose.view === 'front' ? 'wrist_r' : 'wrist_f'); const ang = (o.pose.view === 'front' ? 0 : (o.pose.spine + o.pose.arms.f.sh + o.pose.arms.f.el)) * (o.facing || 1);
  return `<g transform="translate(${f(w[0])},${f(w[1])}) rotate(${f(-ang + 180 + a)})"><rect x="-6" y="-8" width="12" height="26" rx="4" fill="#5A3A20" stroke="${OUT}" stroke-width="3"/><path d="M-5,-10 L5,-10 Q14,-80 2,-130 Q-6,-80 -5,-10 Z" fill="#D8DDE2" stroke="${OUT}" stroke-width="3.5"/><path d="M-14,-10 L14,-10" stroke="#C9A24A" stroke-width="6" stroke-linecap="round"/></g>`; };

/* ============================================================ SCENE 02 · THE STORM (9.6–16.6) */
(function () {
  const T0 = 9.6, DUR = 7.0;
  const pullA = R.pose({ spine: -4, head: -10, arms: { f: { sh: 140, el: 10, hand: 'fist' }, b: { sh: 128, el: 16, hand: 'fist' } }, legs: { f: { hip: 18, knee: -6 }, b: { hip: -14, knee: -10 } } });
  const pullB = R.pose({ spine: -20, head: -4, arms: { f: { sh: 72, el: 48, hand: 'fist' }, b: { sh: 64, el: 56, hand: 'fist' } }, legs: { f: { hip: 26, knee: -8 }, b: { hip: -22, knee: -14 } } });
  const gust = R.pose({ spine: -26, head: 8, arms: { f: { sh: 122, el: 40, hand: 'open' }, b: { sh: 152, el: 22, hand: 'open' } }, legs: { f: { hip: 30, knee: -10 }, b: { hip: -26, knee: -22 } } });
  const hug = R.pose({ spine: 14, head: -6, arms: { f: { sh: 88, el: 74, hand: 'fist' }, b: { sh: 82, el: 82, hand: 'fist' } }, legs: { f: { hip: 10, knee: -12 }, b: { hip: -16, knee: -8 } } });
  const knee = R.pose({ spine: 10, head: -10, groundAll: true, arms: { f: { sh: 105, el: 40, hand: 'fist' }, b: { sh: 30, el: 40, hand: 'open' } }, legs: { f: { hip: 86, knee: -90 }, b: { hip: -8, knee: -84, foot: -30 } } });
  function jake(lt) {
    if (lt < 2.2) { const c = (Math.sin(lt * 2 * Math.PI / 1.0 - Math.PI / 2) + 1) / 2; return { x: 430 - 18 * c, facing: 1, pose: R.mix(pullA, pullB, ease(c)), expr: 'determined', rope: true }; }
    if (lt < 3.4) { const u = ease((lt - 2.2) / 1.2); return { x: 412 - 120 * u, facing: 1, pose: R.mix(pullB, gust, ease(clamp((lt - 2.2) / 0.35))), expr: 'scared', rope: lt < 2.45 }; }
    if (lt < 4.0) { const u = (lt - 3.4) / 0.6; return { x: lerp(292, 640, ease(u)), facing: 1, pose: M.run(lt), expr: 'determined' }; }
    if (lt < 4.9) return { x: 640, facing: 1, pose: hug, expr: 'determined' };
    if (lt < 5.4) return { x: 640 - 20 * ease((lt - 4.9) / 0.5), facing: 1, pose: R.keyed(lt, [[4.9, hug], [5.25, knee]]), expr: 'scared' };
    return { x: 620, facing: 1, pose: R.keyed(lt, [[5.4, knee], [5.9, knee], [6.8, R.pose({ spine: 6, arms: { f: { sh: 100, el: 40, hand: 'fist' }, b: { sh: 20, el: 30 } } })]]), expr: 'determined' };
  }
  function cam(lt) { const sh = lt > 4.6 && lt < 5.6 ? 14 * Math.sin(lt * 40) * (1 - (lt - 4.6)) : 3 * Math.sin(lt * 23);
    return { x: 520 + sh, y: -660 + sh * 0.6, z: 0.95, rot: 5 * Math.sin(lt * 1.3) }; }
  function frame(lt) {
    const T = T0 + lt, c = cam(lt), j = jake(lt);
    let g = `<rect width="${W}" height="${H}" fill="url(#stormsky)"/>`;
    for (let i = 0; i < 7; i++) { const x = ((i * 260 + lt * 70) % 1700) - 300, y = 140 + (i % 3) * 120; g += `<g fill="#26303C" opacity=".9"><ellipse cx="${f(x)}" cy="${y}" rx="190" ry="60"/><ellipse cx="${f(x + 90)}" cy="${y - 36}" rx="120" ry="60"/></g>`; }
    // distant heaving sea seen over the bulwark
    let sea = `<rect x="-2000" y="-600" width="5000" height="800" fill="#24404F"/>`;
    for (let k = 0; k < 4; k++) { let d = `M-2000,200`; for (let x = -2000; x <= 3000; x += 80) d += ` L${x},${f(-430 + k * 70 + 90 * Math.sin(x * 0.004 + lt * 1.6 + k) + 30 * Math.sin(x * 0.013 + lt * 2.4))}`; sea += `${d} L3000,200 Z`.replace(/^/, `<path d="`) + `" fill="${['#2E4A5C', '#284454', '#223B48', '#1C3441'][k]}" stroke="#C9D8E2" stroke-width="4"/>`; }
    g += layer(0.6, c, sea);
    // deck, bulwark, mast, sail, ropes
    let m = `<rect x="-1500" y="-190" width="4000" height="190" fill="#6A4428" stroke="${OUT}" stroke-width="5"/><rect x="-1500" y="-206" width="4000" height="22" fill="#8A5A32" stroke="${OUT}" stroke-width="5"/>`;
    for (let x = -1500; x < 2500; x += 160) m += `<rect x="${x}" y="-190" width="16" height="190" fill="#4E3220"/>`;
    m += `<rect x="-1500" y="0" width="4000" height="1600" fill="#9A6A3C"/>`; for (let r = 0; r < 8; r++) m += `<path d="M-1500,${30 + r * 70} L2500,${30 + r * 70}" stroke="#7A4E2C" stroke-width="4"/>`;
    m += `<rect x="742" y="-2400" width="56" height="2400" fill="#6E4A2C" stroke="${OUT}" stroke-width="6"/>`;
    const fl = 40 * Math.sin(lt * 7) + 25 * Math.sin(lt * 11);
    m += `<path d="M560,-1500 Q${f(680 + fl)},-1300 560,-1050 L960,-1050 Q${f(1060 + fl)},-1300 960,-1500 Z" fill="#E6DAC0" stroke="${OUT}" stroke-width="6" opacity=".95"/>`;
    m += `<path d="M770,-1400 L-200,-190 M770,-1200 L1500,-190" stroke="#3B2A1E" stroke-width="5"/>`;
    m += `<rect x="180" y="-60" width="60" height="22" rx="8" fill="#5A3A20" stroke="${OUT}" stroke-width="4"/>`;
    const o = { x: j.x, facing: j.facing, pose: j.pose };
    if (j.rope) { const w = where(o, 'wrist_f'); m += `<path d="M770,-1300 L${f(w[0])},${f(w[1])}" stroke="#B9955A" stroke-width="9"/><path d="M${f(w[0])},${f(w[1])} Q${f((w[0] + 210) / 2)},${f(w[1] + 160)} 210,-50" stroke="#B9955A" stroke-width="9" fill="none"/>`; }
    else m += `<path d="M770,-1300 Q${f(700 + 60 * Math.sin(lt * 6))},-700 ${f(640 + 80 * Math.sin(lt * 5))},-300" stroke="#B9955A" stroke-width="9" fill="none"/>`;
    m += draw(T, { ...o, expr: j.expr });
    // wave crashing over the deck (4.6–5.6)
    const wu = (lt - 4.55) / 1.0;
    if (wu > 0 && wu < 1) { const x = lerp(1700, -900, ease(wu)), hgt = 900 * Math.sin(wu * Math.PI);
      m += `<path d="M${f(x)},40 Q${f(x + 150)},${f(-hgt)} ${f(x + 520)},${f(-hgt * 0.7)} Q${f(x + 760)},${f(-hgt * 0.2)} ${f(x + 1100)},40 Z" fill="#DDEBF2" opacity=".88" stroke="#FFFFFF" stroke-width="10"/>`;
      for (let k = 0; k < 14; k++) m += `<circle cx="${f(x + 100 + rnd(k, 3) * 900)}" cy="${f(-hgt * rnd(k, 4) - 60)}" r="${f(10 + rnd(k, 5) * 24)}" fill="#FFFFFF" opacity=".85"/>`; }
    g += layer(1, c, m);
    g += L.rain(lt + 3, 1) + L.lightning(lt, [0.0, 2.35, 4.55, 6.3]);
    g += `<rect width="${W}" height="${H}" fill="#0E1A2A" opacity=".22"/>` + L.vignette(0.9);
    if (lt > 6.8) g += `<rect width="${W}" height="${H}" fill="#1E3A22" opacity="${f(clamp((lt - 6.8) / 0.2) * 100) / 100}"/>`;
    return g;
  }
  window.SCENES.push({ n: 2, t0: T0, dur: DUR, frame, defs: `<linearGradient id="stormsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A222E"/><stop offset="1" stop-color="#3C4A5A"/></linearGradient>` });
})();

/* ============================================================ SCENE 03 · INTO THE UNKNOWN (16.6–23.6) */
(function () {
  const T0 = 16.6, DUR = 7.0, VINE = 420, LOG = 480, ROCK = [700, 960], STONE = 1240;
  const raise = R.pose({ spine: -4, arms: { f: { sh: 160, el: 30, hand: 'fist' }, b: { sh: -10, el: 20 } } });
  const swing = R.pose({ spine: 14, arms: { f: { sh: 28, el: 8, hand: 'fist' }, b: { sh: -20, el: 20 } }, legs: { f: { hip: 22, knee: -10 }, b: { hip: -12, knee: -6 } } });
  const point = R.pose({ spine: 4, head: -6, arms: { f: { sh: 96, el: 4, hand: 'point' }, b: { sh: -6, el: 10 } } });
  function jake(lt) {
    if (lt < 1.4) return { x: 205 * lt, pose: M.walk(lt), expr: 'curious', blade: lt > 1.0 };
    if (lt < 2.4) { const P = R.keyed(lt, [[1.4, M.idle(lt)], [1.75, raise], [1.95, raise], [2.1, swing], [2.4, R.pose({ spine: 4, arms: { f: { sh: 30, el: 30, hand: 'fist' } } })]]); return { x: 287, pose: P, expr: lt < 2.0 ? 'determined' : 'neutral', blade: true }; }
    if (lt < 3.6) { const P = R.pose({ spine: 44, head: -30, legs: { f: { hip: 40, knee: -80 }, b: { hip: 10, knee: -70 } } }, M.sneak(lt, 0.9)); return { x: 287 + 300 * (lt - 2.4), pose: P, expr: 'curious', blade: true }; }
    if (lt < 4.6) { const x = 647 + 320 * (lt - 3.6), y = x < ROCK[0] + 40 ? -150 * clamp((x - ROCK[0] + 30) / 70) : x > ROCK[1] - 40 ? -150 * clamp((ROCK[1] + 30 - x) / 70) : -150; return { x, y, pose: R.pose({ spine: 10 }, M.walk(lt)), expr: 'determined' }; }
    if (lt < 5.3) { const u = ease(clamp((lt - 4.6) / 0.3)); return { x: 967, pose: R.pose({ arms: { l: { sh: 30, el: 60 - 10 * u, hand: 'fist' }, r: { sh: 34, el: 118, hand: 'open' } }, breath: lt * 2 }, R.STAND_FRONT), expr: { brow: [-4, -2, -10, -8], eyes: 'look', look: [3, 6], mouth: 'flat' }, map: u, compass: true }; }
    return { x: 967 + 60 * ease(clamp((lt - 5.3) / 0.5)), pose: R.keyed(lt, [[5.3, M.idle(lt)], [5.6, point]]), expr: lt < 5.6 ? 'surprised' : 'determined' };
  }
  function frame(lt) {
    const T = T0 + lt, j = jake(lt), cx = clamp(j.x + 120, 300, 1300), c = { x: cx, y: lerp(-600, -520, ease(lt / DUR)), z: lerp(0.95, 1.08, ease(lt / DUR)) };
    const o = { x: j.x, y: j.y || 0, facing: 1, pose: j.pose };
    let m = '';
    // fallen tree to duck under
    m += `<path d="M${LOG - 420},-520 L${LOG + 420},-470 L${LOG + 420},-400 L${LOG - 420},-450 Z" fill="#6E5038" stroke="${OUT}" stroke-width="6"/><path d="M${LOG + 380},-472 L${LOG + 380},0 M${LOG - 380},-480 L${LOG - 420},0" stroke="#6E5038" stroke-width="22"/>`;
    // vine (cut at 2.1 s)
    const cutU = clamp((lt - 2.1) / 0.9);
    if (cutU <= 0) m += `<path d="M${VINE},-2200 Q${f(VINE + 30 * Math.sin(lt * 1.3))},-1000 ${VINE},-20" stroke="#2F6230" stroke-width="12" fill="none"/>`;
    else { m += `<path d="M${VINE},-2200 Q${f(VINE + 80 * Math.sin(lt * 5) * (1 - cutU))},-1200 ${f(VINE + 60 * Math.sin(lt * 4))},-420" stroke="#2F6230" stroke-width="12" fill="none"/>`;
      m += `<g transform="translate(${VINE},${f(-420 + 420 * ease(cutU))}) rotate(${f(70 * cutU)})"><path d="M0,0 L0,400" stroke="#2F6230" stroke-width="12"/></g>`; }
    // rock to climb over and the carved stone
    m += `<path d="M${ROCK[0]},0 Q${ROCK[0] + 20},-150 ${ROCK[0] + 80},-158 L${ROCK[1] - 80},-162 Q${ROCK[1] - 20},-150 ${ROCK[1]},0 Z" fill="#8E8A7A" stroke="${OUT}" stroke-width="5"/>`;
    const glow = clamp((lt - 5.0) / 0.6);
    m += `<path d="M${STONE - 110},0 L${STONE - 100},-300 Q${STONE},-360 ${STONE + 100},-300 L${STONE + 110},0 Z" fill="#9A968C" stroke="${OUT}" stroke-width="5"/><path d="M${STONE},-150 m-40,0 a40,40 0 1,1 80,0 a26,26 0 1,1 -52,0 a14,14 0 1,1 28,0" stroke="${glow > 0 ? '#F2C230' : '#6E6A62'}" stroke-width="7" fill="none"/>${glow > 0 ? `<circle cx="${STONE}" cy="-150" r="90" fill="#F2C230" opacity="${f(glow * 0.25 * 100) / 100}"/>` : ''}`;
    m += draw(T, { ...o, expr: j.expr });
    if (j.blade) m += cutlass(o);
    if (j.map) { const lw = where(o, 'wrist_l'); m += `<g transform="translate(${f(lw[0] + 10)},${f(lw[1] - 20)}) scale(${f(0.5 + 0.5 * j.map)},1)"><rect x="-70" y="-50" width="140" height="100" fill="#E8D7A8" stroke="${OUT}" stroke-width="4"/><path d="M-50,10 q30,-20 60,0 t50,0" stroke="#9A5A3A" stroke-width="3.5" fill="none" stroke-dasharray="7 5"/></g>`; }
    if (j.compass) { const rw = where(o, 'wrist_r'); m += `<g transform="translate(${f(rw[0] - 4)},${f(rw[1] - 22)})"><circle r="24" fill="#C9A24A" stroke="${OUT}" stroke-width="4"/><circle r="17" fill="#F2E8CC"/><path transform="rotate(${f(-40 + 30 * Math.sin(lt * 6))})" d="M0,-14 L4,0 L0,14 L-4,0 Z" fill="#B83A2E"/></g>`; }
    let g = J.all(c, lt, m, { front: 0.5 });
    if (lt < 0.2) g += `<rect width="${W}" height="${H}" fill="#1E3A22" opacity="${f((1 - lt / 0.2) * 100) / 100}"/>`;
    return g + L.vignette(0.7);
  }
  window.SCENES.push({ n: 3, t0: T0, dur: DUR, frame, defs: '' });
})();

/* ============================================================ SCENE 04 · THE HIDDEN DANGER (23.6–31.0) */
(function () {
  const T0 = 23.6, DUR = 7.4, PLATE = 140, LOGX = 1300, GAP = [2300, 2560], BR = 230;
  function jake(lt) {
    if (lt < 0.7) return { x: 205 * lt, facing: 1, pose: M.walk(lt), expr: 'curious' };
    if (lt < 2.2) { const look = lt > 1.0; return { x: 143, facing: look ? -1 : 1, pose: R.pose({ spine: look ? -6 : 0, head: look ? -6 : 0 }, M.idle(lt)), expr: lt < 1.0 ? 'surprised' : 'scared' }; }
    const u = lt - 2.2, x = 143 + 520 * u;
    const jumpAt = (x0, span, liftH) => { const a = (x - x0) / span; return a > 0 && a < 1 ? { lift: liftH * Math.sin(a * Math.PI), a } : null; };
    let P = M.run(lt), y = 0, expr = 'scared';
    const j1 = jumpAt(LOGX - 200, 400, 170), j2 = jumpAt(GAP[0] - 60, GAP[1] - GAP[0] + 160, 240);
    if (j1) P = R.pose({ lift: j1.lift, ground: true, groundFeetOnly: true }, M.jump(0.6));
    if (j2) P = R.pose({ lift: j2.lift, ground: true, groundFeetOnly: true }, M.jump(0.6));
    if (x > LOGX + 200 && x < LOGX + 420) P = R.pose({ spine: 34, head: -20, arms: { f: { sh: 90, el: 30, hand: 'open' }, b: { sh: 120, el: 30, hand: 'open' } } }, M.run(lt));   // stumble and recover
    if (x > GAP[1] + 100) { const v = clamp((x - GAP[1] - 100) / 220); return { x: GAP[1] + 100 + 220 * ease(v), facing: v > 0.6 ? -1 : 1, pose: R.keyed(v, [[0, R.pose({ spine: 30, head: -10 }, M.run(lt))], [1, R.pose({ spine: 12, head: 4 }, M.idle(lt))]]), expr: 'surprised' }; }
    return { x, facing: 1, pose: P, expr };
  }
  function boulder(lt) { if (lt < 1.3) return null; const x = -760 + 545 * (lt - 1.3), fall = x + BR > GAP[0] + BR * 1.2 ? Math.pow((x - GAP[0] - BR * 0.2) / 200, 2) * 300 : 0;
    return { x, y: -BR + fall, rot: (x / BR) * 57.3, gone: fall > 1600 }; }
  function frame(lt) {
    const T = T0 + lt, j = jake(lt), b = boulder(lt);
    let c;
    if (lt < 0.75) c = { x: 150, y: -70, z: lerp(2.2, 2.0, lt / 0.75) };                       // foot close-up on the pressure plate
    else if (lt < 2.2) { const e = ease((lt - 0.75) / 1.0); c = { x: lerp(150, -120, e), y: lerp(-70, -640, e), z: lerp(2.0, 0.72, e) }; }   // pull out: the boulder appears
    else c = { x: j.x - 60, y: -600, z: 0.74 };                                                     // dynamic chase tracking
    if (b && !b.gone) { const d = Math.abs(b.x - j.x), shk = clamp(1 - d / 900) * 16; c.x += shk * Math.sin(lt * 37); c.y += shk * Math.sin(lt * 29); }
    const o = { x: j.x, facing: j.facing, pose: j.pose };
    let m = '';
    m += `<rect x="${PLATE - 60}" y="-8" width="120" height="${lt > 0.55 ? 18 : 10}" fill="#8E8A7A" stroke="${OUT}" stroke-width="4"/><path d="M${PLATE - 20},-2 l20,0 m-10,-6 l0,12" stroke="#5A5650" stroke-width="3"/>`;
    m += `<g transform="translate(${LOGX},0)"><rect x="-260" y="-90" width="520" height="90" rx="44" fill="#6E5038" stroke="${OUT}" stroke-width="5"/><ellipse cx="260" cy="-45" rx="24" ry="44" fill="#A07A52" stroke="${OUT}" stroke-width="4"/></g>`;
    m += `<rect x="${GAP[0]}" y="-12" width="${GAP[1] - GAP[0]}" height="2000" fill="#1C2A1A"/><path d="M${GAP[0]},-12 l0,2000 M${GAP[1]},-12 l0,2000" stroke="${OUT}" stroke-width="6"/>`;
    // slope where the boulder starts
    m += `<path d="M-1400,-900 L-700,-300 L-500,0 L-1400,0 Z" fill="#7A6A4E" stroke="${OUT}" stroke-width="5"/>`;
    if (b && !b.gone) { m += `<g transform="translate(${f(b.x)},${f(b.y)}) rotate(${f(b.rot)})"><circle r="${BR}" fill="#8E8A80" stroke="${OUT}" stroke-width="7"/><path d="M-120,-60 a120,120 0 0,1 240,0 M-90,70 l180,0 M0,-180 l0,90" stroke="#6E6A62" stroke-width="10" fill="none"/><circle r="40" fill="none" stroke="#6E6A62" stroke-width="8"/></g>`;
      if (b.y < -BR + 20) for (let k = 0; k < 4; k++) m += `<circle cx="${f(b.x - BR - 30 - k * 40)}" cy="${f(-30 - 20 * k)}" r="${f(30 + 15 * k)}" fill="#D9C9A0" opacity="${0.5 - k * 0.1}"/>`; }
    m += draw(T, { ...o, expr: j.expr });
    let g = J.all(c, lt, m, { front: 0.35, mist: 0.3 });
    if (lt > 0.55 && lt < 0.8) g += `<text x="760" y="1500" font-family="DejaVu Sans" font-weight="800" font-size="70" fill="#FFE27A" stroke="${OUT}" stroke-width="10" paint-order="stroke" opacity="${f((1 - (lt - 0.55) / 0.25) * 100) / 100}">*click*</text>`;
    return g + L.vignette(0.8);
  }
  window.SCENES.push({ n: 4, t0: T0, dur: DUR, frame, defs: '' });
})();
})();
