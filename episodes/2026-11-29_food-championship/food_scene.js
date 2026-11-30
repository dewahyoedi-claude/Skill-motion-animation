/* World Food Championship: full 120 s animation. Built as data_food.js + foods.js + this file (see make_food.sh). 0 credits. */
const FD = window.FD, W = 1080, H = 1920, O = '#1A1210';
window.DURATION = FD.DUR;
window.EXTRA_DEFS = window.FOOD_DEFS + window.FLAG_DEFS + `
<radialGradient id="red" cx=".3" cy=".3" r="1"><stop offset="0" stop-color="#FF5A4A"/><stop offset="1" stop-color="#5A0A0E"/></radialGradient>
<radialGradient id="blue" cx=".7" cy=".3" r="1"><stop offset="0" stop-color="#4AA8FF"/><stop offset="1" stop-color="#08205A"/></radialGradient>
<radialGradient id="spot" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6D0" stop-opacity=".5"/><stop offset="1" stop-color="#FFF6D0" stop-opacity="0"/></radialGradient>
<radialGradient id="mbg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#2A1E46"/><stop offset="1" stop-color="#0A0614"/></radialGradient>
<linearGradient id="gaugeArc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E8324A"/><stop offset=".45" stop-color="#F2C230"/><stop offset=".55" stop-color="#F2C230"/><stop offset="1" stop-color="#2F8BFF"/></linearGradient>
<linearGradient id="tugR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7A0F12"/><stop offset="1" stop-color="#FF5A4A"/></linearGradient>
<linearGradient id="tugB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4AA8FF"/><stop offset="1" stop-color="#0B2A6E"/></linearGradient>
<radialGradient id="glowR" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF4A3A" stop-opacity=".7"/><stop offset="1" stop-color="#FF4A3A" stop-opacity="0"/></radialGradient>
<radialGradient id="glowB" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3A9BFF" stop-opacity=".7"/><stop offset="1" stop-color="#3A9BFF" stop-opacity="0"/></radialGradient>
<radialGradient id="glowG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE27A" stop-opacity=".8"/><stop offset="1" stop-color="#FFE27A" stop-opacity="0"/></radialGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0A0"/><stop offset=".5" stop-color="#F2C230"/><stop offset="1" stop-color="#A87A10"/></linearGradient>
<filter id="neon"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="soft"><feGaussianBlur stdDeviation="3"/></filter>`;

const f1 = n => Math.round(n * 10) / 10;
const rn = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const cl = v => Math.max(0, Math.min(1, v)), ez = v => { v = cl(v); return v * v * (3 - 2 * v); }, lp = (a, b, u) => a + (b - a) * u;
const back = v => { v = cl(v); const s = 1.9; return 1 + (s + 1) * Math.pow(v - 1, 3) + s * Math.pow(v - 1, 2); };
const TT = (x, y, s, txt, fill, o = '') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="${s}" fill="${fill}" stroke="${O}" stroke-width="${s * 0.16}" paint-order="stroke" stroke-linejoin="round" ${o}>${txt}</text>`;
const INFO = window.FOOD_INFO, FL = id => window.FLAG_OF[id];
const food = (id, x, y, s = 1, rot = 0, R = 190) => `<g transform="translate(${f1(x)},${f1(y)}) rotate(${f1(rot)}) scale(${(s).toFixed(3)})"><g filter="url(#drop)">${window.FOOD[id](0, 0, R)}</g></g>`;

/* ---------------------------------------------------------------- shared backgrounds */
let crowdCache = '';
function arena(t) {
  if (!crowdCache) { let g = ''; for (let i = 0; i < 240; i++) { const x = rn(i, 1) * W, y = 980 + rn(i, 2) * 320; g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(18 + rn(i, 3) * 14)}" fill="#22183A"/><rect x="${f1(x - 22)}" y="${f1(y + 10)}" width="44" height="60" rx="14" fill="#22183A"/>`; } crowdCache = g; }
  let g = `<rect width="${W}" height="${H}" fill="#120C1E"/>` + crowdCache;
  for (let i = 0; i < 12; i++) { const ph = (t * 1.7 + rn(i, 9) * 10) % 1; if (ph < .12) g += `<circle cx="${f1(rn(i, 5) * W + Math.floor(t * 1.7) * 37 % 200 - 100)}" cy="${f1(1010 + rn(i, 6) * 260)}" r="${f1(16 + rn(i, 7) * 18)}" fill="#FFFFFF" opacity="${f1((1 - ph / .12) * 9) / 10}" filter="url(#soft)"/>`; }
  const a1 = Math.sin(t * .8) * 14, a2 = Math.sin(t * .7 + 2) * 14;
  g += `<g transform="rotate(${f1(a1)},200,0)"><path d="M120,0 L420,1500 L-80,1500 Z" fill="url(#spot)"/></g><g transform="rotate(${f1(a2)},880,0)"><path d="M960,0 L1160,1500 L660,1500 Z" fill="url(#spot)"/></g>`;
  g += `<path d="M-40,1400 L1120,1400 L1220,1920 L-140,1920 Z" fill="#2A4E8A" stroke="${O}" stroke-width="6"/><path d="M-40,1400 L1120,1400" stroke="#E9E4D8" stroke-width="10"/>`;
  [1300, 1240, 1180].forEach((y, k) => g += `<path d="M-20,${y} Q540,${y + 30} 1100,${y}" fill="none" stroke="${['#E8324A', '#F4F1EA', '#2F6FC0'][k]}" stroke-width="12"/>`);
  g += `<rect x="20" y="1150" width="44" height="300" fill="#C23B3B" stroke="${O}" stroke-width="5"/><rect x="1016" y="1150" width="44" height="300" fill="#2F6FC0" stroke="${O}" stroke-width="5"/>`;
  return g;
}
function belt(cx, cy, s, spin = 1) { return `<g transform="translate(${f1(cx)},${f1(cy)}) scale(${(s * spin).toFixed(3)},${s.toFixed(3)})"><rect x="-260" y="-50" width="520" height="100" rx="40" fill="#1A1A1A" stroke="${O}" stroke-width="6"/><ellipse cx="0" cy="0" rx="130" ry="110" fill="url(#gold)" stroke="${O}" stroke-width="7"/><ellipse cx="0" cy="0" rx="92" ry="76" fill="none" stroke="#A87A10" stroke-width="8"/>${TT(0, 22, 64, '🍽️', '#fff', 'stroke-width="0"')}<circle cx="-190" cy="0" r="24" fill="url(#gold)" stroke="${O}" stroke-width="4"/><circle cx="190" cy="0" r="24" fill="url(#gold)" stroke="${O}" stroke-width="4"/></g>`; }
function starBurst(x, y, r, c) { let p = ''; for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, rr = i % 2 ? r * .45 : r; p += `${i ? 'L' : 'M'}${f1(x + Math.cos(a) * rr)},${f1(y + Math.sin(a) * rr)}`; } return `<path d="${p}Z" fill="${c}" stroke="${O}" stroke-width="6"/>`; }


/* ---------------------------------------------------------------- Jake & friends in the front row */
const RG = window.ToonRig, MV = RG.MOVES;
const CREW = [['emma', 170, 'emma_casual', 1.4], ['jake', 410, 'jake_explorer', .3], ['budi', 670, 'budi_casual', 2.9], ['kwame', 915, 'kwame_casual', 2.2]];
function popcorn(x, y) { let g = `<path d="M${f1(x - 30)},${f1(y - 40)} l8,62 h44 l8,-62 Z" fill="#FFFFFF" stroke="${O}" stroke-width="4"/>`; for (let i = 0; i < 3; i++) g += `<rect x="${f1(x - 26 + i * 18)}" y="${f1(y - 38)}" width="8" height="58" fill="#E8324A"/>`; for (let i = 0; i < 7; i++) g += `<circle cx="${f1(x - 26 + i * 9)}" cy="${f1(y - 44 - (i % 2) * 8)}" r="9" fill="#FFF3C0" stroke="#E8C870" stroke-width="2"/>`; return g; }
/* mood: 'watch' (eating popcorn, swaying), 'cheer' (jumping, arms up), 'shock' (surprised, hands up), 'dance' */
function crewRow(t, mood, k = 0) {
  let g = `<rect x="0" y="1580" width="${W}" height="340" fill="#1A1430"/>`;
  for (let i = 0; i < 5; i++) g += `<rect x="${i * 230 - 20}" y="1620" width="200" height="170" rx="30" fill="#8A1E28" stroke="${O}" stroke-width="5"/>`;
  CREW.forEach(([id, x, outfit, seed], i) => {
    let pose, expr = 'happy';
    const lag = i * .09;
    if (mood === 'cheer') { pose = k - lag < 1.2 && k - lag > 0 ? MV.jumpFront(k - lag) : MV.cheer(t + seed); expr = 'laugh'; }
    else if (mood === 'shock') { pose = MV.shrug(t); expr = 'surprised'; }
    else if (mood === 'dance') { pose = MV.dance(t + seed * .3, .8, i % 2); expr = 'laugh'; }
    else { pose = MV.idleFront(t + seed); expr = Math.sin(t * 2 + seed) > .6 ? 'laugh' : 'happy'; }
    const y = 2060 + (mood === 'watch' ? Math.sin(t * 2.2 + seed) * 6 : 0);
    const o = { x, y, scale: 1.0, facing: 1, pose, expr, outfit, blink: ((t * .93 + seed) % 3.4) < .12, t };
    g += RG.draw(id, o);
  });
  if (mood === 'watch' || mood === 'shock') g += popcorn(470, 1800 + Math.sin(t * 3) * 4) + popcorn(730, 1800 + Math.sin(t * 3 + 1) * 4);
  g += `<rect x="-10" y="1790" width="${W + 20}" height="140" fill="#2A2050" stroke="${O}" stroke-width="6"/><rect x="-10" y="1790" width="${W + 20}" height="18" fill="#F2C230"/>`;
  g += TT(540, 1880, 40, '🍽️ WORLD FOOD CHAMPIONSHIP 🍽️', '#FFD93D');
  return g;
}

/* ---------------------------------------------------------------- phases */
function vsPhase(s, lt, d, t) {
  let g = `<path d="M0,0 H${W} V${H * .46} L0,${H * .54} Z" fill="url(#red)"/><path d="M0,${H * .54} L${W},${H * .46} V${H} H0 Z" fill="url(#blue)"/>`;
  for (let i = 0; i < 26; i++) { const x = ((i * 90 + t * 900) % 1600) - 300; g += `<path d="M${f1(x)},${H * .5 + 60} l320,-90" stroke="#fff" stroke-width="5" opacity=".16"/>`; }
  const p = ez(lt / Math.min(.6, d * .6));
  const title = s.kind === 'final' ? 'THE FINAL · FIGHT 14 OF 14' : `FIGHT ${s.n} OF 14`;
  g += TT(540, 150, 60, title, '#FFD93D');
  g += window.waving(FL(s.champ), lp(-400, 660, p), 300, 300, t, { pole: 380 }) + window.waving(FL(s.chal), lp(1500, 110, p), 1000, 290, t, { pole: 380, phase: 2 });
  g += food(s.champ, lp(-300, 300, p), 600, 1.05) + food(s.chal, lp(1380, 780, p), 1080, 1.05);
  const [cn, cc, cf] = INFO[s.champ], [hn, hc, hf] = INFO[s.chal];
  if (p > .5) {
    g += TT(300, 890, cn.length > 13 ? 52 : 70, cn, '#fff') + TT(300, 945, 40, `${cf} ${cc} · 🏆 CHAMP`, '#FFE3A3');
    g += TT(780, 1350, hn.length > 13 ? 52 : 70, hn, '#fff') + TT(780, 1405, 40, `${hf} ${hc} · 🥊`, '#BDE6FF');
  }
  const vb = back((lt - .25) / .4), sh = lt < .8 ? Math.sin(t * 80) * 6 * (1 - lt / .8) : 0;
  if (vb > 0) g += `<g transform="translate(${f1(760 + sh)},${f1(700 + sh)}) rotate(-8) scale(${vb.toFixed(3)})"><circle r="150" fill="#FFD93D" stroke="${O}" stroke-width="10"/>${TT(0, 50, 150, 'VS', '#E8324A', 'stroke-width="18"')}</g>`;
  return g;
}
function valueAt(v, p) {
  if (v.startsWith('★')) { const n = parseFloat(v.slice(1)); return '★ ' + lp(3.0, n, ez(p / .7)).toFixed(2); }
  if (v.startsWith('#')) { const n = parseInt(v.slice(1)); return '#' + Math.round(lp(100, n, ez(p / .7))); }
  return v;
}
function meterPhase(s, lt, d, t) {
  const p = cl(lt / d), fin = s.kind === 'final';
  const winSign = s.winner === s.champ ? -1 : 1, tgt = winSign * (s.res === 'KO' ? .86 : fin ? .2 : .34);
  const settle = fin ? .82 : .6, q = ez((p - settle) / (1 - settle));
  const swing = Math.sin(p * (fin ? 30 : 18)) * (fin ? .35 : .55) * Math.min(1, p * 4) * (1 - q);
  const needle = tgt * q + swing + Math.sin(t * 70) * .03 * (1 - q * .7);
  let g = `<rect width="${W}" height="${H}" fill="url(#mbg)"/>`;
  g += `<circle cx="250" cy="700" r="${f1(320 + 20 * Math.sin(t * 6))}" fill="url(#glowR)"/><circle cx="830" cy="700" r="${f1(320 + 20 * Math.sin(t * 6 + 2))}" fill="url(#glowB)"/>`;
  if (Math.sin(t * 23) > .2) g += `<path d="M560,300 L500,560 L580,580 L490,860 L600,600 L520,580 L600,300 Z" fill="#FFF6C0" filter="url(#neon)" opacity=".9"/>`;
  g += TT(540, 140, 46, fin ? 'THE FINAL · FIGHT 14 OF 14' : `FIGHT ${s.n} OF 14`, '#FFD93D') + TT(540, 225, 84, 'TASTE METER', '#FFFFFF', 'letter-spacing="4"');
  g += window.waving(FL(s.champ), 70, 300, 210, t, { pole: 300 }) + window.waving(FL(s.chal), 800, 300, 210, t, { pole: 300, phase: 1.5 });
  const lean = Math.sin(t * 5) * 4, push = needle * 30;
  g += food(s.champ, 250 + push * .5, 700, 1 + .03 * Math.sin(t * 7), 8 + lean) + food(s.chal, 830 + push * .5, 700, 1 + .03 * Math.sin(t * 7 + 1), -8 - lean);
  const [cn] = INFO[s.champ], [hn] = INFO[s.chal];
  g += TT(250, 950, cn.length > 12 ? 42 : 54, cn, '#fff') + TT(830, 950, hn.length > 12 ? 42 : 54, hn, '#fff');
  const cx = 540, cy = 1360, R = 300;
  g += `<path d="M${cx - R - 40},${cy} A${R + 40},${R + 40} 0 0 1 ${cx + R + 40},${cy} Z" fill="#120C22" stroke="${O}" stroke-width="8"/><path d="M${cx - R},${cy} A${R},${R} 0 0 1 ${cx + R},${cy}" fill="none" stroke="url(#gaugeArc)" stroke-width="52" filter="url(#neon)"/>`;
  for (let i = 0; i <= 20; i++) { const a = Math.PI * (1 - i / 20), L = i % 5 ? 20 : 40; g += `<path d="M${f1(cx + Math.cos(a) * (R - 38))},${f1(cy - Math.sin(a) * (R - 38))} L${f1(cx + Math.cos(a) * (R - 38 - L))},${f1(cy - Math.sin(a) * (R - 38 - L))}" stroke="#fff" stroke-width="${i % 5 ? 4 : 8}" stroke-linecap="round"/>`; }
  const ang = n => Math.PI / 2 - Math.max(-1, Math.min(1, n)) * Math.PI / 2 * .92;
  const nd = (n, op, w) => `<path d="M${cx},${cy} L${f1(cx + Math.cos(ang(n)) * (R - 64))},${f1(cy - Math.sin(ang(n)) * (R - 64))}" stroke="#FFFFFF" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
  g += nd(needle - .12 * (1 - q), .18, 10) + nd(needle + .08 * (1 - q), .25, 10) + nd(needle, 1, 16) + `<circle cx="${cx}" cy="${cy}" r="38" fill="#F2C230" stroke="${O}" stroke-width="8"/>`;
  const sub = v => v.startsWith('★') ? 'TasteAtlas score' : v === '20+' ? 'not in 2026 top 20' : 'TasteAtlas rank';
  const box = (x, val, raw, col) => `<g transform="translate(${x},${cy - 180})"><rect x="-128" y="-68" width="256" height="136" rx="26" fill="#0A0614" stroke="${col}" stroke-width="7"/>${TT(0, 15, 58, val, col)}${TT(0, 54, 24, sub(raw), '#CFC8E6', 'stroke-width="0"')}</g>`;
  g += box(150, valueAt(s.lv, p), s.lv, '#FF6B5A') + box(930, valueAt(s.rv, p), s.rv, '#6BB4FF');
  const ty = 1420, mid = 540 + needle * 420;
  g += `<rect x="90" y="${ty}" width="900" height="64" rx="32" fill="#120C22" stroke="${O}" stroke-width="7"/><rect x="100" y="${ty + 9}" width="${f1(Math.max(0, mid - 100))}" height="46" rx="23" fill="url(#tugR)"/><rect x="${f1(mid)}" y="${ty + 9}" width="${f1(Math.max(0, 980 - mid))}" height="46" rx="23" fill="url(#tugB)"/>`;
  g += `<g transform="translate(${f1(mid)},${ty + 32})"><circle r="52" fill="#FFF6C0" filter="url(#neon)"/><circle r="40" fill="#F2C230" stroke="${O}" stroke-width="6"/>${TT(0, 15, 40, '⚡', '#fff', 'stroke-width="0"')}</g>`;
  return g;
}
function resultPhase(s, lt, d, t) {
  const winL = s.winner === s.champ, KO = s.res === 'KO';
  let g = arena(t);
  const imp = .32, a = ez(lt / imp);
  let lx = lp(-200, 400, a), rx = lp(1280, 680, a), ly = 1000, ry = 1000, lr = 0, rr = 0, ls = 1, rs = 1;
  if (lt > imp) {
    const k = lt - imp;
    if (winL) { rx = 680 + k * (KO ? 1400 : 300); ry = 1000 - (KO ? Math.sin(Math.min(k, 1) * Math.PI) * 400 : 0) + (KO ? 0 : Math.min(k * 300, 200)); rr = k * (KO ? 720 : 90); lx = lp(400, 540, ez(k / .5)); ly = 1000 - Math.abs(Math.sin(k * 6)) * 60 * Math.exp(-k * 1.5); rs = KO ? 1 : lp(1, .85, cl(k)); }
    else { lx = 400 - k * (KO ? 1400 : 300); ly = 1000 - (KO ? Math.sin(Math.min(k, 1) * Math.PI) * 400 : 0) + (KO ? 0 : Math.min(k * 300, 200)); lr = -k * (KO ? 720 : 90); rx = lp(680, 540, ez(k / .5)); ry = 1000 - Math.abs(Math.sin(k * 6)) * 60 * Math.exp(-k * 1.5); ls = KO ? 1 : lp(1, .85, cl(k)); }
  }
  const after = lt > imp + .2;
  g += window.waving(FL(s.champ), 42, 880, 230, t, { pole: 380, droop: after && !winL }) + window.waving(FL(s.chal), 800, 880, 230, t, { pole: 380, phase: 1.2, droop: after && winL });
  const winner = winL ? [s.champ, lx, ly, ls, lr] : [s.chal, rx, ry, rs, rr], loser = winL ? [s.chal, rx, ry, rs, rr] : [s.champ, lx, ly, ls, lr];
  if (lt > imp + .5) g += `<circle cx="${f1(winner[1])}" cy="${f1(winner[2])}" r="${f1(280 + 20 * Math.sin(t * 6))}" fill="url(#glowG)"/>`;
  g += food(loser[0], loser[1], loser[2], loser[3], loser[4]) + food(winner[0], winner[1], winner[2], winner[3], winner[4]);
  if (lt > imp && lt < imp + .45) { const k = (lt - imp) / .45; g += starBurst(540, 1000, 120 + 120 * k, '#FFD93D'); for (let i = 0; i < 12; i++) { const an = i / 12 * 6.28; g += `<path d="M${f1(540 + Math.cos(an) * (150 + k * 200))},${f1(1000 + Math.sin(an) * (150 + k * 200))} L${f1(540 + Math.cos(an) * (260 + k * 280))},${f1(1000 + Math.sin(an) * (260 + k * 280))}" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="${f1(1 - k)}"/>`; } }
  if (lt > imp + .9) { const bp = back((lt - imp - .9) / .4); g += `<g transform="translate(${f1(winner[1])},${f1(winner[2] - 250)}) scale(${(bp * .55).toFixed(3)})">${belt(0, 0, 1, Math.cos(t * 3))}</g>`; }
  const sp = (lt - imp - .15) / .3;
  if (sp > 0) { const sc = sp < 1 ? lp(3, 1, ez(sp)) : 1 + .03 * Math.sin(t * 10); g += `<g transform="translate(540,520) rotate(-10) scale(${sc.toFixed(3)})" opacity="${f1(cl(sp * 2))}"><rect x="-${KO ? 230 : 300}" y="-115" width="${KO ? 460 : 600}" height="230" rx="36" fill="#E8324A" stroke="#fff" stroke-width="16"/>${TT(0, 68, 190, KO ? 'KO!' : 'TKO!', '#fff', 'stroke-width="20"')}</g>`; }
  const k2 = lt - imp; g += crewRow(t, k2 < 0 ? 'watch' : (s.kind === 'final' && k2 < 1.4) ? 'shock' : 'cheer', s.kind === 'final' ? k2 - 1.4 : k2);
  const [wn, wc, wf] = INFO[s.winner];
  if (lt > imp + .6) g += TT(540, 200, wn.length > 13 ? 56 : 72, `${wn} WINS!`, '#FFD93D') + (s.streak > 1 ? TT(540, 275, 44, `🔥 WIN STREAK: ${s.streak}`, '#FFFFFF') : TT(540, 275, 44, `${wf} NEW CHAMPION`, '#FFFFFF'));
  return g;
}
function intro(lt, d, t) {
  let g = arena(t);
  const ids = ['pho', 'sushi', 'ramen', 'butter', 'birria', 'kulcha', 'pizza', 'arroz', 'lepinja', 'rendang', 'kontosouvli', 'sate', 'cag', 'tajarin', 'vori'];
  const k = Math.floor(lt / .38) % ids.length, kp = (lt % .38) / .38;
  if (lt < 6) g += food(ids[k], lp(1300, -220, kp), 960, .9, (kp - .5) * 30);
  const ts = back((lt - .3) / .5);
  if (ts > 0) g += `<g transform="translate(540,420) scale(${ts.toFixed(3)})">${TT(0, -80, 92, 'WORLD FOOD', '#FFD93D', 'letter-spacing="3"')}${TT(0, 40, 120, 'CHAMPIONSHIP', '#FFFFFF')}</g>`;
  if (lt > 2.2) g += belt(540, 700, .75 * back((lt - 2.2) / .5), Math.cos(t * 2.5));
  g += crewRow(t, lt > 6.6 ? 'cheer' : 'watch', lt - 6.6);
  if (lt > 6.6) { const ss = back((lt - 6.6) / .4); g += `<g transform="translate(540,1080) scale(${ss.toFixed(3)})">${TT(0, 40, 150, 'FIGHT!', '#E8324A', 'stroke-width="20"')}</g>`; }
  return g;
}
const withIn = (k, inner) => `<g opacity="${f1(cl(k / .3))}">${inner}</g>`;
function champion(lt, d, t) {
  let g = arena(t);
  for (let i = 0; i < 150; i++) { const x = (rn(i, 11) * W + Math.sin(t * 2 + i) * 30), y = ((rn(i, 12) * 1700 + lt * (180 + rn(i, 16) * 200)) % 1700) - 100; g += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(14 + rn(i, 13) * 12)}" height="${f1(8 + rn(i, 14) * 8)}" fill="${['#FFD93D', '#E8324A', '#3C9BFF', '#7DD87D', '#F25BA0'][i % 5]}" transform="rotate(${f1(rn(i, 15) * 180 + t * 200)},${f1(x)},${f1(y)})"/>`; }
  g += `<circle cx="540" cy="1000" r="${f1(420 + 20 * Math.sin(t * 4))}" fill="url(#glowG)"/>`;
  g += window.waving('PY', 40, 760, 210, t, { pole: 420 }) + window.waving('PY', 830, 760, 210, t, { pole: 420, phase: 1 });
  g += food('vori', 540, 880 - Math.abs(Math.sin(t * 3)) * 40, 1.4 * back(lt / .6));
  if (lt > .8) g += belt(540, 1170, .85 * back((lt - .8) / .5), Math.cos(t * 2));
  if (lt > .3) g += withIn(lt - .3, TT(540, 230, 74, 'UNDISPUTED', '#FFD93D') + TT(540, 330, 74, 'WORLD FOOD CHAMPION', '#FFFFFF'));
  if (lt > 1.2) g += `<g transform="translate(540,560) scale(${back((lt - 1.2) / .5).toFixed(3)})">${TT(0, 0, 150, 'VORI-VORI', '#FFFFFF')}${TT(0, 90, 64, 'from PARAGUAY 🇵🇾', '#BDE6FF')}</g>`;
  if (lt > 5.5) { g += withIn(lt - 5.5, `<rect x="90" y="1300" width="900" height="100" rx="30" fill="#FFF7E6" stroke="${O}" stroke-width="6"/>` + TT(540, 1368, 52, 'Disagree? Fight in the comments 👇', '#C23B3B', 'stroke-width="0"')); }
  g += crewRow(t, 'dance');
  g += TT(540, 150, 28, 'Judged by TasteAtlas Awards 2025/26 ratings', '#BBBBBB', 'stroke-width="0"');
  return g;
}

/* ---------------------------------------------------------------- frame */
function capOver(t, base = 1700) {
  const ch = FD.SEGS[FD.SEGS.length - 1]; if (t > ch.t0 + 5.5) return '';
  const c = FD.CAPS.find(c => t >= c.t0 - .05 && t < c.t1 + .1); if (!c) return '';
  const words = c.txt.split(' '), lines = []; let cur = '';
  words.forEach(w => { if ((cur + ' ' + w).trim().length > 30) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }); if (cur.trim()) lines.push(cur.trim());
  const show = lines.slice(-3), h = 26 + show.length * 54;
  return `<rect x="60" y="${base - h}" width="960" height="${h}" rx="24" fill="#000" opacity=".62"/>` + show.map((l, i) => TT(540, base - h + 62 + i * 54, 46, l.replace(/&/g, '&amp;'), '#FFFFFF', 'stroke-width="0"')).join('');
}
window.frame = function (t) {
  const s = FD.SEGS.find(s => t >= s.t0 && t < s.t1) || FD.SEGS[FD.SEGS.length - 1];
  const lt = t - s.t0;
  let g = '', shake = 0;
  if (s.kind === 'intro') g = intro(lt, s.t1 - s.t0, t);
  else if (s.kind === 'champ') g = champion(lt, s.t1 - s.t0, t);
  else if (t < s.vs) g = vsPhase(s, lt, s.vs - s.t0, t);
  else if (t < s.res_t) g = meterPhase(s, t - s.vs, s.res_t - s.vs, t);
  else { const k = t - s.res_t; g = resultPhase(s, k, s.t1 - s.res_t, t); if (k > .32 && k < .8) shake = (1 - (k - .32) / .48) * 22; }
  if (shake) g = `<g transform="translate(${f1(Math.sin(t * 90) * shake)},${f1(Math.cos(t * 77) * shake)})">${g}</g>`;
  const near = FD.SEGS.some(x => x.t0 > 0 && Math.abs(t - x.t0) < .12);
  if (near) g += `<rect width="${W}" height="${H}" fill="#FFFFFF" opacity="${f1(1 - Math.min(...FD.SEGS.map(x => Math.abs(t - x.t0))) / .12) * .8}"/>`;
  const crewOn = s.kind === 'intro' || s.kind === 'champ' || (s.res_t !== undefined && t >= s.res_t);
  g += capOver(t, crewOn ? 1440 : 1700);
  if (t < .3) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f1(1 - t / .3)}"/>`;
  if (t > FD.DUR - .6) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f1((t - FD.DUR + .6) / .6)}"/>`;
  document.getElementById('root').innerHTML = g;
};
