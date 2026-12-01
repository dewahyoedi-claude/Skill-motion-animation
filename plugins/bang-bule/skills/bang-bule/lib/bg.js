// green coffee-plantation backgrounds (shared by all coffee scenes)
function cBranch(x, y, sc, rot, f, seed = 1) {
  const R = rng(seed); let s = `<path d="M0,0 Q120,-30 260,-10 Q360,0 440,-40" stroke="#5d4037" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < 7; i++) { const t = .1 + i * .13, px = t * 440, py = -10 - Math.sin(t * 3) * 20, sw = Math.sin(f * .05 + i + seed) * 4;
    for (const d of [-1, 1]) s += `<g transform="translate(${n1(px)},${n1(py)}) rotate(${n1(d * (55 + R() * 15) + sw)})"><path d="M0,0 Q22,-34 0,-96 Q-22,-34 0,0Z" fill="${d < 0 ? '#2e7d32' : '#1b5e20'}" stroke="#0f2e12" stroke-width="5"/><path d="M0,-6 L0,-86" stroke="#66bb6a" stroke-width="3" opacity=".7"/></g>`;
    if (i % 2 === 1) for (let k = 0; k < 4; k++) s += `<circle cx="${n1(px + (k - 1.5) * 13)}" cy="${n1(py + 10 + (k % 2) * 10)}" r="11" fill="${k === 3 ? '#7cb342' : '#c62828'}" stroke="#0f2e12" stroke-width="4"/><circle cx="${n1(px + (k - 1.5) * 13 - 3)}" cy="${n1(py + 6 + (k % 2) * 10)}" r="3" fill="#fff" opacity=".6"/>`; }
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})">${s}</g>`;
}
function cBush(x, y, sc, f, seed) { const R = rng(seed); let s = `<ellipse cx="0" cy="0" rx="150" ry="120" fill="#2e7d32" stroke="#0f2e12" stroke-width="8"/>`; for (let i = 0; i < 14; i++) { const a = R() * 6.28, r = R() * 110; s += `<ellipse cx="${n1(Math.cos(a) * r)}" cy="${n1(Math.sin(a) * r * .7)}" rx="22" ry="12" fill="${R() > .5 ? '#43a047' : '#1b5e20'}" transform="rotate(${n1(R() * 180)} ${n1(Math.cos(a) * r)} ${n1(Math.sin(a) * r * .7)})"/>`; if (i % 3 === 0) s += `<circle cx="${n1(Math.cos(a) * r * .8)}" cy="${n1(Math.sin(a) * r * .6)}" r="9" fill="#c62828" stroke="#0f2e12" stroke-width="3"/>`; } return `<g transform="translate(${x},${y}) scale(${sc})">${s}</g>`; }
function plantationBG(f, tint = 0) {
  let s = `<defs><linearGradient id="gPlant" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9f2d0"/><stop offset=".5" stop-color="#a5d6a7"/><stop offset="1" stop-color="#2e7d32"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#gPlant)"/>`;
  s += `<path d="M-40,1060 Q260,900 560,1000 T1120,940 L1120,1960 L-40,1960Z" fill="#81c784" stroke="#0f2e12" stroke-width="7"/><path d="M-40,1260 Q300,1120 620,1220 T1120,1170 L1120,1960 L-40,1960Z" fill="#4caf50" stroke="#0f2e12" stroke-width="7"/>`;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) s += cBush(i * 170 - 20 + (r % 2) * 80, 1150 + r * 130, .32 + r * .1, f, i + r * 10);
  s += `<path d="M-40,1560 Q540,1480 1120,1560 L1120,1960 L-40,1960Z" fill="#33691e" stroke="#0f2e12" stroke-width="8"/>`;
  return s;
}
const frameBranches = f => cBranch(-60, 160, 1.0, 20, f, 3) + cBranch(1140, 120, 1.0, 160, f, 7) + cBranch(-40, 1880, .9, -25, f, 11) + cBranch(1120, 1900, .9, -155, f, 13);
// extra flags for the coffee story (falls back to race.js flag())
const _flagC = flag;
flag = function (code, w = 90, h = 60) {
  const r = (x, y, ww, hh, c) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(ww)}" height="${n1(hh)}" fill="${c}"/>`;
  const star = (cx, cy, R, c) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * .42 : R; d += (i ? 'L' : 'M') + n1(cx + Math.cos(a) * rr) + ',' + n1(cy + Math.sin(a) * rr); } return `<path d="${d}Z" fill="${c}"/>`; };
  let s = null;
  if (code === 'et') s = r(0, 0, w, h / 3, '#078930') + r(0, h / 3, w, h / 3, '#fcdd09') + r(0, 2 * h / 3, w, h / 3, '#da121a') + `<circle cx="${w / 2}" cy="${h / 2}" r="${n1(h * .26)}" fill="#0f47af"/>` + star(w / 2, h / 2, h * .17, '#fcdd09');
  if (code === 'ye') s = r(0, 0, w, h / 3, '#ce1126') + r(0, h / 3, w, h / 3, '#fff') + r(0, 2 * h / 3, w, h / 3, '#000');
  if (code === 'tr') s = r(0, 0, w, h, '#e30a17') + `<circle cx="${n1(w * .38)}" cy="${h / 2}" r="${n1(h * .25)}" fill="#fff"/><circle cx="${n1(w * .42)}" cy="${h / 2}" r="${n1(h * .2)}" fill="#e30a17"/>` + star(w * .55, h / 2, h * .12, '#fff');
  if (code === 'nl') s = r(0, 0, w, h / 3, '#ae1c28') + r(0, h / 3, w, h / 3, '#fff') + r(0, 2 * h / 3, w, h / 3, '#21468b');
  if (code === 'br') s = r(0, 0, w, h, '#009c3b') + `<path d="M${n1(w * .08)},${h / 2} L${w / 2},${n1(h * .1)} L${n1(w * .92)},${h / 2} L${w / 2},${n1(h * .9)}Z" fill="#ffdf00"/><circle cx="${w / 2}" cy="${h / 2}" r="${n1(h * .22)}" fill="#002776"/><path d="M${n1(w / 2 - h * .22)},${n1(h * .47)} Q${w / 2},${n1(h * .4)} ${n1(w / 2 + h * .22)},${n1(h * .53)}" stroke="#fff" stroke-width="${n1(h * .04)}" fill="none"/>`;
  if (s === null) return _flagC(code, w, h);
  const id = uid();
  return `<clipPath id="${id}"><rect width="${w}" height="${h}" rx="${n1(h * .12)}"/></clipPath><g clip-path="url(#${id})">${s}</g><rect width="${w}" height="${h}" rx="${n1(h * .12)}" fill="none" stroke="#141018" stroke-width="${n1(Math.max(3, h * .07))}"/>`;
};
// big waving flag watermark (cloth-like sine wave built from vertical strips)
function wavingFlag(code, x0, y0, w, h, f, op) {
  const N = 28, sw = w / N, inner = flag(code, w, h).replace(/<rect width="[\d.]+" height="[\d.]+" rx="[\d.]+" fill="none"[^>]*\/>/, '');
  const fid = uid(); let s = `<defs><g id="${fid}">${inner}</g></defs>`;
  for (let i = 0; i < N; i++) { const ph = i * .32 - f * .14, dy = Math.sin(ph) * 26 * (0.3 + i / N), cid = uid(), shade = Math.cos(ph);
    s += `<clipPath id="${cid}"><rect x="${n1(i * sw - .6)}" y="-10" width="${n1(sw + 1.2)}" height="${n1(h + 20)}"/></clipPath><g clip-path="url(#${cid})" transform="translate(0,${n1(dy)})"><use href="#${fid}"/><rect x="${n1(i * sw - .6)}" y="0" width="${n1(sw + 1.2)}" height="${h}" fill="${shade > 0 ? '#fff' : '#000'}" opacity="${n1(Math.abs(shade) * .14)}"/></g>`; }
  return `<g transform="translate(${x0},${y0})" opacity="${op}"><path d="M-14,-20 V${n1(h + 520)}" stroke="#5d4037" stroke-width="16" stroke-linecap="round" opacity=".9"/>${s}</g>`;
}
function flagWatermark(codes, f, op = .3) {
  if (codes.length > 1) return wavingFlag(codes[0], 90, 300, 430, 287, f, op) + wavingFlag(codes[1], 560, 470, 430, 287, f + 9, op);
  return wavingFlag(codes[0], 150, 340, 780, 520, f, op);
}
function plantationBGFlag(f, codes) {
  const full = plantationBG(f), cut = full.indexOf('<path d="M-40,1060');
  return full.slice(0, cut) + flagWatermark(codes, f) + full.slice(cut);
}
