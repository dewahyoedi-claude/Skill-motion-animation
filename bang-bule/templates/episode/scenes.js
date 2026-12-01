// Episode template for Bang Bule. Copy this folder, write your scenes, keep the compositor at the bottom.
const fr_ = (L, x) => Math.round(L * x);
const WAVE_L = { armL: { S: [88, -690], E: [200, -760], W: [214, -900] }, handL: 'open', thL: 1, frontL: 0 };
const WAVE_R = { armR: { S: [-88, -690], E: [-200, -760], W: [-214, -900] }, handR: 'open', thR: -1, frontR: 0 };
const HANG = { armR: { S: [-88, -690], E: [-114, -548], W: [-120, -410] }, armL: { S: [88, -690], E: [114, -548], W: [120, -410] }, handR: 'fist', handL: 'fist', thR: 1, thL: -1, frontR: 0, frontL: 0 };
const HIPS = { armR: { S: [-88, -690], E: [-178, -572], W: [-100, -462] }, armL: { S: [88, -690], E: [178, -572], W: [100, -462] }, handR: 'fist', handL: 'fist', thR: -1, thL: 1, frontR: 0, frontL: 0 };
const POINT_L = { armL: { S: [88, -690], E: [200, -700], W: [320, -730] }, handL: 'point', thL: 1, frontL: 1 };
const POINT_R = { armR: { S: [-88, -690], E: [-200, -700], W: [-320, -730] }, handR: 'point', thR: -1, frontR: 1 };
const SHOCK = { armR: { S: [-88, -690], E: [-150, -640], W: [-60, -790] }, handR: 'open', thR: -1, frontR: 1, armL: { S: [88, -690], E: [150, -640], W: [60, -790] }, handL: 'open', thL: 1, frontL: 1 };
const HOLD = { armR: { S: [-88, -690], E: [-150, -580], W: [-60, -560] }, armL: { S: [88, -690], E: [150, -580], W: [60, -560] }, handR: 'fist', handL: 'fist', thR: 1, thL: -1, frontR: 1, frontL: 1 };
function buzzer(f, t0) { if (f < t0 || f > t0 + 14) return ''; const k = popR(f, t0, 5); return `<rect width="1080" height="1920" fill="#d62828" opacity="${n1(.25 * (1 - (f - t0) / 14))}"/><g transform="translate(540,1050) scale(${k.toFixed(3)})"><circle r="120" fill="#d62828" stroke="#fff" stroke-width="12"/><path d="M-55,-55 L55,55 M55,-55 L-55,55" stroke="#fff" stroke-width="26" stroke-linecap="round"/></g>`; }
function yearBadge(f, yr, t0 = 4) { const k = popR(f, t0, 8); if (k <= 0) return ''; return `<g transform="translate(150,560) rotate(-6) scale(${k.toFixed(3)})"><rect x="-110" y="-50" width="220" height="100" rx="22" fill="#141018" stroke="#ffd166" stroke-width="8"/><text y="22" text-anchor="middle" font-family="Inter" font-weight="900" font-size="62" fill="#ffd166">${yr}</text></g>`; }
function chip(f, t0, x, y, txt, opt = {}) { const k = popR(f, t0, 8); if (k <= 0) return ''; const sz = opt.size || 46, w = opt.w || txt.length * sz * .58 + 60;
  return `<g transform="translate(${x},${y}) rotate(${opt.rot || 0}) scale(${k.toFixed(3)})"><rect x="${-w / 2}" y="${-sz * .9}" width="${w}" height="${sz * 1.8}" rx="${sz * .5}" fill="${opt.bg || '#fff'}" stroke="#141018" stroke-width="7"/><text y="${sz * .36}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${sz}" fill="${opt.col || '#141018'}">${txt}</text></g>`; }
function soldTag(f, t0, x, y, txt) { const k = popR(f, t0, 7); if (k <= 0) return ''; const sc = 1 + 1.2 * Math.max(0, 1 - (f - t0) / 5);
  return `<g transform="translate(${x},${y}) rotate(-10) scale(${(k * sc).toFixed(3)})"><rect x="-150" y="-56" width="300" height="112" rx="16" fill="none" stroke="#d62828" stroke-width="12"/><text y="20" text-anchor="middle" font-family="Inter" font-weight="900" font-size="58" fill="#d62828">${txt}</text></g>`; }
function coins(f, t0, x, y, n = 6) { if (f < t0 || f > t0 + 30) return ''; let s = ''; const t = (f - t0) / 30;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * .35, d = 260 * t, gy = 500 * t * t; s += `<g transform="translate(${n1(x + Math.cos(a) * d)},${n1(y + Math.sin(a) * d + gy)}) scale(${n1(1 - t * .3)})"><circle r="26" fill="#ffcf3d" stroke="#141018" stroke-width="6"/><text y="11" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="#b5892e">$</text></g>`; }
  return s; }
// Backdrop + faint waving-flag watermark. Swap EPIC_BG / LIE_BG / BTN_BG / COMO_BG for your episode's set.
function withWM(bgKey, f, codes = ['id']) { return EPIC_BG[bgKey](f) + flagWatermark(codes, f, .12); }
function frame(f, L, bgKey, codes, cap, inner, tag = bgKey) { return withWM(bgKey, f, codes) + inner + caption(f, 4, L + 1, cap, { size: 80, y: 370 }) + (tag ? placeTag(tag) : ''); }
function puff(x, y, t, d) { if (t < 0 || t > d) return ''; const k = t / d; return `<g transform="translate(${x},${y}) scale(${n1(.5 + k)})" opacity="${n1(1 - k)}"><circle r="40" fill="#fff"/><circle cx="-30" cy="10" r="28" fill="#fff"/><circle cx="30" cy="12" r="30" fill="#fff"/></g>`; }
function okMark(f, t0, x = 540, y = 1050) { if (f < t0) return ''; const k = popR(f, t0, 6) * clamp((t0 + 26 - f) / 6); if (k <= 0) return ''; return `<g transform="translate(${x},${y}) scale(${k.toFixed(3)})"><circle r="110" fill="#2d9a4b" stroke="#fff" stroke-width="12"/><path d="M-50,0 L-12,40 L55,-45" stroke="#fff" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; }

// ================= scenes: fn(f, L) gets the local frame f (0..L-1) and the scene length L.
// Narration line wN starts at local frame 4 of scene N. Time beats with fr_(L, fraction) or exact frames from silencedetect.
const AS_LAST = 2;
const BC = (o = {}) => ({ ...BASE, outfit: 'local', skin: 'T', hair: 'crew', stubble: 1, shades: 'up', blinkOff: 30, ...o }); // Bang Bule, Bule C look
const bule = (o) => { const p = BC(o); return charSvg(p, o._f || 0, 'body') + charSvg(p, o._f || 0, 'front', o._props || ''); };
function e0(f, L) { // hook: host reacts, two-part caption
  const t2 = fr_(L, .5);
  let inner = bule({ x: 700, y: 1880, s: .95, _f: f, mouth: f >= t2 ? 'bigo' : 'grin', ...(f >= t2 ? SHOCK : { ...HANG, ...WAVE_L }) });
  inner += personSvg('budi', POSES.budi[0], 300, 1880, .9, EXPR.laugh);
  return withWM('kili', f) + inner + caption(f, 4, t2, ['A *hook* that', 'makes you stop 👀'], { size: 80, y: 370 })
    + caption(f, t2, L + 1, ['…and a *twist*', 'right after 😱'], { size: 80, y: 370 }) + placeTag('kili');
}
function e1(f, L) { // facts: chips pop in on narration beats
  let inner = chip(f, fr_(L, .2), 300, 800, '🌍 Fact one', { rot: -4 }) + chip(f, fr_(L, .4), 780, 900, '📜 Fact two', { rot: 4 })
    + chip(f, fr_(L, .6), 360, 1000, '🎉 Fact three', { rot: -3 });
  inner += bule({ x: 840, y: 1880, s: .8, _f: f, mouth: 'smile', ...HANG, ...POINT_R });
  return frame(f, L, 'nairobi', ['id'], ['Three quick', '*facts* ⚡'], yearBadge(f, '2026') + inner);
}
function e2(f, L) { // closing card + call to action
  let inner = bule({ x: 540, y: 1880, s: .8, _f: f, mouth: 'grin', ...HANG, ...WAVE_L });
  const k = popR(f, fr_(L, .25), 10);
  inner += `<g transform="translate(540,900) scale(${k.toFixed(3)})"><rect x="-460" y="-200" width="920" height="400" rx="50" fill="#fff" stroke="#141018" stroke-width="12"/><text y="0" text-anchor="middle" font-family="Inter" font-weight="900" font-size="62" fill="#141018">Which country next? 🌍</text><text y="100" text-anchor="middle" font-family="Inter" font-weight="900" font-size="50" fill="#e63946">Tell me in the comments! 👇</text></g>`;
  return withWM('migration', f) + inner + placeTag('migration');
}
// ---------- compositor
const AS = [e0, e1, e2].map((fn, i) => ({ fn, vo: `w${i}`, len: Math.ceil(((window.VO_LEN || {})[`w${i}`] || 6) * 30 + (i === AS_LAST ? 75 : 26)) }));
let accA = 0; for (const sc of AS) { sc.a = accA; accA += sc.len; sc.b = accA; }
const AN = accA;
function aScene(i, f) { const sc = AS[i]; return sc.fn(clamp(f - sc.a, 0, sc.len - 1), sc.len); }
function aWrap(i, f, inner, dx, blur) { const sc = AS[i], t = clamp((f - sc.a) / sc.len), z = 1 + .03 * t; const fid = blur > .5 ? uid() : null;
  return `${fid ? `<filter id="${fid}" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation="${n1(blur)} 0"/></filter>` : ''}<g ${fid ? `filter="url(#${fid})"` : ''} transform="translate(${n1(dx)},0) translate(540,1150) scale(${z.toFixed(4)}) translate(-540,-1150)">${inner}</g>`; }
function renderEpisode(f) {
  UID = 0; const Wp = 5; let body = '';
  let i = AS.findIndex(s => f >= s.a && f < s.b); if (i < 0) i = AS.length - 1; const sc = AS[i];
  if (i > 0 && f < sc.a + Wp) { const o = E.io((f - (sc.a - Wp)) / (2 * Wp)), b = 70 * Math.sin(Math.PI * o); body = aWrap(i - 1, sc.a - 1, aScene(i - 1, sc.a - 1), -o * 1080, b) + aWrap(i, f, aScene(i, f), (1 - o) * 1080, b); }
  else if (i < AS.length - 1 && f >= sc.b - Wp) { const o = E.io((f - (sc.b - Wp)) / (2 * Wp)), b = 70 * Math.sin(Math.PI * o); body = aWrap(i, f, aScene(i, f), -o * 1080, b) + aWrap(i + 1, sc.b, aScene(i + 1, sc.b), (1 - o) * 1080, b); }
  else body = aWrap(i, f, aScene(i, f), 0, 0);
  const fade = f > AN - 8 ? clamp((f - (AN - 8)) / 7) : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${DEFS.replace('</defs>', CAST_DEFS + INV_DEFS + WORLD_DEFS + ELDER_DEFS + MAMA_DEF + ALP_DEFS + LIE_CAST_DEFS + BTN_DEFS + BTN_CAST_DEFS + COMO_DEFS + COMO_CAST_DEFS + '</defs>')}<rect width="1080" height="1920" fill="#141018"/>${body}<rect width="1080" height="1920" filter="url(#fGrain)" opacity=".05"/><rect width="1080" height="1920" fill="#141018" opacity="${fade.toFixed(2)}"/></svg>`;
}
const aq = (i, x, k) => [Math.round(AS[i].a + (x < 1 ? AS[i].len * x : x)), k];
const ACUES = [aq(0, 4, 'pop'), ...AS.slice(1).map((s, j) => aq(j + 1, 0, 'whoosh')), aq(1, .2, 'pop'), aq(1, .4, 'pop'), aq(1, .6, 'pop'), aq(2, .25, 'chime')];
window.renderEpisode = renderEpisode; window.AN = AN; window.ACUES = ACUES; window.AVO = AS.map(s => [s.vo, (s.a + 4) / 30]);
