/* Earth's Landscapes Hall of Fame: scene code. build.py prepends `const DATA = {...}` (timeline, lip envelopes, captions). */
const R = window.ToonRig, M = R.MOVES;
const W = 1080, H = 1920, FLOOR = 1505, FPS = 30;
window.DURATION = DATA.DUR;
const f = n => Math.round(n * 10) / 10;
const { ease, lerp, clamp } = R;
const rnd = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const pulse = (t, t0, d = 0.35) => { const u = (t - t0) / d; return u < 0 ? 0 : u > 1 ? 1 : 1 + 0.18 * Math.sin(Math.PI * u) * (1 - u) + (ease(u) - 1) * 0; };
const popIn = (t, t0, d = 0.4) => { const u = clamp((t - t0) / d); if (u <= 0) return 0; const b = 1 - Math.pow(1 - u, 3); return b + 0.25 * Math.sin(Math.PI * u) * (1 - u); };
const FONT = `font-family="DejaVu Sans, Arial" font-weight="800"`;
const txt = (x, y, s, size, fill = '#fff', stroke = '#2B2118', sw = 10, anchor = 'middle', extra = '') =>
  `<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor}" ${FONT} font-size="${size}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke" ${extra}>${s}</text>`;

/* ---------------------------------------------------------------- timeline helpers */
const sceneAt = t => DATA.scenes.find(s => t >= s.start && t < s.end) || DATA.scenes[DATA.scenes.length - 1];
const lineOf = id => DATA.lines.find(l => l.id === id);
const capT = (lineId, text) => { const c = lineOf(lineId).caps.find(c => c[1] === text); return c ? c[0] : 1e9; };
function speaking(who, t) {
  for (const L of DATA.lines) if (L.who === who && t >= L.t0 && t < L.t1) { const i = Math.floor((t - L.t0) * FPS); return L.env[Math.min(i, L.env.length - 1)] || 0; }
  return -1;
}
function face(who, t, base) {
  const a = speaking(who, t);
  if (a < 0) return base;
  if (a > 0.45) return 'talkA'; if (a > 0.18) return 'talkO'; return base === 'happy' ? 'neutral' : base;
}
const blinkAt = (t, k) => ((t + k * 0.9) % 3.4) < 0.12;
function actor(who, t, o) {   // o: {x, outfit, expr, scale, facing, move}
  const talking = speaking(who, t) >= 0;
  const pose = o.move ? o.move(t) : talking ? M.talkFront(t) : M.idleFront(t + o.x * 0.01);
  return R.draw(who, { x: o.x, y: o.y || FLOOR, scale: o.scale || 1, facing: o.facing || 1, pose, expr: face(who, t, o.expr || 'happy'), outfit: o.outfit, blink: blinkAt(t, o.x * 0.003), t });
}

/* ---------------------------------------------------------------- shared art */
const cloud = (x, y, s, fill = '#fff', op = 0.95) => `<g transform="translate(${f(x)},${f(y)}) scale(${s})" opacity="${op}"><path d="M-90,20 Q-100,-20 -60,-24 Q-50,-64 -6,-58 Q24,-84 60,-50 Q100,-50 98,-12 Q120,20 86,26 Z" fill="${fill}" stroke="#2B2118" stroke-width="5" stroke-linejoin="round"/></g>`;
const ground = (fill, edge, y = FLOOR) => `<rect x="-400" y="${y}" width="1900" height="${H - y + 400}" fill="${fill}"/><path d="M-400,${y} L1500,${y}" stroke="${edge}" stroke-width="6"/>`;
function sky(c1, c2, id) { return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`; }
window.EXTRA_DEFS = sky('#8FD3F4', '#E6F6FF', 'g-day') + sky('#BFE6F5', '#F4FBFF', 'g-ice') + sky('#FFB566', '#FFE3A3', 'g-desert') + sky('#7CC7E8', '#CDEFFC', 'g-sea') +
  sky('#9CC6E8', '#E8F1F8', 'g-mtn') + sky('#0B1435', '#1D2B5C', 'g-space') + sky('#4E2C6E', '#2A1740', 'g-hall') + sky('#9AD6C0', '#E2F5EC', 'g-forest') +
  `<radialGradient id="g-sun"><stop offset="0" stop-color="#FFF6C8"/><stop offset=".55" stop-color="#FFD43B"/><stop offset="1" stop-color="#FF9F1C"/></radialGradient>
   <radialGradient id="g-glow"><stop offset="0" stop-color="#FFE38A" stop-opacity=".9"/><stop offset="1" stop-color="#FFE38A" stop-opacity="0"/></radialGradient>
   <linearGradient id="g-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#E0A323"/></linearGradient>
   <clipPath id="c-earth"><circle cx="0" cy="0" r="250"/></clipPath>`;

function pine(x, y, s, snow = false) {
  return `<g transform="translate(${f(x)},${f(y)}) scale(${s})"><rect x="-8" y="-30" width="16" height="34" fill="#6E4528" stroke="#2B2118" stroke-width="4"/>
  <path d="M0,-230 L-56,-120 L-30,-120 L-78,-30 L78,-30 L30,-120 L56,-120 Z" fill="#2F6B4F" stroke="#2B2118" stroke-width="5" stroke-linejoin="round"/>
  ${snow ? `<path d="M0,-230 L-30,-170 Q0,-160 30,-170 Z M-40,-118 Q0,-104 40,-118 L30,-120 Z" fill="#fff"/>` : ''}</g>`;
}
function jungleTree(x, y, s, k) {
  return `<g transform="translate(${f(x)},${f(y)}) scale(${s})"><path d="M-14,0 Q-8,-160 -4,-300 L8,-300 Q12,-160 16,0 Z" fill="#7A5230" stroke="#2B2118" stroke-width="5"/>
  <ellipse cx="0" cy="-330" rx="140" ry="90" fill="${['#2E8B57', '#3FA36A', '#278049'][k % 3]}" stroke="#2B2118" stroke-width="5"/>
  <ellipse cx="-70" cy="-300" rx="70" ry="50" fill="#3FA36A" stroke="#2B2118" stroke-width="5"/><ellipse cx="80" cy="-296" rx="76" ry="52" fill="#2E8B57" stroke="#2B2118" stroke-width="5"/></g>`;
}
function dune(y, c1, c2, phase) { return `<path d="M-400,${y} Q${-100 + phase},${y - 120} ${200 + phase},${y - 40} T${800 + phase},${y - 30} T1500,${y - 60} L1500,${H} L-400,${H} Z" fill="${c1}" stroke="${c2}" stroke-width="5"/>`; }
function arrow(x, y, ang, len, col = '#fff', w = 16) {
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)})"><path d="M0,0 L${len - 30},0" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${len},0 L${len - 40},-26 L${len - 40},26 Z" fill="${col}" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></g>`;
}

/* ---------------------------------------------------------------- flags (simplified) */
function flag(code, w = 180) {
  const h = w * 2 / 3, o = `stroke="#2B2118" stroke-width="5"`;
  let g = '';
  if (code === 'GL') g = `<rect width="${w}" height="${h / 2}" fill="#fff"/><rect y="${h / 2}" width="${w}" height="${h / 2}" fill="#C8102E"/>
    <path d="M${w * 0.15},${h / 2} A${h * 0.33},${h * 0.33} 0 0 1 ${w * 0.15 + h * 0.66},${h / 2} Z" fill="#C8102E"/><path d="M${w * 0.15},${h / 2} A${h * 0.33},${h * 0.33} 0 0 0 ${w * 0.15 + h * 0.66},${h / 2} Z" fill="#fff"/>`;
  else if (code === 'RU') g = `<rect width="${w}" height="${h / 3}" fill="#fff"/><rect y="${h / 3}" width="${w}" height="${h / 3}" fill="#1C3FAA"/><rect y="${2 * h / 3}" width="${w}" height="${h / 3}" fill="#D52B1E"/>`;
  else if (code === 'DZ') g = `<rect width="${w / 2}" height="${h}" fill="#006233"/><rect x="${w / 2}" width="${w / 2}" height="${h}" fill="#fff"/>
    <mask id="m-dz${w}"><rect width="${w}" height="${h}" fill="#fff"/><circle cx="${w / 2 + h * 0.07}" cy="${h / 2}" r="${h * 0.2}" fill="#000"/></mask>
    <circle cx="${w / 2}" cy="${h / 2}" r="${h * 0.25}" fill="#D21034" mask="url(#m-dz${w})"/>
    <path d="${star(w / 2 + h * 0.13, h / 2, h * 0.1, -90)}" fill="#D21034"/>`;
  else if (code === 'FR') g = `<rect width="${w / 3}" height="${h}" fill="#002395"/><rect x="${w / 3}" width="${w / 3}" height="${h}" fill="#fff"/><rect x="${2 * w / 3}" width="${w / 3}" height="${h}" fill="#ED2939"/>`;
  else if (code === 'CN') { g = `<rect width="${w}" height="${h}" fill="#DE2910"/><path d="${star(w * 0.17, h * 0.27, h * 0.15, -90)}" fill="#FFDE00"/>`;
    for (const [sx, sy] of [[0.33, 0.1], [0.4, 0.2], [0.4, 0.35], [0.33, 0.45]]) g += `<path d="${star(w * sx, h * sy, h * 0.05, -70)}" fill="#FFDE00"/>`; }
  else if (code === 'BR') g = `<rect width="${w}" height="${h}" fill="#009C3B"/><path d="M${w * 0.08},${h / 2} L${w / 2},${h * 0.1} L${w * 0.92},${h / 2} L${w / 2},${h * 0.9} Z" fill="#FFDF00"/><circle cx="${w / 2}" cy="${h / 2}" r="${h * 0.24}" fill="#002776"/>`;
  if (code === 'NP') { // two stacked pennants
    const s = w / 180;
    return `<g transform="scale(${s})"><path d="M0,0 L120,64 L36,64 L124,132 L0,132 Z" fill="#DC143C" stroke="#003893" stroke-width="9" stroke-linejoin="round"/>
      <path d="M18,40 Q34,56 50,40 Q34,48 18,40 Z" fill="#fff"/><circle cx="34" cy="38" r="7" fill="#fff"/><path d="${star(32, 100, 14, -90, 12)}" fill="#fff"/></g>`;
  }
  return `<g><rect width="${w}" height="${h}" fill="#fff"/>${g}<rect width="${w}" height="${h}" fill="none" ${o} rx="4"/></g>`;
}
function star(cx, cy, r, rot = -90, n = 5) {
  let d = ''; const k = n === 5 ? 0.42 : 0.6;
  for (let i = 0; i < n * 2; i++) { const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r * k : r; d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * rr) + ',' + f(cy + Math.sin(a) * rr); }
  return d + 'Z';
}
function trophy(x, y, s) {
  return `<g transform="translate(${f(x)},${f(y)}) scale(${s})"><path d="M-40,-60 L40,-60 L34,-10 Q0,22 -34,-10 Z" fill="url(#g-gold)" stroke="#2B2118" stroke-width="5" stroke-linejoin="round"/>
  <path d="M-40,-50 Q-70,-50 -64,-28 Q-58,-10 -34,-14 M40,-50 Q70,-50 64,-28 Q58,-10 34,-14" fill="none" stroke="#2B2118" stroke-width="7"/>
  <rect x="-8" y="4" width="16" height="22" fill="url(#g-gold)" stroke="#2B2118" stroke-width="4"/><rect x="-30" y="24" width="60" height="16" rx="4" fill="#6E4528" stroke="#2B2118" stroke-width="4"/>
  <path d="${star(0, -36, 13)}" fill="#fff" opacity=".85"/></g>`;
}

/* ---------------------------------------------------------------- UI: captions and champion cards */
function captions(t) {
  let g = '';
  for (const L of DATA.lines) {
    if (t < L.t0 - 0.05 || t > L.t1 + 0.35) continue;
    let cur = null, nxt = 1e9;
    for (let i = 0; i < L.caps.length; i++) if (L.caps[i][0] <= t) { cur = L.caps[i]; nxt = i + 1 < L.caps.length ? L.caps[i + 1][0] : L.t1 + 0.35; }
    if (!cur || t > nxt) continue;
    const s = popIn(t, cur[0], 0.28), len = cur[1].length, size = len > 14 ? 74 : len > 9 ? 92 : 112;
    const fade = clamp((nxt - t) / 0.12);
    g += `<g transform="translate(540,205) scale(${f(s * 100) / 100})" opacity="${f(fade * 100) / 100}">${txt(0, 0, cur[1], size, '#FFE45C', '#2B2118', 16)}</g>`;
  }
  return g;
}
function champCard(t, t0, cat, country, sub, code, y = 470) {
  if (t < t0) return '';
  const s = popIn(t, t0, 0.5), sw = Math.sin((t - t0) * 2.2) * 1.5;
  return `<g transform="translate(540,${y}) rotate(${f(sw)}) scale(${f(s * 100) / 100})">
    <rect x="-400" y="-150" width="800" height="300" rx="34" fill="#FFF8E6" stroke="#2B2118" stroke-width="8"/>
    <rect x="-400" y="-150" width="800" height="70" rx="34" fill="#F2B632" stroke="#2B2118" stroke-width="8"/>
    ${txt(0, -98, cat, 46, '#fff', '#2B2118', 9)}
    ${trophy(-300, 50, 1.35)}
    <g transform="translate(236,-58)">${flag(code, 140)}</g>
    ${txt(-200, 44, country, Math.min(78, Math.round(400 / (country.length * 0.8))), '#2B2118', '#FFF8E6', 2, 'start')}
    ${sub ? txt(-200, 104, sub, 34, '#6b5a40', '#FFF8E6', 2, 'start') : ''}
  </g>`;
}

/* ---------------------------------------------------------------- scenes */
// each returns {bg (camera layer), fg (screen layer)}; lt = time in scene
function camWrap(g, c) { return `<g transform="translate(540,960) scale(${f(c.z * 1000) / 1000}) translate(${f(-540 - c.x)},${f(-960 - c.y)})">${g}</g>`; }

const BIOMES = {
  desert: () => `<rect width="${W}" height="${H}" fill="url(#g-desert)"/><circle cx="820" cy="380" r="120" fill="url(#g-sun)"/>${dune(1250, '#F2C27B', '#D9A45A', 0)}${dune(1420, '#E8B266', '#C98F45', -150)}`,
  ice: () => `<rect width="${W}" height="${H}" fill="url(#g-ice)"/><path d="M-50,1300 L180,1050 L330,1180 L520,980 L760,1200 L930,1060 L1130,1300 Z" fill="#fff" stroke="#9CC7DB" stroke-width="6"/><rect y="1300" width="${W}" height="700" fill="#EAF7FD"/>`,
  forest: () => `<rect width="${W}" height="${H}" fill="url(#g-forest)"/>${[0, 1, 2, 3, 4].map(i => jungleTree(-40 + i * 280, 1420, 1.05, i)).join('')}<rect y="1400" width="${W}" height="600" fill="#5FA05A"/>`,
  sea: () => `<rect width="${W}" height="${H}" fill="url(#g-sea)"/><rect y="1150" width="${W}" height="800" fill="#2D8CC6"/>${[0, 1, 2, 3].map(i => `<path d="M${-60 + i * 300},${1190 + i * 90} q75,-40 150,0 t150,0" stroke="#BDE7FA" stroke-width="10" fill="none"/>`).join('')}`,
  mountain: () => `<rect width="${W}" height="${H}" fill="url(#g-mtn)"/><path d="M-80,1450 L260,820 L420,1060 L640,640 L1160,1450 Z" fill="#7E8FA6" stroke="#2B2118" stroke-width="6" stroke-linejoin="round"/><path d="M640,640 L560,790 L610,770 L660,820 L700,760 L730,800 Z" fill="#fff"/><rect y="1440" width="${W}" height="600" fill="#8DBF6A"/>`,
};

function S_hook(t, lt, s) {
  const order = [['desert', 'DESERTS'], ['ice', 'ICE'], ['forest', 'FORESTS'], ['sea', 'SEAS'], ['mountain', 'MOUNTAINS']];
  let k = -1; order.forEach(([b, c], i) => { if (t >= capT('01_jake_hook', c) - 0.1) k = i; });
  let bg;
  if (k < 0) bg = `<rect width="${W}" height="${H}" fill="url(#g-day)"/>${cloud(250, 420, 1.3)}${cloud(820, 300, 1)}${ground('#8DBF6A', '#5E9A47')}`;
  else if (t > capT('01_jake_hook', 'WHY?') - 0.1) { // all five as stripes
    bg = order.map(([b], i) => `<svg x="${i * 216}" y="0" width="216" height="${H}" viewBox="${i * 216} 0 216 ${H}">${BIOMES[b]()}</svg>`).join('') +
      order.map((_, i) => i ? `<path d="M${i * 216},0 L${i * 216},${H}" stroke="#2B2118" stroke-width="8"/>` : '').join('');
  } else bg = BIOMES[order[k][0]]();
  const z = lerp(1.0, 1.1, ease(lt / s.dur));
  let fg = actor('jake', t, { x: 540, outfit: 'jake_explorer', scale: 1.08, expr: 'happy', move: lt < 1.4 ? (tt => M.jumpFront(lt, 1.2)) : null });
  const tq = capT('01_jake_hook', 'WHO HAS THE MOST?');
  if (t > tq) fg += `<g transform="translate(540,520) scale(${f(popIn(t, tq, 0.5) * 100) / 100})">${trophy(0, 0, 2.6)}</g>`;
  return { bg: camWrap(bg, { z, x: 0, y: -40 * ease(lt / s.dur) }), fg };
}

function S_sun(t, lt, s) {
  let g = `<rect x="-300" y="-300" width="1700" height="2500" fill="url(#g-space)"/>`;
  for (let i = 0; i < 70; i++) g += `<circle cx="${f(rnd(i) * 1300 - 100)}" cy="${f(rnd(i, 1) * 2100 - 100)}" r="${f(1.5 + rnd(i, 2) * 3)}" fill="#fff" opacity="${f(0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)))}"/>`;
  // sun on the left
  g += `<circle cx="-40" cy="650" r="300" fill="url(#g-glow)"/><circle cx="-40" cy="650" r="170" fill="url(#g-sun)" stroke="#2B2118" stroke-width="6"/>`;
  // earth
  const EX = 640, EY = 650, rot = lt * 18;
  const tStraight = capT('02_jake_sun', 'STRAIGHT ON'), tSlant = capT('02_jake_sun', 'AT A SLANT'), tHot = capT('02_jake_sun', 'HOT'), tCold = capT('02_jake_sun', 'FREEZING');
  let e = `<circle r="250" fill="#2D8CC6"/>`;
  for (let i = 0; i < 5; i++) { const cx = ((i * 190 + rot * 4) % 760) - 380; e += `<path d="M${f(cx)},${-80 + i * 30} q60,-70 130,-20 q50,60 -10,110 q-80,30 -120,-30 Z" fill="#5FB35A" stroke="#2B2118" stroke-width="4"/>`; }
  const hot = clamp((t - tHot) / 0.5), cold = clamp((t - tCold) / 0.5);
  e += `<rect x="-260" y="-55" width="520" height="110" fill="#FF6B3D" opacity="${f(0.55 * hot * 100) / 100}"/>`;
  e += `<rect x="-260" y="-260" width="520" height="${f(lerp(40, 95, cold))}" fill="#fff"/><rect x="-260" y="${f(260 - lerp(40, 95, cold))}" width="520" height="95" fill="#fff"/>`;
  g += `<g transform="translate(${EX},${EY})"><g clip-path="url(#c-earth)">${e}</g><circle r="250" fill="none" stroke="#2B2118" stroke-width="7"/>
    <path d="M-250,0 L250,0" stroke="#FFD43B" stroke-width="5" stroke-dasharray="18 12" opacity=".9"/></g>`;
  // rays
  if (t > tStraight - 0.3) { const a = clamp((t - tStraight + 0.3) / 0.6); g += `<g opacity="${f(a * 100) / 100}">${[-30, 0, 30].map(dy => arrow(150, EY + dy, 0, lerp(0, EX - 250 - 160, a), '#FFD43B', 18)).join('')}</g>`; }
  if (t > tSlant - 0.3) { const a = clamp((t - tSlant + 0.3) / 0.6);
    g += `<g opacity="${f(a * 100) / 100}">${arrow(140, EY - 200, -8, lerp(0, 380, a), '#FFE9A0', 12)}${arrow(140, EY + 200, 8, lerp(0, 380, a), '#FFE9A0', 12)}</g>`; }
  if (t > tHot) g += txt(EX, EY + 16, 'HOT', 64, '#FF6B3D', '#2B2118', 10, 'middle', `opacity="${f(hot * 100) / 100}"`);
  if (t > tCold) g += txt(EX, EY - 300, '❄ FREEZING', 50, '#E8F6FF', '#2B2118', 9) + txt(EX, EY + 340, 'FREEZING ❄', 50, '#E8F6FF', '#2B2118', 9);
  // asteroid platform for Jake
  g += `<path d="M560,${FLOOR - 6} Q760,${FLOOR - 40} 990,${FLOOR - 6} Q1010,${FLOOR + 90} 780,${FLOOR + 120} Q570,${FLOOR + 90} 560,${FLOOR - 6} Z" fill="#9A8F86" stroke="#2B2118" stroke-width="6"/>
        <circle cx="690" cy="${FLOOR + 40}" r="16" fill="#7E746C"/><circle cx="860" cy="${FLOOR + 60}" r="22" fill="#7E746C"/>`;
  const c = { z: lerp(1.08, 1.0, ease(lt / s.dur)), x: lerp(-40, 30, ease(lt / s.dur)), y: 0 };
  const fg = actor('jake', t, { x: 780, outfit: 'jake_explorer', scale: 0.95, expr: 'curious' });
  return { bg: camWrap(g, c), fg };
}

function S_ice(t, lt, s) {
  let g = `<rect x="-300" y="-300" width="1700" height="2500" fill="url(#g-ice)"/>`;
  g += `<path d="M-200,1100 L120,780 L300,930 L520,700 L800,960 L1000,820 L1300,1100 Z" fill="#fff" stroke="#9CC7DB" stroke-width="6" stroke-linejoin="round"/>`;
  // ice layers growing (cross-section)
  const tPile = capT('03_emma_ice', 'SNOW PILES UP'), tThick = capT('03_emma_ice', 'THICK ICE');
  const layers = Math.floor(clamp((t - tPile) / (tThick - tPile + 1.2)) * 7);
  let stack = '';
  const nL = 2 + layers;
  for (let i = 0; i < nL; i++) { const h = 46; const y = FLOOR - (i + 1) * h; stack += `<rect x="-200" y="${y}" width="1500" height="${h}" fill="${i % 2 ? '#D6EEF8' : '#C3E4F2'}" stroke="#9CC7DB" stroke-width="3"/>`; }
  g += `<rect x="-200" y="${FLOOR - nL * 46}" width="1500" height="${H}" fill="#BFE1F0"/>` + stack;
  // snowfall
  for (let i = 0; i < 60; i++) { const x = (rnd(i) * 1300 + Math.sin(t * 1.3 + i) * 30) - 100, y = ((rnd(i, 1) * 1900 + t * (90 + rnd(i, 2) * 80)) % 1700) - 100; g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(4 + rnd(i, 3) * 5)}" fill="#fff" stroke="#9CC7DB" stroke-width="1.5"/>`; }
  // depth gauge for 3 km
  const t3 = capT('03_emma_ice', '3 KM+ THICK');
  let fg = '';
  const lift = (nL - 2) * 46;
  const c = { z: lerp(1.15, 0.98, ease(lt / s.dur)), x: 0, y: lerp(40, 0, ease(lt / s.dur)) };
  fg += actor('emma', t, { x: 330, y: FLOOR - lift, outfit: 'emma_winter', expr: 'happy' });
  fg += champCard(t, capT('03_emma_ice', 'GREENLAND'), 'ICE CHAMPION', 'GREENLAND', '(Kingdom of Denmark)', 'GL');
  if (t > t3) { const a = clamp((t - t3) / 0.6); fg += `<g transform="translate(860,${f(FLOOR - lift - 10)})"><path d="M0,0 L0,${f(-430 * a)}" stroke="#2B2118" stroke-width="10"/><path d="M-30,0 L30,0 M-30,${f(-430 * a)} L30,${f(-430 * a)}" stroke="#2B2118" stroke-width="10"/>${txt(0, -460 * a - 20, '3 km+', 64, '#fff', '#2B2118', 10)}</g>`; }
  return { bg: camWrap(g, c), fg };
}

function S_forest(t, lt, s) {
  const tRu = capT('04_kwame_forest', 'RUSSIA') - 0.25, tBr = capT('04_kwame_forest', '#2 BRAZIL');
  const taiga = clamp((t - tRu) / 0.5);
  const pan = lerp(-60, 60, ease(lt / s.dur));
  let g = `<rect x="-300" y="-300" width="1700" height="2500" fill="url(#g-forest)"/>`;
  // rain clouds & rising air (equator part)
  if (taiga < 1) {
    let r = `${cloud(250, 330, 1.5, '#DDE6EE')}${cloud(700, 280, 1.7, '#D2DDE7')}${cloud(1000, 380, 1.2, '#DDE6EE')}`;
    const tRain = capT('04_kwame_forest', 'RAIN!') - 0.6;
    if (t > tRain) for (let i = 0; i < 80; i++) { const x = rnd(i) * 1200 - 60, y = 380 + ((rnd(i, 1) * 900 + t * 900) % 900); r += `<path d="M${f(x)},${f(y)} l-8,34" stroke="#6FB7E8" stroke-width="5" stroke-linecap="round"/>`; }
    else for (let i = 0; i < 4; i++) { const y = 1100 - ((lt * 220 + i * 160) % 640); r += arrow(160 + i * 240, y, -90, 150, '#FFFFFF', 14); }
    for (let i = 0; i < 6; i++) r += jungleTree(-80 + i * 240, 1440, 1.0 + 0.15 * rnd(i, 4), i);
    r += `<rect x="-300" y="1420" width="1700" height="900" fill="#5FA05A"/>`;
    g += `<g opacity="${f((1 - taiga) * 100) / 100}">${r}</g>`;
  }
  if (taiga > 0) {
    let r = `<rect x="-300" y="-300" width="1700" height="2500" fill="#CFE3EE"/>`;
    for (let i = 0; i < 9; i++) r += pine(-120 + i * 170, 1150 + (i % 2) * 40, 1.1, true);
    for (let i = 0; i < 7; i++) r += pine(-60 + i * 200, 1450, 1.6, true);
    r += `<rect x="-300" y="1440" width="1700" height="900" fill="#F4FAFD"/>`;
    for (let i = 0; i < 40; i++) { const x = rnd(i) * 1200 - 60, y = ((rnd(i, 1) * 1500 + t * 70) % 1500); r += `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#fff"/>`; }
    g += `<g opacity="${f(taiga * 100) / 100}">${r}</g>`;
  }
  let fg = actor('kwame', t, { x: 780, outfit: 'kwame_casual', expr: 'happy' });
  fg += champCard(t, capT('04_kwame_forest', 'RUSSIA'), 'FOREST CHAMPION', 'RUSSIA', 'about 1/5 of all forests', 'RU');
  if (t > tBr) fg += `<g transform="translate(250,830) scale(${f(popIn(t, tBr, 0.4) * 100) / 100})"><rect x="-200" y="-70" width="400" height="140" rx="24" fill="#FFF8E6" stroke="#2B2118" stroke-width="6"/>
     <g transform="translate(-180,-40)">${flag('BR', 110)}</g>${txt(30, -8, '#2 BRAZIL', 44, '#2B2118', '#FFF8E6', 2, 'start')}${txt(30, 40, 'the Amazon', 32, '#6b5a40', '#FFF8E6', 2, 'start')}</g>`;
  return { bg: camWrap(g, { z: 1.04, x: pan, y: 0 }), fg };
}

function S_desert(t, lt, s) {
  const tFun = capT('05_kwame_desert', 'FUN FACT');
  let g = `<rect x="-300" y="-300" width="1700" height="2500" fill="url(#g-desert)"/><circle cx="880" cy="320" r="150" fill="url(#g-glow)"/><circle cx="880" cy="320" r="90" fill="url(#g-sun)" stroke="#2B2118" stroke-width="5"/>`;
  const tDry = capT('05_kwame_desert', 'DRY!');
  if (t < tDry + 2.5) for (let i = 0; i < 4; i++) { const y = 380 + ((lt * 200 + i * 170) % 640); g += arrow(150 + i * 250, y, 90, 150, '#FFFFFF', 14); }
  g += dune(1240, '#F2C27B', '#D9A45A', Math.sin(lt * 0.3) * 30) + dune(1420, '#E8B266', '#C98F45', -150);
  // shimmering heat
  for (let i = 0; i < 5; i++) g += `<path d="M${120 + i * 210},${1180 + Math.sin(t * 3 + i) * 6} q30,-14 60,0 t60,0" stroke="#FFF1C9" stroke-width="5" fill="none" opacity=".7"/>`;
  const c = { z: lerp(0.98, 1.14, ease(lt / s.dur)), x: 0, y: lerp(0, 60, ease(lt / s.dur)) };
  let fg = actor('kwame', t, { x: 300, outfit: 'kwame_explorer', expr: 'happy' });
  if (t < tFun) fg += champCard(t, capT('05_kwame_desert', 'ALGERIA'), 'DESERT CHAMPION', 'ALGERIA', 'Sahara: about 4/5 of it', 'DZ');
  else { // Antarctica inset
    const a = popIn(t, tFun, 0.5);
    fg += `<g transform="translate(560,520) scale(${f(a * 100) / 100})"><rect x="-380" y="-200" width="760" height="400" rx="34" fill="#EAF7FD" stroke="#2B2118" stroke-width="8"/>
      <path d="M-300,120 L-120,-40 L-20,40 L120,-90 L300,120 Z" fill="#fff" stroke="#9CC7DB" stroke-width="6"/>
      ${txt(0, -120, 'FUN FACT', 50, '#F2B632', '#2B2118', 9)}${txt(0, -50, 'ANTARCTICA', 72, '#2B2118', '#EAF7FD', 2)}${txt(0, 170, 'biggest desert of all!', 40, '#2B2118', '#EAF7FD', 2)}
      <g transform="translate(250,40)"><ellipse cx="0" cy="40" rx="34" ry="12" fill="#000" opacity=".15"/><ellipse cx="0" cy="0" rx="30" ry="42" fill="#222"/><ellipse cx="0" cy="8" rx="20" ry="32" fill="#fff"/><circle cx="-8" cy="-22" r="4" fill="#fff"/><circle cx="8" cy="-22" r="4" fill="#fff"/><path d="M-6,-12 L6,-12 L0,-4 Z" fill="#F2B632"/></g></g>`;
  }
  return { bg: camWrap(g, c), fg };
}

function S_sea(t, lt, s) {
  const tVol = capT('06_budi_sea', 'VOLCANOES') - 0.3, tRock = capT('06_budi_sea', 'SPACE ROCKS'), t71 = capT('06_budi_sea', 'OCEANS: 71%');
  const fill = clamp((t - tRock - 0.6) / 3.2);
  const water = lerp(1540, 1150, ease(fill));
  let g = `<rect x="-300" y="-300" width="1700" height="2500" fill="url(#g-sea)"/>`;
  // volcano
  g += `<path d="M640,1500 L860,980 L940,980 L1180,1500 Z" fill="#8A5A3C" stroke="#2B2118" stroke-width="6" stroke-linejoin="round"/><path d="M860,980 L940,980 L925,1010 L875,1010 Z" fill="#E2552B"/>`;
  if (t > tVol) for (let i = 0; i < 7; i++) { const u = ((lt * 0.5 + i / 7) % 1); g += cloud(900 + Math.sin(i * 3) * 60 * u, 940 - u * 520, 0.4 + u * 0.7, '#F2F2F2', 0.9 * (1 - u)); }
  if (t > tRock && t < tRock + 3.5) for (let i = 0; i < 4; i++) { const u = clamp((t - tRock - i * 0.45) / 1.1); if (u <= 0 || u >= 1) continue; const x = 100 + i * 150 + u * 300, y = -50 + u * 1100;
    g += `<path d="M${f(x)},${f(y)} L${f(x - 140)},${f(y - 200)}" stroke="#BDE7FA" stroke-width="16" stroke-linecap="round" opacity=".7"/><circle cx="${f(x)}" cy="${f(y)}" r="26" fill="#DDF3FF" stroke="#2B2118" stroke-width="5"/>`; }
  // low land and sea
  g += `<path d="M-300,1500 L-300,1360 Q150,1420 640,1500 Z" fill="#B78B5A" stroke="#2B2118" stroke-width="5"/>`;
  g += `<rect x="-300" y="${f(water)}" width="1700" height="1200" fill="#2D8CC6" opacity=".92"/><path d="M-300,${f(water)} ${Array.from({ length: 12 }, (_, i) => `q60,${f(-18 + 6 * Math.sin(t * 3 + i))} 120,0 t120,0`).join(' ')}" stroke="#BDE7FA" stroke-width="10" fill="none"/>`;
  // boat for Budi once water is up: Budi stands on a dock instead (keeps feet on a floor)
  g += `<rect x="-40" y="${FLOOR}" width="560" height="40" fill="#A0703F" stroke="#2B2118" stroke-width="5"/>${[20, 180, 340, 480].map(x => `<rect x="${x}" y="${FLOOR + 40}" width="22" height="200" fill="#7A5230" stroke="#2B2118" stroke-width="4"/>`).join('')}`;
  const c = { z: 1.02, x: 0, y: lerp(-60, 40, ease(lt / s.dur)) };
  let fg = actor('budi', t, { x: 270, outfit: 'budi_casual', expr: 'happy' });
  if (t > t71 && t < capT('06_budi_sea', 'SEA CHAMPION')) { const a = popIn(t, t71, 0.5), sweep = clamp((t - t71) / 1.2) * 0.71 * 360;
    const ang = (sweep - 90) * Math.PI / 180, big = sweep > 180 ? 1 : 0;
    fg += `<g transform="translate(540,560) scale(${f(a * 100) / 100})"><circle r="190" fill="#8DBF6A" stroke="#2B2118" stroke-width="8"/>
      <path d="M0,0 L0,-190 A190,190 0 ${big} 1 ${f(Math.cos(ang) * 190)},${f(Math.sin(ang) * 190)} Z" fill="#2D8CC6" stroke="#2B2118" stroke-width="6"/>${txt(0, 30, '71%', 96, '#fff', '#2B2118', 12)}</g>`; }
  fg += champCard(t, capT('06_budi_sea', 'FRANCE'), 'SEA CHAMPION', 'FRANCE', 'biggest ocean zone*', 'FR');
  if (t > capT('06_budi_sea', 'ISLANDS WORLDWIDE')) { // little island dots around a mini world strip
    const a = popIn(t, capT('06_budi_sea', 'ISLANDS WORLDWIDE'), 0.5);
    fg += `<g transform="translate(540,760) scale(${f(a * 100) / 100})"><rect x="-380" y="-60" width="760" height="120" rx="20" fill="#2D8CC6" stroke="#2B2118" stroke-width="6"/>
      ${[[-300, -10], [-180, 20], [-40, -20], [90, 15], [220, -15], [320, 20]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${f(10 + 4 * Math.sin(t * 4 + i))}" fill="#FFE45C" stroke="#2B2118" stroke-width="4"/>`).join('')}</g>
      ${txt(540, 870, '*by most counts', 30, '#fff', '#2B2118', 7)}`;
  }
  return { bg: camWrap(g, c), fg };
}

function S_mountain(t, lt, s) {
  const tPl = capT('07_jake_mountain', 'GIANT PLATES') - 0.3, tCr = capT('07_jake_mountain', 'CRASH!'), tUp = capT('07_jake_mountain', 'CRUMPLE UP'), tEv = capT('07_jake_mountain', 'EVEREST');
  const push = clamp((t - tPl) / (tCr - tPl + 0.2)), grow = ease(clamp((t - tCr) / (tEv - tCr)));
  let g = `<rect x="-300" y="-300" width="1700" height="2500" fill="url(#g-mtn)"/>${cloud(200, 300, 1.1)}${cloud(900, 420, 0.9)}`;
  // plates (cross-section band)
  const gap = lerp(220, 0, push);
  g += `<g><rect x="${f(-300 - gap / 2)}" y="1150" width="840" height="300" fill="#C9A66B" stroke="#2B2118" stroke-width="6"/>${txt(300 - gap / 2, 1320, 'INDIA', 54, '#fff', '#2B2118', 9)}
        <rect x="${f(540 + gap / 2)}" y="1150" width="840" height="300" fill="#B08A58" stroke="#2B2118" stroke-width="6"/>${txt(900 + gap / 2, 1320, 'ASIA', 54, '#fff', '#2B2118', 9)}</g>`;
  if (t > tPl && t < tCr + 0.6) g += arrow(lerp(-100, 120, push) - gap / 2, 1060, 0, 170, '#fff', 16) + arrow(lerp(1180, 960, push) + gap / 2, 1060, 180, 170, '#fff', 16);
  // mountains rising from the seam
  const hgt = 650 * grow;
  if (grow > 0) {
    g += `<path d="M120,1152 L330,${f(1152 - hgt * 0.62)} L440,${f(1152 - hgt * 0.45)} L540,${f(1152 - hgt)} L660,${f(1152 - hgt * 0.55)} L780,${f(1152 - hgt * 0.7)} L980,1152 Z" fill="#7E8FA6" stroke="#2B2118" stroke-width="6" stroke-linejoin="round"/>`;
    if (grow > 0.6) g += `<path d="M540,${f(1152 - hgt)} L${f(540 - hgt * 0.12)},${f(1152 - hgt * 0.8)} L${f(540 - hgt * 0.04)},${f(1152 - hgt * 0.84)} L540,${f(1152 - hgt * 0.78)} L${f(540 + hgt * 0.06)},${f(1152 - hgt * 0.84)} L${f(540 + hgt * 0.1)},${f(1152 - hgt * 0.82)} Z" fill="#fff"/>`;
    if (t > tEv) { const a = popIn(t, tEv, 0.4), py = 1152 - hgt;
      g += `<g transform="translate(540,${f(py)}) scale(${f(a * 100) / 100})"><path d="M0,0 L0,-110" stroke="#2B2118" stroke-width="7"/><path d="M0,-110 L${f(70 + 8 * Math.sin(t * 6))},-90 L0,-70 Z" fill="#E2552B" stroke="#2B2118" stroke-width="4"/></g>`;
      g += txt(540, py - 150, 'EVEREST', 60, '#fff', '#2B2118', 10); }
  }
  g += `<rect x="-300" y="1448" width="1700" height="900" fill="#8DBF6A"/><path d="M-300,1448 L1400,1448" stroke="#5E9A47" stroke-width="6"/>`;
  const c = { z: lerp(1.0, 1.06, ease(lt / s.dur)), x: lerp(30, -30, ease(lt / s.dur)), y: lerp(0, -50, grow) };
  let fg = actor('jake', t, { x: 250, outfit: 'jake_explorer', expr: t > tCr ? 'surprised' : 'happy', move: (t > tCr && t < tCr + 1.2) ? (tt => M.jumpFront(t - tCr, 1.2)) : null });
  const t88 = capT('07_jake_mountain', '8,849 m');
  if (t > t88) fg += `<g transform="translate(820,640) scale(${f(popIn(t, t88, 0.4) * 100) / 100})"><rect x="-180" y="-60" width="360" height="110" rx="24" fill="#FFF8E6" stroke="#2B2118" stroke-width="6"/>${txt(0, 20, '8,849 m', 62, '#2B2118', '#FFF8E6', 2)}</g>`;
  const tNC = capT('07_jake_mountain', 'NEPAL & CHINA');
  if (t > tNC) { const a = popIn(t, tNC, 0.5);
    fg += `<g transform="translate(540,880) scale(${f(a * 100) / 100})"><rect x="-330" y="-80" width="660" height="160" rx="28" fill="#FFF8E6" stroke="#2B2118" stroke-width="7"/>
      <g transform="translate(-300,-55)">${flag('NP', 80)}</g><g transform="translate(-200,-40)">${flag('CN', 120)}</g>${txt(-50, 20, 'NEPAL & CHINA', 52, '#2B2118', '#FFF8E6', 2, 'start')}</g>`; }
  return { bg: camWrap(g, c), fg };
}

const PLAQUES = [
  { line: '09_emma_hof', cat: 'ICE', country: 'Greenland', code: 'GL', col: '#BFE1F0' },
  { line: '10_kwame_hof', cat: 'FOREST', country: 'Russia', code: 'RU', col: '#9AD6A0' },
  { line: '10_kwame_hof', cat: 'DESERT', country: 'Algeria', code: 'DZ', col: '#F2C27B', delay: 0.5 },
  { line: '11_budi_hof', cat: 'SEA', country: 'France', code: 'FR', col: '#8CC8EC' },
  { line: '12_jake_hof', cat: 'MOUNTAINS', country: 'Nepal & China', code: 'NPCN', col: '#B8C3D3' },
];
function plaque(p, t, x, y) {
  let t0 = lineOf(p.line).t0;
  if (p.line === '10_kwame_hof') t0 += p.delay ? (lineOf(p.line).t1 - lineOf(p.line).t0) * 0.5 : 0;
  if (t < t0) return `<g transform="translate(${x},${y}) scale(.9)"><rect x="-240" y="-120" width="480" height="240" rx="28" fill="#3A2152" stroke="#C9A24A" stroke-width="6" stroke-dasharray="16 12"/>${txt(0, 20, '?', 90, '#C9A24A', '#3A2152', 2)}</g>`;
  const a = popIn(t, t0, 0.45);
  const fl = p.code === 'NPCN' ? `<g transform="translate(-200,-58)">${flag('NP', 62)}</g><g transform="translate(-150,-46)">${flag('CN', 86)}</g>` : `<g transform="translate(-206,-46)">${flag(p.code, 120)}</g>`;
  return `<g transform="translate(${x},${y}) scale(${f(a * 90) / 100})"><rect x="-240" y="-120" width="480" height="240" rx="28" fill="${p.col}" stroke="url(#g-gold)" stroke-width="12"/>
    <rect x="-240" y="-120" width="480" height="240" rx="28" fill="none" stroke="#2B2118" stroke-width="4"/>
    ${trophy(170, -20, 0.9)}${fl}${txt(-30, -60, p.cat, 40, '#fff', '#2B2118', 8, 'start')}
    ${txt(0, 80, p.country, p.country.length > 10 ? 50 : 62, '#2B2118', '#fff', 6)}</g>`;
}
function S_hof(t, lt, s) {
  let g = `<rect x="-300" y="-300" width="1700" height="2500" fill="url(#g-hall)"/>`;
  for (let i = 0; i < 6; i++) g += `<rect x="${-40 + i * 230}" y="120" width="60" height="1400" fill="#5E3A82" stroke="#2B2118" stroke-width="4"/><rect x="${-60 + i * 230}" y="110" width="100" height="40" fill="url(#g-gold)" stroke="#2B2118" stroke-width="4"/>`;
  for (let i = 0; i < 10; i++) { const a = Math.sin(t * 1.5 + i) * 18; g += `<path d="M${f(540 + (i - 4.5) * 40)},0 L${f(540 + (i - 4.5) * 240 + a * 8)},1500" stroke="#FFE38A" stroke-width="40" opacity=".06"/>`; }
  g += `<rect x="-300" y="${FLOOR}" width="1700" height="900" fill="#7A2E3B"/><path d="M200,${FLOOR} L880,${FLOOR} L1080,${H} L0,${H} Z" fill="#B23A48"/><path d="M-300,${FLOOR} L1400,${FLOOR}" stroke="#2B2118" stroke-width="6"/>`;
  const c = { z: lerp(1.12, 1.0, ease(clamp(lt / 3))), x: 0, y: 0 };
  let fg = '';
  // banner
  const tb = lineOf('08_jake_hof').t0;
  const drop = ease(clamp((t - tb + 0.2) / 0.6));
  fg += `<g transform="translate(540,${f(lerp(-200, 175, drop))})"><path d="M-430,-70 L430,-70 L400,0 L430,70 L-430,70 L-400,0 Z" fill="#C0392B" stroke="#2B2118" stroke-width="7" stroke-linejoin="round"/>${txt(0, 24, '★ HALL OF FAME ★', 68, '#FFE45C', '#2B2118', 10)}</g>`;
  const pos = [[290, 390], [790, 390], [290, 635], [790, 635], [540, 880]];
  PLAQUES.forEach((p, i) => { fg += plaque(p, t, pos[i][0], pos[i][1]); });
  // confetti after last plaque
  const tl = lineOf('12_jake_hof').t0;
  if (t > tl) for (let i = 0; i < 50; i++) { const u = (t - tl) * (0.5 + rnd(i) * 0.6); const x = rnd(i, 1) * 1080, y = -40 + u * 700 + rnd(i, 2) * 300; if (y > 1300) continue;
    fg += `<rect x="${f(x + Math.sin(u * 6 + i) * 30)}" y="${f(y)}" width="16" height="26" fill="${['#FFE45C', '#E2552B', '#2D8CC6', '#5FB35A', '#fff'][i % 5]}" transform="rotate(${f(u * 300 + i * 40)} ${f(x)} ${f(y)})"/>`; }
  const crew = [['emma', 150, 'emma_casual'], ['kwame', 410, 'kwame_casual'], ['budi', 670, 'budi_casual'], ['jake', 930, 'jake_explorer']];
  for (const [who, x, outfit] of crew) {
    const my = DATA.lines.filter(l => l.scene === 'hof' && l.who === who && l.id !== '08_jake_hof');
    let move = null;
    for (const l of my) if (t > l.t0 && t < l.t0 + 1.0) move = tt => M.cheer(t - l.t0);
    if (t > tl + 1.0) move = tt => M.cheer(t - tl);
    fg += actor(who, t, { x, outfit, scale: 0.8, expr: 'happy', move });
  }
  return { bg: camWrap(g, c), fg };
}

function S_outro(t, lt, s) {
  const order = ['desert', 'ice', 'forest', 'sea', 'mountain'];
  let g = order.map((b, i) => `<svg x="${i * 216}" y="0" width="216" height="${H}" viewBox="${i * 216} 0 216 ${H}">${BIOMES[b]()}</svg>`).join('') +
    order.map((_, i) => i ? `<path d="M${i * 216},0 L${i * 216},${H}" stroke="#2B2118" stroke-width="8"/>` : '').join('');
  g += `<rect x="-300" y="${FLOOR}" width="1700" height="900" fill="#E9D7AE"/><path d="M-300,${FLOOR} L1400,${FLOOR}" stroke="#B89F6E" stroke-width="6"/>`;
  const c = { z: lerp(1.0, 1.08, ease(lt / s.dur)), x: 0, y: 0 };
  let fg = '';
  const tw = capT('13_jake_outro', 'WHICH ONE?');
  if (t > tw) fg += `<g transform="translate(540,560) scale(${f(popIn(t, tw, 0.5) * 100) / 100})"><rect x="-420" y="-110" width="840" height="220" rx="34" fill="#FFF8E6" stroke="#2B2118" stroke-width="8"/>
     ${txt(0, -20, 'Which one would', 62, '#2B2118', '#FFF8E6', 2)}${txt(0, 60, 'YOU visit first?', 62, '#E2552B', '#FFF8E6', 2)}</g>`;
  if (lt > s.dur - 3.2) fg += txt(540, 820, '#LifeToonDaily', 56, '#fff', '#2B2118', 10, 'middle', `opacity="${f(clamp((lt - s.dur + 3.2) / 0.5) * 100) / 100}"`);
  const crew = [['emma', 150, 'emma_casual'], ['kwame', 410, 'kwame_casual'], ['budi', 670, 'budi_casual'], ['jake', 930, 'jake_explorer']];
  for (const [who, x, outfit] of crew) fg += actor(who, t, { x, outfit, scale: 0.8, expr: 'happy', move: who === 'jake' ? null : (tt => M.waveFront(t + x * 0.01)) });
  return { bg: camWrap(g, c), fg };
}

const SCENES = { hook: S_hook, sun: S_sun, ice: S_ice, forest: S_forest, desert: S_desert, sea: S_sea, mountain: S_mountain, hof: S_hof, outro: S_outro };
const WIPE = { sun: '#1D2B5C', ice: '#BFE6F5', forest: '#3FA36A', desert: '#F2B632', sea: '#2D8CC6', mountain: '#7E8FA6', hof: '#C0392B', outro: '#FFE45C' };

window.frame = function (t) {
  const s = sceneAt(t); s.dur = s.end - s.start;
  const out = SCENES[s.id](t, t - s.start, s);
  let g = out.bg + out.fg + captions(t);
  // diagonal wipe around every cut
  for (const sc of DATA.scenes.slice(1)) {
    const u = (t - sc.start + 0.33) / 0.66; if (u < 0 || u > 1) continue;
    const x = lerp(-1500, 1500, ease(u));
    g += `<g transform="translate(${f(x)},0) skewX(-18)"><rect x="-120" y="-200" width="1400" height="2400" fill="${WIPE[sc.id]}"/><rect x="-160" y="-200" width="40" height="2400" fill="#fff" opacity=".6"/><rect x="1280" y="-200" width="40" height="2400" fill="#2B2118" opacity=".3"/></g>`;
  }
  if (t < 0.35) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f((1 - t / 0.35) * 100) / 100}"/>`;
  if (t > window.DURATION - 0.8) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f((t - window.DURATION + 0.8) / 0.8 * 100) / 100}"/>`;
  document.getElementById('root').innerHTML = g;
};
