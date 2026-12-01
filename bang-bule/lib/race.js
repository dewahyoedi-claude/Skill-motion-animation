// "How long can ONE iPhone last?" — 15-country race, 1080x1920 @30fps. Uses engine.js (E, clamp, lerp, n1, caption, confetti, sparkle, rays, rng, uid, DEFS).
const popR = (f, t0, d = 8) => E.back(clamp((f - t0) / d));
const atR = (x, y, sc, inner) => `<g transform="translate(${n1(x)},${n1(y)}) scale(${(+sc).toFixed(3)})">${inner}</g>`;
const txt = (x, y, t, size, col = '#fff', anchor = 'middle', sw = .16) => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor}" font-family="Inter" font-weight="900" font-size="${size}" fill="${col}" stroke="#141018" stroke-width="${n1(size * sw)}" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
// ---------------------------------------------------------- data
const C15 = [ // code, name, city, days, jersey colours [main, accent]
  ['in', 'India', 'New Delhi', 54.4, '#ff9933', '#138808'], ['vn', 'Vietnam', 'Hanoi', 47.9, '#da251d', '#ffcd00'], ['id', 'Indonesia', 'Jakarta', 40.8, '#e8202a', '#ffffff'],
  ['kh', 'Cambodia', 'Phnom Penh', 40.4, '#032ea1', '#e00025'], ['ph', 'Philippines', 'Manila', 38.6, '#0038a8', '#ce1126'], ['my', 'Malaysia', 'Kuala Lumpur', 33.9, '#cc0001', '#010066'],
  ['th', 'Thailand', 'Bangkok', 26.6, '#2d2a4a', '#a51931'], ['pt', 'Portugal', 'Lisbon', 20.3, '#006600', '#ff0000'], ['de', 'Germany', 'Berlin', 14.5, '#000000', '#dd0000'],
  ['sg', 'Singapore', 'Singapore', 14.4, '#ef3340', '#ffffff'], ['es', 'Spain', 'Madrid', 14.3, '#aa151b', '#f1bf00'], ['it', 'Italy', 'Rome', 13.3, '#009246', '#ce2b37'],
  ['fr', 'France', 'Paris', 9.0, '#002395', '#ed2939'], ['gb', 'UK', 'London', 8.8, '#012169', '#c8102e'], ['ch', 'Switzerland', 'Zurich', 6.7, '#d52b1e', '#ffffff'],
];
const BY = Object.fromEntries(C15.map(c => [c[0], c]));
function flag(code, w = 90, h = 60) {
  const r = (x, y, ww, hh, c) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(ww)}" height="${n1(hh)}" fill="${c}"/>`;
  const star = (cx, cy, R, c) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * .42 : R; d += (i ? 'L' : 'M') + n1(cx + Math.cos(a) * rr) + ',' + n1(cy + Math.sin(a) * rr); } return `<path d="${d}Z" fill="${c}"/>`; };
  let s = '';
  switch (code) {
    case 'in': s = r(0, 0, w, h / 3, '#ff9933') + r(0, h / 3, w, h / 3, '#fff') + r(0, 2 * h / 3, w, h / 3, '#138808') + `<circle cx="${w / 2}" cy="${h / 2}" r="${n1(h * .13)}" fill="none" stroke="#000080" stroke-width="${n1(h * .04)}"/>`; break;
    case 'vn': s = r(0, 0, w, h, '#da251d') + star(w / 2, h / 2, h * .3, '#ffcd00'); break;
    case 'id': s = r(0, 0, w, h / 2, '#e8202a') + r(0, h / 2, w, h / 2, '#fff'); break;
    case 'kh': s = r(0, 0, w, h, '#032ea1') + r(0, h / 4, w, h / 2, '#e00025') + `<path d="M${n1(w * .32)},${n1(h * .66)} L${n1(w * .68)},${n1(h * .66)} L${n1(w * .64)},${n1(h * .5)} L${n1(w * .58)},${n1(h * .5)} L${n1(w * .56)},${n1(h * .36)} L${n1(w * .5)},${n1(h * .3)} L${n1(w * .44)},${n1(h * .36)} L${n1(w * .42)},${n1(h * .5)} L${n1(w * .36)},${n1(h * .5)}Z" fill="#fff"/>`; break;
    case 'ph': s = r(0, 0, w, h / 2, '#0038a8') + r(0, h / 2, w, h / 2, '#ce1126') + `<path d="M0,0 L${n1(w * .45)},${h / 2} L0,${h}Z" fill="#fff"/><circle cx="${n1(w * .15)}" cy="${h / 2}" r="${n1(h * .1)}" fill="#fcd116"/>`; break;
    case 'my': for (let i = 0; i < 7; i++) s += r(0, i * h / 7, w, h / 7, i % 2 ? '#fff' : '#cc0001'); s += r(0, 0, w * .5, h * 4 / 7, '#010066') + `<circle cx="${n1(w * .2)}" cy="${n1(h * .29)}" r="${n1(h * .17)}" fill="#ffcc00"/><circle cx="${n1(w * .245)}" cy="${n1(h * .29)}" r="${n1(h * .14)}" fill="#010066"/>` + star(w * .37, h * .29, h * .1, '#ffcc00'); break;
    case 'th': s = r(0, 0, w, h, '#a51931') + r(0, h / 6, w, 4 * h / 6, '#f4f5f8') + r(0, h / 3, w, h / 3, '#2d2a4a'); break;
    case 'sg': s = r(0, 0, w, h / 2, '#ef3340') + r(0, h / 2, w, h / 2, '#fff') + `<circle cx="${n1(w * .2)}" cy="${n1(h * .25)}" r="${n1(h * .15)}" fill="#fff"/><circle cx="${n1(w * .25)}" cy="${n1(h * .25)}" r="${n1(h * .14)}" fill="#ef3340"/>${[0, 1, 2, 3, 4].map(i => star(w * .33 + Math.cos(i * 1.256 - 1.57) * h * .09, h * .25 + Math.sin(i * 1.256 - 1.57) * h * .09, h * .035, '#fff')).join('')}`; break;
    case 'pt': s = r(0, 0, w * .4, h, '#006600') + r(w * .4, 0, w * .6, h, '#ff0000') + `<circle cx="${n1(w * .4)}" cy="${h / 2}" r="${n1(h * .2)}" fill="#ffe900" stroke="#141018" stroke-width="1"/>`; break;
    case 'de': s = r(0, 0, w, h / 3, '#000') + r(0, h / 3, w, h / 3, '#dd0000') + r(0, 2 * h / 3, w, h / 3, '#ffce00'); break;
    case 'es': s = r(0, 0, w, h, '#aa151b') + r(0, h / 4, w, h / 2, '#f1bf00'); break;
    case 'it': s = r(0, 0, w / 3, h, '#009246') + r(w / 3, 0, w / 3, h, '#fff') + r(2 * w / 3, 0, w / 3, h, '#ce2b37'); break;
    case 'fr': s = r(0, 0, w / 3, h, '#002395') + r(w / 3, 0, w / 3, h, '#fff') + r(2 * w / 3, 0, w / 3, h, '#ed2939'); break;
    case 'gb': s = r(0, 0, w, h, '#012169') + `<path d="M0,0 L${w},${h} M${w},0 L0,${h}" stroke="#fff" stroke-width="${n1(h * .2)}"/><path d="M0,0 L${w},${h} M${w},0 L0,${h}" stroke="#c8102e" stroke-width="${n1(h * .07)}"/><path d="M${w / 2},0 V${h} M0,${h / 2} H${w}" stroke="#fff" stroke-width="${n1(h * .33)}"/><path d="M${w / 2},0 V${h} M0,${h / 2} H${w}" stroke="#c8102e" stroke-width="${n1(h * .2)}"/>`; break;
    case 'ch': s = r(0, 0, w, h, '#d52b1e') + r(w / 2 - h * .1, h * .2, h * .2, h * .6, '#fff') + r(w / 2 - h * .3, h * .4, h * .6, h * .2, '#fff'); break;
  }
  const id = uid();
  return `<clipPath id="${id}"><rect width="${w}" height="${h}" rx="${n1(h * .12)}"/></clipPath><g clip-path="url(#${id})">${s}</g><rect width="${w}" height="${h}" rx="${n1(h * .12)}" fill="none" stroke="#141018" stroke-width="${n1(Math.max(3, h * .07))}"/>`;
}
// ---------------------------------------------------------- runner avatar (feet at 0,0; ~110 units tall)
function runner(code, f, mode = 'run', sc = 1, extra = {}) {
  const c = BY[code], OL = '#141018', skin = '#e3a77c';
  const ph = f * .55 + code.charCodeAt(0);
  let s = '';
  const jid = uid();
  const torso = 'M-17,-80 Q-18,-86 -10,-87 L10,-87 Q18,-86 17,-80 L16,-44 L-16,-44Z';
  const jersey = `<clipPath id="${jid}"><path d="${torso}"/></clipPath><path d="${torso}" fill="#fff" stroke="${OL}" stroke-width="7" paint-order="stroke"/><g clip-path="url(#${jid})"><g transform="translate(-19,-88)">${flag(code, 38, 46).replace(/<rect width="38" height="46"[^>]*fill="none"[^>]*\/>/, '')}</g></g><path d="${torso}" fill="url(#gShade)"/>`;
  const limb = (pts, w, col) => `<path d="M${pts.map(P).join('L')}" stroke="${OL}" stroke-width="${w + 7}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${pts.map(P).join('L')}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shorts = c[5] === '#ffffff' ? '#141018' : c[5];
  let body = '', lean = 0, headY = -102, face = 'run';
  if (mode === 'run' || mode === 'win') {
    const a = Math.sin(ph), b = Math.sin(ph + Math.PI);
    const leg = (s1) => { const th = s1 * .7, hip = [0, -44], knee = [hip[0] + Math.sin(th) * 22, hip[1] + Math.cos(th) * 22], ft = [knee[0] + Math.sin(th - .9 - Math.max(0, -s1) * .8) * 22, knee[1] + Math.cos(th - .9 - Math.max(0, -s1) * .8) * 22]; return [hip, knee, ft]; };
    const arm = (s1, d) => { const sh = [d * 13, -80], el = [sh[0] + Math.sin(-s1 * .8) * 16, sh[1] + 15], hd = [el[0] + 12, el[1] - 4 - s1 * 6]; return [sh, el, hd]; };
    const bounce = Math.abs(Math.sin(ph)) * -5;
    body = `<g transform="translate(0,${n1(bounce)}) rotate(8)">${limb(arm(b, -1), 8, skin)}${limb(leg(b), 10, skin)}${limb(leg(a), 10, skin)}<path d="M-16,-50 L16,-50 L17,-34 L2,-34 L0,-40 L-2,-34 L-17,-34Z" fill="${shorts}" stroke="${OL}" stroke-width="6" paint-order="stroke"/>${jersey}${limb(arm(a, 1), 8, skin)}`;
    face = mode === 'win' ? 'win' : 'run';
  } else if (mode === 'sit') { // out of money: sitting, panting
    body = `<g transform="translate(0,0)">${limb([[0, -26], [24, -24], [44, -6]], 10, skin)}${limb([[0, -26], [30, -20], [46, -2]], 10, skin)}<path d="M-14,-34 L14,-34 L14,-20 L-14,-20Z" fill="${shorts}" stroke="${OL}" stroke-width="6" paint-order="stroke"/><g transform="translate(0,46) rotate(-14)">${jersey}</g>${limb([[-8, -54], [-22, -30], [-24, -12]], 8, skin)}`;
    headY = -60; face = 'tired';
  } else if (mode === 'stand' || mode === 'wave' || mode === 'cheer' || mode === 'sad') {
    const arms = mode === 'cheer' ? [[[-13, -80], [-28, -98], [-32, -120]], [[13, -80], [28, -98], [32, -120]]]
      : mode === 'wave' ? [[[-13, -80], [-20, -60], [-18, -44]], [[13, -80], [30, -96], [30 + Math.sin(f * .5) * 8, -118]]]
      : [[[-13, -80], [-20, -60], [-18, -44]], [[13, -80], [20, -60], [18, -44]]];
    body = `<g>${limb([[-7, -44], [-8, -22], [-9, 0]], 10, skin)}${limb([[7, -44], [8, -22], [9, 0]], 10, skin)}<path d="M-16,-50 L16,-50 L17,-34 L2,-34 L0,-40 L-2,-34 L-17,-34Z" fill="${shorts}" stroke="${OL}" stroke-width="6" paint-order="stroke"/>${jersey}${limb(arms[0], 8, skin)}${limb(arms[1], 8, skin)}`;
    face = mode === 'sad' ? 'tired' : 'win';
  }
  const ex = { win: `<path d="M-8,-${-headY - 96} q8,8 16,0" stroke="${OL}" stroke-width="3.5" fill="#fff"/>`, run: '', tired: '' };
  let head = `<circle cx="0" cy="${headY}" r="17" fill="${skin}" stroke="${OL}" stroke-width="7" paint-order="stroke"/><path d="M-17,${headY - 2} Q-16,${headY - 20} 0,${headY - 20} Q16,${headY - 20} 17,${headY - 2} Q8,${headY - 10} -17,${headY - 2}Z" fill="#3b2a20"/><path d="M-17,${headY - 6} Q0,${headY - 14} 17,${headY - 6}" stroke="${c[4] === '#000000' ? '#dd0000' : c[4]}" stroke-width="6" fill="none"/>`;
  if (face === 'tired') head += `<path d="M-9,${headY + 1} l6,2 M3,${headY + 3} l6,-2" stroke="${OL}" stroke-width="3"/><ellipse cx="0" cy="${headY + 9}" rx="5" ry="6" fill="#7a2420" stroke="${OL}" stroke-width="2.5"/><path d="M18,${headY - 10} q5,8 0,12 q-5,-4 0,-12Z" fill="#9fe3ff" stroke="${OL}" stroke-width="2"/>`;
  else if (face === 'win') head += `<path d="M-10,${headY} q4,-5 8,0 M2,${headY} q4,-5 8,0" stroke="${OL}" stroke-width="3" fill="none"/><path d="M-8,${headY + 6} q8,9 16,0Z" fill="#7a2420" stroke="${OL}" stroke-width="2.5"/>`;
  else head += `<circle cx="-5" cy="${headY - 1}" r="2.6" fill="${OL}"/><circle cx="6" cy="${headY - 1}" r="2.6" fill="${OL}"/><path d="M-4,${headY + 7} q5,4 10,0" stroke="${OL}" stroke-width="3" fill="none"/>`;
  s = body + (mode === 'run' || mode === 'win' ? `<g transform="translate(4,0)">${head}</g></g>` : head + `</g>`);
  return `<g transform="scale(${sc})">${s}</g>`;
}
// ---------------------------------------------------------- scene backgrounds
function stadiumBG(f) {
  let s = `<defs><linearGradient id="gStad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a6b"/><stop offset=".45" stop-color="#3a56c5"/><stop offset="1" stop-color="#1b2a6b"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#gStad)"/>`;
  for (let i = 0; i < 6; i++) { const x = 90 + i * 180, on = (Math.floor(f / 7) + i) % 3; s += `<circle cx="${x}" cy="120" r="${on ? 34 : 26}" fill="#fffbe0" opacity="${on ? .9 : .5}"/><path d="M${x},120 L${x - 120},620 L${x + 120},620Z" fill="#fffbe0" opacity=".045"/>`; }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) { const R = rng(i * 7 + r * 101); const b = Math.sin(f * .4 + i + r) * 3; s += `<circle cx="${n1(i * 43 + (r % 2) * 20)}" cy="${n1(170 + r * 26 + b)}" r="11" fill="${['#ff9f1c', '#e63946', '#4cc9f0', '#ffd166', '#06d6a0'][Math.floor(R() * 5)]}" opacity=".55"/>`; }
  return s;
}
// ---------------------------------------------------------- SCENE H: hook (307)
function iphone(f) { return `<g><rect x="-150" y="-300" width="300" height="600" rx="56" fill="#3a3d46" stroke="#141018" stroke-width="12"/><rect x="-132" y="-282" width="264" height="564" rx="44" fill="url(#gScr)"/><defs><linearGradient id="gScr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a5b"/><stop offset=".5" stop-color="#c04ee0"/><stop offset="1" stop-color="#3a56c5"/></linearGradient></defs><rect x="-40" y="-268" width="80" height="22" rx="11" fill="#141018"/><text y="-150" text-anchor="middle" font-family="Inter" font-weight="900" font-size="64" fill="#fff">9:41</text><path d="M-110,-300 L-70,-300 L-150,-200 L-150,-240Z" fill="#fff" opacity=".18"/></g>`; }
function iphoneBack() { return `<g><rect x="-150" y="-300" width="300" height="600" rx="56" fill="#d9c8ad" stroke="#141018" stroke-width="12"/><rect x="-126" y="-276" width="150" height="160" rx="36" fill="#bfae92" stroke="#141018" stroke-width="7"/>${[[-82, -230], [-82, -160], [-20, -195]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="27" fill="#2b2d42" stroke="#141018" stroke-width="7"/><circle cx="${x}" cy="${y}" r="12" fill="#4a4e69"/><circle cx="${x - 6}" cy="${y - 6}" r="4" fill="#fff" opacity=".7"/>`).join('')}<path d="M-10,40 q20,-40 40,0 q-20,30 -40,0Z" fill="#a69479"/></g>`; }
function bedIcon() { return `<rect x="-80" y="-20" width="160" height="50" rx="8" fill="#4cc9f0" stroke="#141018" stroke-width="7"/><rect x="-80" y="-56" width="60" height="40" rx="12" fill="#fff" stroke="#141018" stroke-width="7"/><path d="M-80,30 V60 M80,30 V60" stroke="#141018" stroke-width="9"/>`; }
function bowlIcon() { return `<path d="M-80,-10 Q-76,60 0,62 Q76,60 80,-10Z" fill="#fff" stroke="#141018" stroke-width="7"/><ellipse cx="0" cy="-10" rx="80" ry="20" fill="#f6c453" stroke="#141018" stroke-width="7"/><path d="M-40,-14 q20,-10 40,0 q20,10 40,0" stroke="#e9a23b" stroke-width="6" fill="none"/><path d="M20,-70 L60,-10 M40,-76 L70,-14" stroke="#7a4a24" stroke-width="7" stroke-linecap="round"/>${[0, 1].map(i => `<path d="M${-30 + i * 30},-40 q-8,-14 0,-28" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/>`).join('')}`; }
function busIcon() { return `<rect x="-90" y="-60" width="180" height="110" rx="20" fill="#ffd166" stroke="#141018" stroke-width="7"/><rect x="-74" y="-46" width="148" height="44" rx="8" fill="#cfe8ff" stroke="#141018" stroke-width="5"/><circle cx="-50" cy="56" r="18" fill="#333" stroke="#141018" stroke-width="5"/><circle cx="50" cy="56" r="18" fill="#333" stroke="#141018" stroke-width="5"/><rect x="-80" y="14" width="30" height="14" rx="4" fill="#fff"/><rect x="50" y="14" width="30" height="14" rx="4" fill="#fff"/>`; }
function sHookR(f) {
  let s = `<rect width="1080" height="1920" fill="#ffd23f"/>${rays(540, 900, '#fff1a8', .6, f * .3, 20)}`;
  // phone drop + bounce, then flips to the back
  const drop = f < 4 ? -800 : f < 22 ? -800 + 800 * E.in(clamp((f - 4) / 18)) : -Math.abs(Math.sin((f - 22) * .35)) * 60 * Math.exp(-(f - 22) / 12);
  const phoneOut = f >= 130 ? E.in(clamp((f - 130) / 12)) : 0;
  const flip = f >= 50 ? Math.cos(Math.min(Math.PI, (f - 50) / 10 * Math.PI)) : 1;
  if (phoneOut < 1) s += atR(540, 900 + drop - phoneOut * 200, 1 - phoneOut * .6, `<g transform="scale(${Math.abs(flip).toFixed(3)},1) rotate(${n1(Math.sin(f * .06) * 4)})">${flip >= 0 ? iphone(f) : iphoneBack()}</g>`);
  if (f >= 82 && f < 140) { const sc = popR(f, 82) * (1 - phoneOut); s += atR(720, 640, sc, `<g transform="rotate(-10)"><path d="M-170,-70 L130,-70 L190,0 L130,70 L-170,70Z" fill="#2fbf71" stroke="#141018" stroke-width="10" stroke-linejoin="round"/><circle cx="130" cy="0" r="14" fill="#fff" stroke="#141018" stroke-width="5"/><text x="-20" y="26" text-anchor="middle" font-family="Inter" font-weight="900" font-size="78" fill="#fff">$1,199</text></g>`); }
  // icons: motel + food + transport
  const icons = [[136, 210, bedIcon(), 'Cheapest motel'], [172, 540, bowlIcon(), 'Basic food'], [198, 870, busIcon(), 'Transport']];
  if (f >= 136 && f < 236) for (const [t0, x, ic, lb] of icons) if (f >= t0) s += atR(x, 1020, popR(f, t0) * clamp((236 - f) / 6), `<circle r="140" fill="#fff" stroke="#141018" stroke-width="10"/>${ic}<g transform="translate(0,200)">${txt(0, 0, lb, 44, '#fff')}</g>`);
  if (f >= 136 && f < 236) { for (const [i, sym] of [[0, '+'], [1, '+']]) s += txt(375 + i * 330, 1040, sym, 90, '#fff'); }
  // 15 flags fly in
  if (f >= 240) { C15.forEach((c, i) => { const col = i % 5, row = Math.floor(i / 5), t0 = 240 + i * 2, k = popR(f, t0, 10); const x = 150 + col * 195, y = 900 + row * 190; s += atR(x, y, k, `<g transform="translate(-75,-50)">${flag(c[0], 150, 100)}</g>`); }); }
  s += caption(f, 6, 130, ['1 iPhone 18 Pro', '= *$1,199*'], { size: 100, y: 330 });
  s += caption(f, 130, 238, ['How long can you', '*LIVE* on it?'], { size: 96, y: 330 });
  s += caption(f, 240, 308, ['*15 countries*', 'Let\'s race! 🏁'], { size: 100, y: 330 });
  return s;
}
// ---------------------------------------------------------- SCENE R: the race (730)
const ORDER0 = ['sg', 'vn', 'ch', 'id', 'fr', 'my', 'de', 'in', 'pt', 'ph', 'gb', 'th', 'es', 'kh', 'it'];
const FINAL = [...C15].sort((a, b) => b[3] - a[3]).map(c => c[0]);
const KN = [[0, 0], [1.5, 6.7], [3.98, 9.0], [5.4, 13.3], [6.1, 14.3], [6.6, 14.4], [7.3, 14.5], [9.15, 20.3], [10.86, 26.6], [12.73, 33.9], [14.0, 38.6], [14.8, 40.4], [15.5, 40.8], [17.6, 47.9], [19.31, 54.4]];
const RACE_VO = 56; // local frame where the race narration starts (GO)
function dayAt(t) { if (t <= 0) return 0; for (let i = 1; i < KN.length; i++) if (t < KN[i][0]) { const [t0, d0] = KN[i - 1], [t1, d1] = KN[i]; return lerp(d0, d1, (t - t0) / (t1 - t0)); } return 54.4; }
const outT = code => { const d = BY[code][3]; for (let i = 1; i < KN.length; i++) if (Math.abs(KN[i][1] - d) < .05) return KN[i][0]; return 99; };
const LANE_Y0 = 640, LANE_H = 78, X0 = 140, XW = 850;
function sRace(f) {
  let s = stadiumBG(f);
  const t = (f - RACE_VO) / 30, day = dayAt(t);
  const sortK = f >= RACE_VO + 19.6 * 30 ? E.io(clamp((f - (RACE_VO + 19.6 * 30)) / 24)) : 0;
  // track
  s += `<rect x="0" y="${LANE_Y0 - 14}" width="1080" height="${15 * LANE_H + 28}" fill="#b5522c"/>`;
  for (let i = 0; i < 15; i++) s += `<rect x="0" y="${LANE_Y0 + i * LANE_H}" width="1080" height="${LANE_H}" fill="${i % 2 ? '#c0603a' : '#b5522c'}"/><path d="M0,${LANE_Y0 + i * LANE_H} H1080" stroke="#fff" stroke-width="3" opacity=".6"/>`;
  const fx = X0 + 54.4 / 55 * XW + 18;
  for (let k = 0; k < 30; k++) s += `<rect x="${n1(fx + (k % 2) * 12)}" y="${LANE_Y0 + k * (15 * LANE_H / 30)}" width="12" height="${n1(15 * LANE_H / 30)}" fill="${k % 2 ? '#fff' : '#141018'}"/>`;
  s += `<path d="M${X0},${LANE_Y0} V${LANE_Y0 + 15 * LANE_H}" stroke="#fff" stroke-width="8"/>`;
  // lanes
  const rows = [];
  for (const c of C15) {
    const code = c[0], i0 = ORDER0.indexOf(code), i1 = FINAL.indexOf(code), lane = lerp(i0, i1, sortK);
    const y = LANE_Y0 + lane * LANE_H, d = Math.min(day, c[3]), out = day >= c[3] - 1e-6 && f > RACE_VO, ot = outT(code);
    const bx = X0 + d / 55 * XW;
    let r = `<rect x="${X0}" y="${n1(y + 14)}" width="${n1(Math.max(0, bx - X0))}" height="${LANE_H - 28}" rx="10" fill="${c[4] === '#000000' ? '#dd0000' : c[4]}" opacity="${out ? .55 : .9}" stroke="#141018" stroke-width="4"/>`;
    r += `<g transform="translate(18,${n1(y + 12)})">${flag(code, 84, 54)}</g>`;
    const isWin = code === 'in' && out;
    r += `<g transform="translate(${n1(bx + 30)},${n1(y + LANE_H - 6)})">${runner(code, f, f < RACE_VO ? 'stand' : isWin ? 'cheer' : out ? 'sit' : 'run', .62)}</g>`;
    if (out) { const tsec = (f - RACE_VO) / 30 - ot, k = popR(tsec * 30, 0, 7);
      r += `<g transform="translate(${n1(Math.min(bx + 140, 1010))},${n1(y + LANE_H / 2 + 12)}) scale(${k.toFixed(3)})">${txt(0, 0, `${Math.round(c[3])}d`, 40, isWin ? '#ffd166' : '#fff')}</g>`;
      if (!isWin && tsec < 1.6) r += `<g transform="translate(${n1(bx - 40)},${n1(y + LANE_H / 2)}) rotate(-12) scale(${(k * 1.0).toFixed(3)})" opacity="${n1(clamp((1.6 - tsec) / .4))}"><rect x="-74" y="-30" width="148" height="60" rx="10" fill="#ff2d3a" stroke="#fff" stroke-width="6"/><text y="15" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" fill="#fff">OUT!</text></g>`; }
    rows.push(r);
  }
  s += rows.join('');
  // header: day counter + latest knockout
  s += `<rect x="40" y="300" width="1000" height="290" rx="40" fill="#141018" opacity=".55"/>`;
  s += txt(540, 400, '💵 $1,199 RACE', 56, '#ffd166');
  s += txt(540, 530, `DAY ${Math.floor(day)}`, 130, '#fff');
  // last knockout banner
  let last = null; for (const c of C15) { const ot = outT(c[0]); if (t >= ot && (!last || ot > outT(last[0]))) last = c; }
  if (last && last[0] !== 'in') { const tsec = t - outT(last[0]); if (tsec < 1.6) s += `<g opacity="${n1(clamp((1.6 - tsec) / .3))}">${txt(540, 615, `${last[1].toUpperCase()} OUT · ${Math.round(last[3])} days`, 40, '#ff6b6b')}</g>`; }
  // countdown
  if (f < RACE_VO + 8) { const n = f < 18 ? '3' : f < 36 ? '2' : f < 54 ? '1' : 'GO!'; const lt = n === 'GO!' ? f - 54 : f % 18; const k = popR(lt, 0, 6);
    s += `<g transform="translate(540,1200) scale(${k.toFixed(3)})" opacity="${n1(n === 'GO!' ? clamp((RACE_VO + 8 - f) / 6) : 1)}">${txt(0, 90, n, n === 'GO!' ? 300 : 360, n === 'GO!' ? '#2fbf71' : '#ffd166', 'middle', .1)}</g>`; }
  // finish
  if (t >= 19.31) { const k = popR((t - 19.31) * 30, 0, 9); s += confetti(f, Math.round(RACE_VO + 19.31 * 30)).replace(/#e8202a/g, '#ff9933').replace(/#ffffff/g, '#138808');
    s += `<g transform="translate(540,1500) scale(${k.toFixed(3)})"><rect x="-430" y="-110" width="860" height="220" rx="40" fill="#ffd166" stroke="#141018" stroke-width="12"/><text y="-12" text-anchor="middle" font-family="Inter" font-weight="900" font-size="74" fill="#141018">🏆 INDIA WINS!</text><text y="70" text-anchor="middle" font-family="Inter" font-weight="900" font-size="62" fill="#c0392b">54 DAYS</text></g>`; }
  return s;
}
// ---------------------------------------------------------- SCENE P: podium (60)
function podium(f) {
  let s = stadiumBG(f + 900);
  const blocks = [['vn', 250, 1500, '2', '#c0c0c0', 48], ['in', 540, 1380, '1', '#ffd166', 54], ['id', 830, 1560, '3', '#cd7f32', 41]];
  for (const [code, x, top, n, col, d] of blocks) {
    s += `<rect x="${x - 140}" y="${top}" width="280" height="${1920 - top}" fill="${col}" stroke="#141018" stroke-width="10"/>${txt(x, top + 150, n, 140, '#141018', 'middle', .02)}`;
    s += `<g transform="translate(${x},${top})">${runner(code, f, 'cheer', 2.4)}</g>`;
    s += `<g transform="translate(${x},${top - 470}) scale(${popR(f, 6).toFixed(3)})"><g transform="translate(-60,-40)">${flag(code, 120, 80)}</g>${txt(0, 100, `${d} days`, 48, '#fff')}</g>`;
    s += `<g transform="translate(${x},${top - 175})"><path d="M-30,-60 L0,0 L30,-60" stroke="#e63946" stroke-width="10" fill="none"/><circle cx="0" cy="8" r="20" fill="${col}" stroke="#141018" stroke-width="5"/></g>`;
  }
  s += confetti(f, 0);
  s += caption(f, 0, 61, ['🥇 India · 🥈 Vietnam', '🥉 Indonesia'], { size: 76, y: 380 });
  return s;
}
// ---------------------------------------------------------- SCENE W: why they win (236) & L: why they lose (320)
function card(f, t0, x, y, icon, lines, good) {
  if (f < t0) return '';
  const k = popR(f, t0, 9);
  return `<g transform="translate(${x},${y}) scale(${k.toFixed(3)})"><rect x="-470" y="-110" width="940" height="220" rx="36" fill="#fff" stroke="#141018" stroke-width="10"/><circle cx="-360" cy="0" r="86" fill="${good ? '#d8f5e1' : '#ffe0e0'}" stroke="#141018" stroke-width="7"/><g transform="translate(-360,0) scale(.72)">${icon}</g>
   <text x="-240" y="${lines.length > 1 ? -8 : 20}" font-family="Inter" font-weight="900" font-size="58" fill="#141018">${lines[0]}</text>${lines[1] ? `<text x="-240" y="56" font-family="Inter" font-weight="800" font-size="40" fill="${good ? '#1f8a4c' : '#c0392b'}">${lines[1]}</text>` : ''}<text x="420" y="24" text-anchor="end" font-family="Inter" font-weight="900" font-size="70" fill="${good ? '#2fbf71' : '#ff2d3a'}">${good ? '✓' : '✗'}</text></g>`;
}
function scooterIcon() { return `<circle cx="-60" cy="40" r="30" fill="#333" stroke="#141018" stroke-width="7"/><circle cx="60" cy="40" r="30" fill="#333" stroke="#141018" stroke-width="7"/><path d="M-90,20 Q-90,-20 -40,-20 L30,-20 L60,20Z" fill="#2fbf71" stroke="#141018" stroke-width="7"/><path d="M40,-20 L70,-80 M50,-80 L90,-80" stroke="#141018" stroke-width="10" stroke-linecap="round"/>`; }
function hotelIcon() { return `<rect x="-70" y="-90" width="140" height="160" fill="#8ecae6" stroke="#141018" stroke-width="7"/>${[0, 1, 2].map(r => [0, 1].map(c => `<rect x="${-46 + c * 56}" y="${-70 + r * 44}" width="36" height="28" fill="#fff" stroke="#141018" stroke-width="4"/>`).join('')).join('')}<g transform="translate(60,-80) rotate(20)"><rect x="-10" y="-24" width="90" height="48" rx="6" fill="#ff2d3a" stroke="#141018" stroke-width="5"/><text x="35" y="12" text-anchor="middle" font-family="Inter" font-weight="900" font-size="28" fill="#fff">$100+</text></g>`; }
function mealIcon() { return `<ellipse cx="0" cy="20" rx="90" ry="34" fill="#fff" stroke="#141018" stroke-width="7"/><path d="M-30,10 q30,-40 60,0" fill="#e76f51" stroke="#141018" stroke-width="6"/><rect x="40" y="-110" width="70" height="120" fill="#fff" stroke="#141018" stroke-width="6"/>${[0, 1, 2, 3].map(i => `<path d="M52,${-90 + i * 24} H98" stroke="#999" stroke-width="5"/>`).join('')}<text x="75" y="2" text-anchor="middle" font-family="Inter" font-weight="900" font-size="22" fill="#c0392b">$$$</text>`; }
function fxIcon(f) { return `<circle cx="-20" cy="0" r="70" fill="#ffd166" stroke="#141018" stroke-width="7"/><text x="-20" y="22" text-anchor="middle" font-family="Inter" font-weight="900" font-size="58" fill="#141018">CHF</text><path d="M30,-20 L60,0 L30,20Z" fill="#141018"/><g transform="translate(${n1(90 - (f % 20) * 2)},0)"><rect x="-30" y="-20" width="60" height="40" rx="4" fill="#9bd18b" stroke="#141018" stroke-width="5"/><text y="10" text-anchor="middle" font-family="Inter" font-weight="900" font-size="22" fill="#2d6a1f">$</text></g>`; }
function sWin(f) {
  let s = `<rect width="1080" height="1920" fill="#2fbf71"/>${rays(540, 1500, '#5ee08f', .5, f * .3, 18)}`;
  s += txt(540, 330, 'WHY THEY WIN ✅', 92, '#fff');
  [['in', 300], ['vn', 540], ['id', 780]].forEach(([c, x], i) => { s += `<g transform="translate(${x},1880)">${runner(c, f, 'cheer', 2.6)}</g><g transform="translate(${x - 54},1540)">${flag(c, 108, 72)}</g>`; });
  s += card(f, 4 + 2.87 * 30, 540, 620, bowlIcon(), ['Street food', '$1–2 a meal'], true);
  s += card(f, 4 + 4.66 * 30, 540, 880, bedIcon(), ['Rooms ~$10', 'per night'], true);
  s += card(f, 4 + 6.36 * 30, 540, 1140, scooterIcon(), ['Cheap rides', 'ojek, bus, train'], true);
  return s;
}
function sLose(f) {
  let s = `<rect width="1080" height="1920" fill="#c0392b"/>${rays(540, 1500, '#d9534f', .45, -f * .25, 18)}`;
  s += txt(540, 330, 'WHY THEY LOSE ❌', 92, '#fff');
  [['ch', 300], ['gb', 540], ['fr', 780]].forEach(([c, x]) => { s += `<g transform="translate(${x},1880)">${runner(c, f, 'sit', 2.6)}</g><g transform="translate(${x - 54},1560)">${flag(c, 108, 72)}</g>`; });
  const cmp = f >= 4 + 7.61 * 30 + 20;
  s += card(f, 4 + 3.13 * 30, 540, 620, hotelIcon(), ['1 cheap room', '= $100/night'], false);
  s += card(f, 4 + 5.88 * 30, 540, 880, mealIcon(), ['Every meal', 'is pricey'], false);
  s += card(f, 4 + 7.61 * 30, 540, 1140, fxIcon(f), ['Strong currency', 'eats your dollars'], false);
  if (cmp) { const t0 = 4 + 7.61 * 30 + 20, k = popR(f, t0, 10), g = E.out(clamp((f - t0 - 6) / 20));
    s += `<g transform="translate(540,1380) scale(${k.toFixed(3)})"><rect x="-470" y="-110" width="940" height="240" rx="30" fill="#141018" opacity=".85"/>
     <g transform="translate(-440,-80)">${flag('ch', 60, 40)}</g><text x="-365" y="-48" font-family="Inter" font-weight="900" font-size="36" fill="#fff">1 night Zurich</text><rect x="-440" y="-30" width="${n1(880 * g)}" height="40" rx="8" fill="#ff2d3a"/><text x="${n1(-430 + 880 * g)}" y="0" font-family="Inter" font-weight="900" font-size="34" fill="#fff" text-anchor="end">$110</text>
     <g transform="translate(-440,30)">${flag('in', 60, 40)}</g><text x="-365" y="62" font-family="Inter" font-weight="900" font-size="36" fill="#fff">7 nights India</text><rect x="-440" y="80" width="${n1(880 * 63 / 110 * g)}" height="40" rx="8" fill="#2fbf71"/><text x="${n1(-430 + 880 * 63 / 110 * g)}" y="110" font-family="Inter" font-weight="900" font-size="34" fill="#fff" text-anchor="end">$63</text></g>`; }
  return s;
}
// ---------------------------------------------------------- SCENE C: closing (140)
function sClose(f) {
  let s = stadiumBG(f + 400);
  const order = FINAL;
  order.forEach((code, i) => { const row = Math.floor(i / 5), col = i % 5; const x = 140 + col * 200, y = 1480 + row * 150; s += `<g transform="translate(${x},${y}) scale(${popR(f, i, 8).toFixed(3)})">${runner(code, f + i * 3, 'wave', 1.25)}</g>`; });
  const k = popR(f, 4, 10);
  s += `<g transform="translate(540,800) scale(${k.toFixed(3)})"><rect x="-470" y="-300" width="940" height="560" rx="50" fill="#fff" stroke="#141018" stroke-width="12"/><g transform="translate(0,-185)"><path d="M-80,-50 Q-80,-90 -40,-90 L40,-90 Q80,-90 80,-50 L80,10 Q80,50 40,50 L-10,50 L-50,85 L-44,50 Q-80,50 -80,10Z" fill="#ff2d3a" stroke="#141018" stroke-width="8"/>${[-36, 0, 36].map(x => `<circle cx="${x}" cy="-20" r="9" fill="#fff"/>`).join('')}</g>
   <text y="-20" text-anchor="middle" font-family="Inter" font-weight="900" font-size="62" fill="#141018">Which countries should</text><text y="56" text-anchor="middle" font-family="Inter" font-weight="900" font-size="62" fill="#141018">I race <tspan fill="#e8202a">NEXT?</tspan> 🏁</text>
   <text y="160" text-anchor="middle" font-family="Inter" font-weight="900" font-size="54" fill="#141018">Tell me in the <tspan fill="#ff2d3a">comments!</tspan> 👇</text></g>`;
  s += `<text x="540" y="1890" text-anchor="middle" font-family="Inter" font-weight="700" font-size="24" fill="#fff" opacity=".85">Estimates 2026 · cheapest room + basic living · Numbeo &amp; travel guides</text>`;
  return s;
}
// ---------------------------------------------------------- compositor
const RS = [{ len: 307, fn: sHookR, vo: 'w0', voAt: 4 }, { len: 730, fn: sRace, vo: 'w1', voAt: RACE_VO }, { len: 60, fn: podium }, { len: 236, fn: sWin, vo: 'w2', voAt: 4 }, { len: 320, fn: sLose, vo: 'w3', voAt: 4 }, { len: 140, fn: sClose, vo: 'w4', voAt: 4 }];
let accR = 0; for (const sc of RS) { sc.a = accR; accR += sc.len; sc.b = accR; }
const RN = accR;
function rScene(i, f) { const sc = RS[i]; return sc.fn(clamp(f - sc.a, 0, sc.len - 1)); }
function rWrap(i, f, inner, dx, blur) { const sc = RS[i], t = clamp((f - sc.a) / sc.len), z = 1 + (i === 1 ? .0 : .03 * t); const fid = blur > .5 ? uid() : null;
  return `${fid ? `<filter id="${fid}" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation="${n1(blur)} 0"/></filter>` : ''}<g ${fid ? `filter="url(#${fid})"` : ''} transform="translate(${n1(dx)},0) translate(540,1150) scale(${z.toFixed(4)}) translate(-540,-1150)">${inner}</g>`; }
function renderRace(f) {
  UID = 0; const Wp = 5; let body = '';
  let i = RS.findIndex(s => f >= s.a && f < s.b); if (i < 0) i = RS.length - 1; const sc = RS[i];
  if (i > 0 && f < sc.a + Wp) { const o = E.io((f - (sc.a - Wp)) / (2 * Wp)), bl = 70 * Math.sin(Math.PI * o); body = rWrap(i - 1, sc.a - 1, rScene(i - 1, sc.a - 1), -o * 1080, bl) + rWrap(i, f, rScene(i, f), (1 - o) * 1080, bl); }
  else if (i < RS.length - 1 && f >= sc.b - Wp) { const o = E.io((f - (sc.b - Wp)) / (2 * Wp)), bl = 70 * Math.sin(Math.PI * o); body = rWrap(i, f, rScene(i, f), -o * 1080, bl) + rWrap(i + 1, sc.b, rScene(i + 1, sc.b), (1 - o) * 1080, bl); }
  else body = rWrap(i, f, rScene(i, f), 0, 0);
  const fade = f > RN - 8 ? clamp((f - (RN - 8)) / 7) : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${DEFS}<rect width="1080" height="1920" fill="#141018"/>${body}<rect width="1080" height="1920" filter="url(#fGrain)" opacity=".06"/><rect width="1080" height="1920" fill="#141018" opacity="${fade.toFixed(2)}"/></svg>`;
}
const rq = (i, lf, k) => [Math.round(RS[i].a + lf), k];
const RCUES = [rq(0, 4, 'whoosh'), rq(0, 22, 'boing'), rq(0, 50, 'whoosh'), rq(0, 82, 'ding'), rq(0, 136, 'pop'), rq(0, 172, 'pop'), rq(0, 198, 'pop'), ...C15.map((c, i) => rq(0, 240 + i * 2, 'flip')),
  rq(1, 0, 'pop'), rq(1, 18, 'pop'), rq(1, 36, 'pop'), rq(1, 54, 'stamp'), ...C15.filter(c => c[0] !== 'in').map(c => rq(1, RACE_VO + outT(c[0]) * 30, 'stamp')), rq(1, RACE_VO + 19.31 * 30, 'chime'), rq(1, RACE_VO + 19.4 * 30, 'boing'),
  rq(2, 0, 'chime'), rq(3, 0, 'whoosh'), rq(3, 4 + 2.87 * 30, 'pop'), rq(3, 4 + 4.66 * 30, 'pop'), rq(3, 4 + 6.36 * 30, 'pop'),
  rq(4, 0, 'whoosh'), rq(4, 4 + 3.13 * 30, 'pop'), rq(4, 4 + 5.88 * 30, 'pop'), rq(4, 4 + 7.61 * 30, 'pop'), rq(4, 4 + 7.61 * 30 + 20, 'whoosh'),
  rq(5, 0, 'whoosh'), rq(5, 6, 'ding')];
window.renderRace = renderRace; window.RN = RN; window.RCUES = RCUES; window.RVO = RS.filter(s => s.vo).map(s => [s.vo, (s.a + s.voAt) / 30]);
