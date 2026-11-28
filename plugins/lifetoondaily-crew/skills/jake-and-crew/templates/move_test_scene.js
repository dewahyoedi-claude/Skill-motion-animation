/* Test reel: "Jake & Friends: move test". 1080x1920, ~42.5 s. Uses window.ToonRig. */
(function () {
const R = window.ToonRig, M = R.MOVES, W = 1080, H = 1920, FLOOR = 1560, OUT = '#2B2118';
const f = n => Math.round(n * 10) / 10, clamp = R.clamp, ease = R.ease, lerp = R.lerp;
const ids = ['jake', 'emma', 'kwame', 'budi'];
const SEG = [ // [start, end, label]
  [0, 4.6, 'MEET THE CREW'], [4.6, 9.2, 'WALK · RUN'], [9.2, 12.8, 'JUMP'], [12.8, 17.2, 'CRAWL'],
  [17.2, 21.2, 'CLIMB'], [21.2, 24.8, 'SIT · KNEEL · TALK'], [24.8, 28.0, 'PICK UP'], [28.0, 32.2, 'OOPS!'],
  [32.2, 35.8, 'DANCE'], [35.8, 41.6, 'CHANGE OUTFITS']];
const END = 42.6;
const blinkAt = (t, seed) => ((t * 0.9 + seed * 0.37) % 3.1) < 0.12;

function bg(t) {
  return `<rect width="${W}" height="${H}" fill="#FBF4E4"/>
  <circle cx="860" cy="430" r="150" fill="#FFE7A8" opacity=".7"/>
  <path d="M0,${FLOOR - 260} Q270,${FLOOR - 330} 540,${FLOOR - 270} T1080,${FLOOR - 280} L1080,${FLOOR} L0,${FLOOR} Z" fill="#D7E9C0"/>
  <path d="M0,${FLOOR - 150} Q300,${FLOOR - 210} 640,${FLOOR - 160} T1080,${FLOOR - 170} L1080,${FLOOR} L0,${FLOOR} Z" fill="#C2DEA6"/>
  <rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#E9D7AE"/>
  <path d="M0,${FLOOR} L${W},${FLOOR}" stroke="#B89F6E" stroke-width="5"/>
  ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${(i * 230 - (t * 30) % 230)},${FLOOR + 90} l60,0" stroke="#D5BF8E" stroke-width="6" stroke-linecap="round"/>`).join('')}`;
}
function label(txt, t, t0) {
  const a = ease((t - t0) / 0.35), y = lerp(150, 250, a);
  const w = 90 + txt.length * 37;
  return `<g opacity="${f(a)}"><rect x="${f(540 - w / 2)}" y="${f(y - 58)}" width="${f(w)}" height="92" rx="46" fill="#2B2118"/>
   <text x="540" y="${f(y + 6)}" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-weight="700" font-size="50" fill="#FFF4D6" letter-spacing="3">${txt}</text></g>`;
}
function tag(txt, x, y, col = '#2B2118', size = 34) {
  const w = 36 + txt.length * size * 0.66;
  return `<rect x="${f(x - w / 2)}" y="${f(y)}" width="${f(w)}" height="${size + 18}" rx="${(size + 18) / 2}" fill="${col}"/>
  <text x="${f(x)}" y="${f(y + size * 0.95)}" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-weight="700" font-size="${size}" fill="#FFFFFF">${txt}</text>`;
}
/* ---- props */
const table = (x, y, w = 360, h = 230) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="26" rx="8" fill="#B07A45" stroke="${OUT}" stroke-width="6"/>
  <rect x="${x - w / 2 + 20}" y="${y - h + 24}" width="22" height="${h - 24}" fill="#8E5E32" stroke="${OUT}" stroke-width="5"/><rect x="${x + w / 2 - 42}" y="${y - h + 24}" width="22" height="${h - 24}" fill="#8E5E32" stroke="${OUT}" stroke-width="5"/>`;
const ladder = (x, y, h) => { let g = `<rect x="${x - 70}" y="${y - h}" width="18" height="${h}" rx="6" fill="#C98A3A" stroke="${OUT}" stroke-width="5"/><rect x="${x + 52}" y="${y - h}" width="18" height="${h}" rx="6" fill="#C98A3A" stroke="${OUT}" stroke-width="5"/>`;
  for (let yy = y - 60; yy > y - h + 20; yy -= 90) g += `<rect x="${x - 56}" y="${yy}" width="112" height="14" rx="5" fill="#E0A456" stroke="${OUT}" stroke-width="4"/>`; return g; };
const chair = (x, y, h = 150) => `<rect x="${x - 90}" y="${f(y - h)}" width="180" height="24" rx="6" fill="#3E8B8B" stroke="${OUT}" stroke-width="5"/>
  <rect x="${x - 96}" y="${f(y - h - 230)}" width="24" height="254" rx="6" fill="#2F7272" stroke="${OUT}" stroke-width="5"/>
  <rect x="${x - 80}" y="${f(y - h + 22)}" width="18" height="${f(h - 22)}" fill="#2F7272" stroke="${OUT}" stroke-width="4"/><rect x="${x + 62}" y="${f(y - h + 22)}" width="18" height="${f(h - 22)}" fill="#2F7272" stroke="${OUT}" stroke-width="4"/>`;
const coconut = (x, y, r = 30) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#7A5232" stroke="${OUT}" stroke-width="5"/><circle cx="${f(x - 8)}" cy="${f(y - 8)}" r="4" fill="#3B2614"/><circle cx="${f(x + 6)}" cy="${f(y - 10)}" r="4" fill="#3B2614"/><circle cx="${f(x - 1)}" cy="${f(y + 2)}" r="4" fill="#3B2614"/>`;
const banana = (x, y, flat = 0) => `<g transform="translate(${f(x)},${f(y)})"><path d="M-40,0 Q-36,-26 -10,-22 Q0,-34 12,-22 Q38,-26 40,0 Q0,-8 -40,0 Z" fill="#F2D23A" stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-4,-20 L0,-30" stroke="#6E5A2A" stroke-width="5"/></g>`;
function stars(x, y, t) { let g = ''; for (let i = 0; i < 4; i++) { const a = t * 4 + i * Math.PI / 2; g += `<path transform="translate(${f(x + Math.cos(a) * 80)},${f(y + Math.sin(a) * 22)})" d="M0,-14 L4,-4 L14,-4 L6,3 L9,14 L0,7 L-9,14 L-6,3 L-14,-4 L-4,-4 Z" fill="#F2C230" stroke="${OUT}" stroke-width="3"/>`; } return g; }
function puff(x, y, u) { if (u <= 0 || u >= 1) return ''; const r = 60 + 90 * Math.sin(u * Math.PI); let g = `<g opacity="${f(Math.sin(u * Math.PI) * 100) / 100}">`;
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + u; g += `<circle cx="${f(x + Math.cos(a) * r * 0.7)}" cy="${f(y + Math.sin(a) * r)}" r="${f(r * 0.55)}" fill="#FFFFFF" stroke="#E5D9BF" stroke-width="4"/>`; }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g += `<path transform="translate(${f(x + Math.cos(a) * r * 1.6)},${f(y + Math.sin(a) * r * 1.6)})" d="M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z" fill="#F2C230"/>`; }
  return g + '</g>'; }
function notes(t) { let g = ''; for (let i = 0; i < 6; i++) { const u = ((t * 0.5 + i / 6) % 1); const x = 120 + i * 170 + 30 * Math.sin(t * 2 + i), y = 1050 - u * 600;
  g += `<g opacity="${f((1 - u) * 100) / 100}" transform="translate(${f(x)},${f(y)})"><ellipse cx="0" cy="0" rx="16" ry="12" fill="${OUT}" transform="rotate(-20)"/><path d="M14,-4 L14,-60 L34,-50" stroke="${OUT}" stroke-width="6" fill="none"/></g>`; } return g; }

/* ---- segments */
function seg0(t) { // meet the crew
  let g = ''; const xs = [150, 400, 670, 935];
  ids.forEach((id, i) => {
    const w0 = 0.8 + i * 0.85, waving = t > w0 && t < w0 + 0.85;
    const P = waving ? M.waveFront(t) : M.idleFront(t + i);
    g += R.draw(id, { x: xs[i], y: FLOOR, scale: 0.86, pose: P, expr: waving ? 'laugh' : 'happy', blink: blinkAt(t, i), t });
    const a = ease((t - w0) / 0.3);
    if (a > 0) g += `<g opacity="${f(a)}">${tag(R.CHARACTERS[id].name, xs[i], FLOOR + 40, ['#5B7F2E', '#C25A45', '#B9831A', '#2F8059'][i])}</g>`;
  });
  return g;
}
function seg1(t) { // walk & run
  const lt = t - 4.6; let g = '';
  const walkers = [['jake', -180, 0], ['emma', -480, 0.3], ['budi', -780, 0.6]];
  for (const [id, x0, ph] of walkers) { const x = x0 + 205 * lt; g += R.draw(id, { x, y: FLOOR, scale: 0.86, pose: M.walk(lt + ph), expr: 'happy', blink: blinkAt(t, x0), t }); }
  const kx = -300 + 470 * Math.max(0, lt - 0.6);
  g += R.draw('kwame', { x: kx, y: FLOOR + 90, scale: 0.92, pose: M.run(lt), expr: 'determined', t });
  return g;
}
function seg2(t) { // jump
  const lt = t - 9.2; let g = '';
  const e = lt % 1.6; g += R.draw('emma', { x: 300, y: FLOOR, scale: 1.1, pose: e < 1.4 ? M.jump(e) : R.STAND, expr: e > 0.4 && e < 1.0 ? 'laugh' : 'happy', t });
  const b = (lt + 0.7) % 1.6; g += R.draw('budi', { x: 790, y: FLOOR, scale: 1.1, pose: b < 1.2 ? M.jumpFront(b) : M.idleFront(t), expr: b > 0.3 && b < 0.9 ? 'surprised' : 'happy', t });
  return g;
}
function seg3(t) { // crawl under table
  const lt = t - 12.8;
  let g = '';
  const x = lerp(-220, 1300, lt / 4.4);
  g += R.draw('jake', { x, y: FLOOR, scale: 1.1, pose: M.crawl(lt), expr: 'determined', blink: blinkAt(t, 2), t });
  g += table(560, FLOOR, 500, 430);
  return g;
}
function seg4(t) { // climb ladder
  const lt = t - 17.2; let g = ladder(680, FLOOR, 1300);
  const rise = Math.max(0, lt - 0.3) * 150;
  const P = lt < 0.3 ? M.idle(t) : M.climb(lt);
  g += R.draw('kwame', { x: 575, y: FLOOR - rise - (lt < 0.3 ? 0 : 60), scale: 1.0, shadow: false, pose: P, expr: lt > 2.8 ? 'laugh' : 'determined', t });
  // rails in front of character for depth
  g += `<rect x="${680 + 52}" y="${FLOOR - 1300}" width="18" height="1300" rx="6" fill="#C98A3A" stroke="${OUT}" stroke-width="5"/>`;
  return g;
}
function seg5(t) { // sit, kneel, talk
  const lt = t - 21.2; const seat = (R.CHARACTERS.emma.body.leg[1] + 22) * R.CHARACTERS.emma.body.s * 1.05; let g = chair(280, FLOOR, seat);
  const talk = lt > 1.0 && lt < 3.2;
  const mouth = talk ? (Math.sin(t * 16) > 0 ? 'talkA' : 'talkO') : 'happy';
  g += R.draw('emma', { x: 250, y: FLOOR, scale: 1.05, pose: M.sitChair(t), expr: mouth, blink: blinkAt(t, 5), t });
  g += R.draw('budi', { x: 800, y: FLOOR, scale: 1.05, facing: -1, pose: M.kneel(t), expr: talk ? 'curious' : 'happy', blink: blinkAt(t, 7), t });
  return g;
}
function seg6(t) { // pick up coconut
  const lt = t - 24.8, u = Math.min(lt, 2.4);
  const o = { x: 420, y: FLOOR, scale: 1.15, pose: M.pickup(u) };
  let g = R.draw('budi', { ...o, expr: u > 1.8 ? 'laugh' : 'curious', blink: blinkAt(t, 3), t });
  let c = [655, FLOOR - 34];
  if (u > 1.08) { const w = R.where('budi', o, 'wrist_f'); c = [w[0] + 8, w[1] - 16]; }
  g += coconut(c[0], c[1], 34);
  return g;
}
function seg7(t) { // slip on banana and get up
  const lt = t - 28.0; let g = '';
  const slipAt = 0.9;
  let x, P, ex = 'happy';
  if (lt < slipAt) { x = 140 + 200 * lt; P = M.walk(lt); }
  else { const u = lt - slipAt; x = 140 + 200 * slipAt + Math.min(u, 0.5) * 140; P = M.slipFall(Math.min(u, 3.6)); ex = u < 0.5 ? 'surprised' : u < 2.0 ? 'dizzy' : 'laugh'; }
  g += banana(360, FLOOR - 4);
  g += R.draw('jake', { x, y: FLOOR, scale: 1.15, pose: P, expr: ex, t });
  const u = lt - slipAt; if (u > 0.6 && u < 2.0) g += stars(x + 20, FLOOR - 560, t);
  return g;
}
function seg8(t) { // dance
  const lt = t - 32.2; let g = notes(t); const xs = [150, 400, 670, 935];
  ids.forEach((id, i) => { g += R.draw(id, { x: xs[i], y: FLOOR, scale: 0.62, pose: M.dance(lt + i * 0.2, 0.8, i), expr: 'laugh', scale: 0.86, t }); });
  return g;
}
const WARD = { jake: ['jake_explorer', 'jake_casual', 'jake_rain', 'jake_formal'], emma: ['emma_casual', 'emma_dress', 'emma_explorer', 'emma_winter'],
  kwame: ['kwame_casual', 'kwame_print', 'kwame_explorer', 'kwame_formal'], budi: ['budi_casual', 'budi_batik', 'budi_explorer', 'budi_formal'] };
function seg9(t) { // outfit changes, then cheer
  const lt = t - 35.8; let g = ''; const xs = [150, 400, 670, 935];
  const swaps = [0.6, 1.9, 3.2];
  ids.forEach((id, i) => {
    let k = 0, pu = '';
    swaps.forEach((s0, j) => { const s = s0 + i * 0.12; if (lt > s + 0.2) k = j + 1; pu += puff(xs[i], FLOOR - 300, (lt - s) / 0.5); });
    const cheer = lt > 4.4;
    const P = cheer ? M.cheer(lt - 4.4 + i * 0.1) : M.idleFront(t + i);
    g += R.draw(id, { x: xs[i], y: FLOOR, scale: 0.86, pose: P, expr: cheer ? 'laugh' : 'happy', blink: blinkAt(t, i), t, outfit: WARD[id][k] });
    g += pu;
    g += tag(R.OUTFITS[WARD[id][k]].label, xs[i], FLOOR + 40, '#2B2118', 26);
  });
  return g;
}
const SEGF = [seg0, seg1, seg2, seg3, seg4, seg5, seg6, seg7, seg8, seg9];

window.frame = function (t) {
  let g = bg(t);
  let si = SEG.findIndex(s => t >= s[0] && t < s[1]); if (si < 0) si = SEG.length - 1;
  g += SEGF[si](Math.min(t, SEG[si][1] - 0.001));
  g += label(SEG[si][2], t, SEG[si][0]);
  g += `<text x="540" y="90" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-weight="700" font-size="34" fill="#8A7A5C" letter-spacing="4">JAKE &amp; FRIENDS · MOVE TEST</text>`;
  // transitions: quick fade through cream around each cut
  let fade = 0; for (const s of SEG) { const d = Math.abs(t - s[0]); if (s[0] > 0 && d < 0.18) fade = Math.max(fade, 1 - d / 0.18); }
  if (t < 0.3) fade = 1 - t / 0.3;
  if (t > 41.6) { const u = clamp((t - 41.6) / 1.0); g += `<rect width="${W}" height="${H}" fill="#FBF4E4" opacity="${f(u * 100) / 100}"/>`;
    g += `<text x="540" y="960" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-weight="700" font-size="76" fill="#2B2118" opacity="${f(u * 100) / 100}">JAKE &amp; FRIENDS</text>`; }
  if (fade > 0) g += `<rect width="${W}" height="${H}" fill="#FBF4E4" opacity="${f(fade * 100) / 100}"/>`;
  document.getElementById('root').innerHTML = g;
};
window.END = END; window.DURATION = END;
})();
