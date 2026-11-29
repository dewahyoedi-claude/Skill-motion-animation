/* YouTube thumbnails (code-drawn, 0 credits): 1280x720 and 1080x1920. No spoiler: shows the final face-off, not the winner. */
window.DURATION = 1;
window.EXTRA_DEFS = window.FOOD_DEFS + window.FLAG_DEFS + `
<radialGradient id="red" cx=".3" cy=".3" r="1"><stop offset="0" stop-color="#FF5A4A"/><stop offset="1" stop-color="#5A0A0E"/></radialGradient>
<radialGradient id="blue" cx=".7" cy=".3" r="1"><stop offset="0" stop-color="#4AA8FF"/><stop offset="1" stop-color="#08205A"/></radialGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0A0"/><stop offset=".5" stop-color="#F2C230"/><stop offset="1" stop-color="#A87A10"/></linearGradient>
<filter id="neon"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
const O = '#1A1210';
const T = (x, y, s, txt, fill, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="${s}" fill="${fill}" stroke="${O}" stroke-width="${s * .2}" paint-order="stroke" stroke-linejoin="round" ${o}>${txt}</text>`;
const food = (id, x, y, s, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><g filter="url(#drop)">${window.FOOD[id](0, 0, 190)}</g></g>`;
const vs = (x, y, s) => `<g transform="translate(${x},${y}) rotate(-8) scale(${s})"><circle r="150" fill="#FFD93D" stroke="${O}" stroke-width="12"/>${T(0, 52, 150, 'VS', '#E8324A', 'stroke-width="20"')}</g>`;
const belt = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-260" y="-50" width="520" height="100" rx="40" fill="#1A1A1A" stroke="${O}" stroke-width="6"/><ellipse rx="130" ry="110" fill="url(#gold)" stroke="${O}" stroke-width="7"/>${T(0, 22, 64, '🍽️', '#fff', 'stroke-width="0"')}</g>`;
function bolt(x, y, s) { return `<g transform="translate(${x},${y}) scale(${s})"><path d="M20,-260 L-40,0 L40,20 L-50,280 L60,40 L-20,20 L60,-260 Z" fill="#FFF6C0" filter="url(#neon)"/></g>`; }
window.frame = function () {
  const wide = window.innerWidth > window.innerHeight; let g = '';
  if (wide) {
    g += `<path d="M0,0 H700 L580,720 H0 Z" fill="url(#red)"/><path d="M700,0 H1280 V720 H580 Z" fill="url(#blue)"/>`;
    g += window.waving('IT', 40, 40, 170, 1.1, { pole: 300 }) + window.waving('PY', 1070, 40, 170, 2.3, { pole: 300 });
    g += food('pizza', 300, 430, 1.15, -8) + food('vori', 990, 440, 1.15, 8) + bolt(640, 400, .9) + vs(640, 420, .85);
    g += T(640, 110, 96, 'BEST FOOD', '#FFFFFF') + T(640, 205, 70, 'IN THE WORLD?', '#FFD93D');
    g += T(300, 690, 52, 'PIZZA 🇮🇹', '#fff') + T(990, 690, 52, 'VORI-VORI 🇵🇾', '#fff');
  } else {
    g += `<path d="M0,0 H1080 V860 L0,1060 Z" fill="url(#red)"/><path d="M0,1060 L1080,860 V1920 H0 Z" fill="url(#blue)"/>`;
    g += T(540, 170, 120, 'BEST FOOD', '#FFFFFF') + T(540, 300, 96, 'IN THE WORLD?', '#FFD93D');
    g += window.waving('IT', 640, 420, 260, 1.1, { pole: 360 }) + food('pizza', 330, 650, 1.25, -8) + T(330, 950, 64, 'PIZZA 🇮🇹', '#fff');
    g += window.waving('PY', 120, 1150, 260, 2.3, { pole: 360 }) + food('vori', 760, 1300, 1.25, 8) + T(760, 1610, 64, 'VORI-VORI 🇵🇾', '#fff');
    g += bolt(560, 960, 1.0) + vs(820, 900, .9) + belt(540, 1760, .6);
  }
  document.getElementById('root').innerHTML = g;
};
