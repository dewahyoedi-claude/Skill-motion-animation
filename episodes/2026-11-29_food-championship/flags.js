/* Waving country flags, drawn in code (0 credits). A flag is a 300x200 symbol; waving() slices it into vertical
 * strips that ripple like cloth, with light/dark shading on each fold. */
const FLAG_OF = { pho: 'VN', sushi: 'JP', ramen: 'JP', butter: 'IN', kulcha: 'IN', birria: 'MX', pizza: 'IT', tajarin: 'IT', arroz: 'PE',
  lepinja: 'RS', rendang: 'ID', sate: 'ID', kontosouvli: 'GR', cag: 'TR', vori: 'PY' };
const star5 = (cx, cy, r, fill) => { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .4 : r; p += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`; } return `<path d="${p}Z" fill="${fill}"/>`; };
const FLAGS = {
  VN: `<rect width="300" height="200" fill="#DA251D"/>${star5(150, 104, 62, '#FFCD00')}`,
  JP: `<rect width="300" height="200" fill="#FFFFFF"/><circle cx="150" cy="100" r="60" fill="#BC002D"/>`,
  IN: `<rect width="300" height="67" fill="#FF9933"/><rect y="67" width="300" height="66" fill="#FFFFFF"/><rect y="133" width="300" height="67" fill="#138808"/><circle cx="150" cy="100" r="27" fill="none" stroke="#000080" stroke-width="4"/>${Array.from({ length: 24 }, (_, i) => `<path d="M150,100 L${(150 + Math.cos(i * Math.PI / 12) * 27).toFixed(1)},${(100 + Math.sin(i * Math.PI / 12) * 27).toFixed(1)}" stroke="#000080" stroke-width="1.5"/>`).join('')}<circle cx="150" cy="100" r="5" fill="#000080"/>`,
  MX: `<rect width="100" height="200" fill="#006847"/><rect x="100" width="100" height="200" fill="#FFFFFF"/><rect x="200" width="100" height="200" fill="#CE1126"/><ellipse cx="150" cy="104" rx="26" ry="22" fill="#8C5A2B"/><path d="M128,118 q22,16 44,0" fill="none" stroke="#2E7D32" stroke-width="5"/><circle cx="160" cy="90" r="7" fill="#5A3A1A"/>`,
  IT: `<rect width="100" height="200" fill="#009246"/><rect x="100" width="100" height="200" fill="#FFFFFF"/><rect x="200" width="100" height="200" fill="#CE2B37"/>`,
  PE: `<rect width="100" height="200" fill="#D91023"/><rect x="100" width="100" height="200" fill="#FFFFFF"/><rect x="200" width="100" height="200" fill="#D91023"/>`,
  RS: `<rect width="300" height="67" fill="#C6363C"/><rect y="67" width="300" height="66" fill="#0C4076"/><rect y="133" width="300" height="67" fill="#FFFFFF"/><path d="M82,52 h44 v60 q-22,22 -44,0 Z" fill="#C6363C" stroke="#F2C230" stroke-width="4"/><path d="M104,58 v52 M86,80 h36" stroke="#FFFFFF" stroke-width="7"/><path d="M84,46 l8,-14 l12,10 l12,-10 l8,14 Z" fill="#F2C230"/>`,
  ID: `<rect width="300" height="100" fill="#CE1126"/><rect y="100" width="300" height="100" fill="#FFFFFF"/>`,
  GR: `${Array.from({ length: 9 }, (_, i) => `<rect y="${(i * 200 / 9).toFixed(2)}" width="300" height="${(200 / 9 + .5).toFixed(2)}" fill="${i % 2 ? '#FFFFFF' : '#0D5EAF'}"/>`).join('')}<rect width="111" height="111" fill="#0D5EAF"/><rect x="44" width="22" height="111" fill="#FFFFFF"/><rect y="44" width="111" height="22" fill="#FFFFFF"/>`,
  TR: `<rect width="300" height="200" fill="#E30A17"/><circle cx="112" cy="100" r="50" fill="#FFFFFF"/><circle cx="125" cy="100" r="40" fill="#E30A17"/>${star5(185, 100, 25, '#FFFFFF')}`,
  PY: `<rect width="300" height="67" fill="#D52B1E"/><rect y="67" width="300" height="66" fill="#FFFFFF"/><rect y="133" width="300" height="67" fill="#0038A8"/><circle cx="150" cy="100" r="22" fill="none" stroke="#2E7D32" stroke-width="4"/>${star5(150, 100, 11, '#F2C230')}`
};
const STRIPS = 18;
window.FLAG_DEFS = Object.entries(FLAGS).map(([k, v]) => `<symbol id="flag_${k}" viewBox="0 0 300 200">${v}</symbol>`).join('')
  + Array.from({ length: STRIPS }, (_, i) => `<clipPath id="fstrip${i}"><rect x="${(i * 300 / STRIPS - .6).toFixed(2)}" y="-20" width="${(300 / STRIPS + 1.2).toFixed(2)}" height="240"/></clipPath>`).join('');
/* waving(code, x, y, w, t, opt): pole at (x, y) top, flag w wide; opt.mirror flips (flag flies to the left), opt.droop for a losing flag */
window.waving = function (code, x, y, w, t, opt = {}) {
  const s = w / 300, amp = opt.droop ? 4 : 14, sp = opt.droop ? 2.5 : 7, ph = opt.phase || 0;
  let g = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${opt.mirror ? -s : s},${s})">`;
  g += `<rect x="-12" y="-14" width="10" height="${opt.pole || 420}" rx="4" fill="#C8C2B6" stroke="#1A1210" stroke-width="3"/><circle cx="-7" cy="-18" r="10" fill="#F2C230" stroke="#1A1210" stroke-width="3"/>`;
  g += `<g transform="${opt.droop ? 'rotate(14)' : ''}">`;
  for (let i = 0; i < STRIPS; i++) {
    const u = i / STRIPS, a = t * sp - u * 7 + ph, dy = Math.sin(a) * amp * (.15 + u), shade = Math.cos(a) * .22 * (.3 + u);
    g += `<g transform="translate(0,${dy.toFixed(1)})"><use href="#flag_${code}" width="300" height="200" clip-path="url(#fstrip${i})"/>`
      + `<rect x="${(i * 300 / STRIPS - .6).toFixed(2)}" y="0" width="${(300 / STRIPS + 1.2).toFixed(2)}" height="200" fill="${shade > 0 ? '#FFFFFF' : '#000000'}" opacity="${Math.abs(shade).toFixed(2)}"/></g>`;
  }
  return g + `<path d="M0,0 V200" stroke="#1A1210" stroke-width="3"/></g></g>`;
};
window.FLAG_OF = FLAG_OF;
