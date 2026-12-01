// African jungle background: green canopy + brown trunks, vines, red-brown earth, light beams
function leafCluster(x, y, r, f, seed, cols) { const R = rng(seed); let s = ''; for (let i = 0; i < 10; i++) { const a = R() * 6.28, d = R() * r * .7, rot = R() * 360 + Math.sin(f * .04 + i + seed) * 6, w = r * (.35 + R() * .25);
  s += `<ellipse cx="${n1(x + Math.cos(a) * d)}" cy="${n1(y + Math.sin(a) * d * .7)}" rx="${n1(w)}" ry="${n1(w * .45)}" fill="${cols[Math.floor(R() * cols.length)]}" stroke="#0d2410" stroke-width="5" transform="rotate(${n1(rot)} ${n1(x + Math.cos(a) * d)} ${n1(y + Math.sin(a) * d * .7)})"/>`; } return s; }
function trunk(x, w, top, col) { let s = `<path d="M${x - w / 2},1960 Q${x - w * .6},${(top + 1960) / 2} ${x - w * .35},${top} L${x + w * .35},${top} Q${x + w * .6},${(top + 1960) / 2} ${x + w / 2},1960Z" fill="${col}" stroke="#2b1a0e" stroke-width="8"/>`;
  for (let i = 0; i < 9; i++) { const yy = top + 80 + i * ((1960 - top) / 9); s += `<path d="M${x - w * .25},${yy} q${w * .15},-20 ${w * .3},0" stroke="#3e2614" stroke-width="5" fill="none" opacity=".7"/>`; } return s; }
function vine(x, len, f, seed) { const sw = Math.sin(f * .05 + seed) * 12; let s = `<path d="M${x},-10 Q${x + sw},${len / 2} ${x + sw * .6},${len}" stroke="#4e6b2a" stroke-width="7" fill="none"/>`;
  for (let i = 1; i < 7; i++) { const t = i / 7, yy = len * t, xx = x + sw * t * .9; s += `<path d="M${n1(xx)},${n1(yy)} q${i % 2 ? 26 : -26},6 ${i % 2 ? 40 : -40},-8 q${i % 2 ? -20 : 20},-14 ${i % 2 ? -40 : 40},8Z" fill="#6a994e" stroke="#0d2410" stroke-width="3"/>`; } return s; }
function fern(x, y, sc, flip, f) { let s = ''; for (let i = 0; i < 7; i++) { const a = -150 + i * 20 + Math.sin(f * .05 + i) * 3; s += `<g transform="rotate(${n1(a)})"><path d="M0,0 Q90,-10 170,0" stroke="#386641" stroke-width="7" fill="none"/>${[30, 60, 90, 120, 150].map(px => `<path d="M${px},0 l14,-22 M${px},0 l14,22" stroke="#6a994e" stroke-width="8" stroke-linecap="round"/>`).join('')}</g>`; } return `<g transform="translate(${x},${y}) scale(${sc * flip},${sc})">${s}</g>`; }
function jungleBG(f) {
  let s = `<defs><linearGradient id="gJung" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b3d1f"/><stop offset=".35" stop-color="#4f7a3a"/><stop offset=".62" stop-color="#7a9a4a"/><stop offset="1" stop-color="#5a3a22"/></linearGradient>
   <linearGradient id="gBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8" stop-opacity=".45"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></linearGradient></defs>
   <rect width="1080" height="1920" fill="url(#gJung)"/>`;
  // far layer foliage
  for (let i = 0; i < 8; i++) s += leafCluster(i * 150 - 20, 980 + (i % 2) * 60, 170, f, 40 + i, ['#3d6b2e', '#4f7a3a', '#2f5a26']);
  s += trunk(150, 110, 300, '#6b4226') + trunk(900, 140, 260, '#5c3a21') + trunk(560, 70, 600, '#7a4e2d');
  // light beams
  for (let i = 0; i < 4; i++) { const x = 180 + i * 230, o = .5 + .5 * Math.sin(f * .04 + i); s += `<path d="M${x},0 L${x + 90},0 L${x + 330},1500 L${x + 150},1500Z" fill="url(#gBeam)" opacity="${n1(.5 * o)}"/>`; }
  // canopy
  for (let i = 0; i < 9; i++) s += leafCluster(i * 130, 80 + (i % 3) * 40, 200, f, i + 1, ['#1f4d22', '#2e6b2f', '#3f7d32', '#14381a']);
  s += vine(320, 820, f, 1) + vine(720, 640, f, 2) + vine(1010, 900, f, 3);
  // ground: red-brown earth path + mid bushes
  s += `<path d="M-40,1500 Q540,1420 1120,1500 L1120,1960 L-40,1960Z" fill="#7a4a2a" stroke="#2b1a0e" stroke-width="8"/><path d="M380,1960 Q480,1640 540,1480 Q600,1640 760,1960Z" fill="#a0603a" opacity=".6"/>`;
  for (let i = 0; i < 7; i++) s += leafCluster(i * 170, 1500, 120, f, 80 + i, ['#386641', '#4f772d', '#2d6a4f']);
  s += fern(60, 1900, 1.1, 1, f) + fern(1020, 1900, 1.1, -1, f) + fern(300, 1960, .8, -1, f) + fern(800, 1960, .8, 1, f);
  // butterflies
  for (let i = 0; i < 2; i++) { const t = f * .02 + i * 3, x = 300 + i * 420 + Math.sin(t) * 120, y = 1100 + Math.cos(t * 1.3) * 80, flap = Math.abs(Math.sin(f * .6 + i)); s += `<g transform="translate(${n1(x)},${n1(y)})"><ellipse cx="-12" cy="0" rx="${n1(16 * flap + 3)}" ry="12" fill="#ff9f1c" stroke="#141018" stroke-width="3"/><ellipse cx="12" cy="0" rx="${n1(16 * flap + 3)}" ry="12" fill="#ff9f1c" stroke="#141018" stroke-width="3"/><rect x="-2" y="-10" width="4" height="20" fill="#141018"/></g>`; }
  return s;
}
function stampMust(f, t0, must) { if (f < t0) return ''; const k = popR(f, t0, 7); return `<g transform="translate(540,620) rotate(${must ? -6 : 6}) scale(${k.toFixed(3)})"><rect x="-250" y="-70" width="500" height="140" rx="26" fill="${must ? '#2d9a4b' : '#d62828'}" stroke="#fff" stroke-width="10"/><text y="22" text-anchor="middle" font-family="Inter" font-weight="900" font-size="74" fill="#fff">${must ? '✅ MUST' : '❌ MUST NOT'}</text></g>`; }
