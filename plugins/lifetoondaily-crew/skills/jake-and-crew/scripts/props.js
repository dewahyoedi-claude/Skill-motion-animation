/* Props: background dressing and motion effects for LifeToonDaily scenes. Pure SVG-string functions, same
 * thick-outline style as the crew. Works in the browser (window.Props) and in Node (module.exports).
 *
 *   rng(seed)                 deterministic random generator (use it, never Math.random, so frames stay pure)
 *   scatter(seed, n, box, fn) n random objects inside box {x0,x1,y0,y1}; fn(x, y, s, r) -> svg
 *   tree(x,y,s,kind)          kind: 'round' | 'pine' | 'palm' | 'tall' ; (x,y) is the trunk base on the ground
 *   bush, rock, flowers, grass, mushroom, cloud, bird, butterfly, bench, lamp, fence, signpost, puddle, crate, barrel
 *   Fx.shake(t, amp, freq, decay)          -> [dx, dy] camera shake offset in px
 *   Fx.speedLines(t, cx, cy, n, seed, r0, r1, col)   radiating speed lines (energy, whip moves)
 *   Fx.impact(age, x, y, s)                 starburst that grows and fades; age in seconds since the hit (0..0.5)
 *   Fx.dust(age, x, y, s)                   dust puff under feet on landings and kicks (age 0..0.6)
 *   Fx.wipe(t, t0, dur, col)                full-frame colour wipe for hard cuts (0..1 coverage)
 */
(function (root) {
const OUT = '#2B2118';
const f = n => Math.round(n * 10) / 10;
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));

function rng(seed) { // mulberry32
  let a = (seed | 0) || 1;
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function scatter(seed, n, box, fn) {
  const r = rng(seed); let g = '';
  const pts = [];
  for (let i = 0; i < n; i++) pts.push([box.x0 + r() * (box.x1 - box.x0), box.y0 + r() * (box.y1 - box.y0), 0.8 + r() * 0.5, r()]);
  pts.sort((a, b) => a[1] - b[1]); // back to front by ground line
  for (const [x, y, s, q] of pts) g += fn(x, y, s, q);
  return g;
}
const SHADES = { green: ['#7FB069', '#5E9450'], dark: ['#4E7A46', '#3B5F36'], olive: ['#9AAE5A', '#7B8D42'], sage: ['#A6C79A', '#86AB7C'] };

function tree(x, y, s = 1, kind = 'round', pal = 'green') {
  const [c1, c2] = SHADES[pal] || SHADES.green;
  if (kind === 'palm') {
    const tx = x + 40 * s;
    let g = `<path d="M${f(x)},${f(y)} Q${f(x + 60 * s)},${f(y - 170 * s)} ${f(tx)},${f(y - 300 * s)}" fill="none" stroke="${OUT}" stroke-width="${f(26 * s)}" stroke-linecap="round"/>`;
    g += `<path d="M${f(x)},${f(y)} Q${f(x + 60 * s)},${f(y - 170 * s)} ${f(tx)},${f(y - 300 * s)}" fill="none" stroke="#A8743E" stroke-width="${f(16 * s)}" stroke-linecap="round"/>`;
    for (let i = 0; i < 7; i++) {
      const a = -170 + i * 40, L = 170 * s, dx = Math.sin(a * Math.PI / 180) * L, dy = -Math.cos(a * Math.PI / 180) * L * 0.5 + 30 * s;
      g += `<path d="M${f(tx)},${f(y - 300 * s)} Q${f(tx + dx * 0.5)},${f(y - 300 * s + dy * 0.2 - 40 * s)} ${f(tx + dx)},${f(y - 300 * s + dy)} Q${f(tx + dx * 0.5)},${f(y - 300 * s + dy * 0.2 + 10 * s)} ${f(tx)},${f(y - 300 * s + 8)} Z" fill="${i % 2 ? c1 : c2}" stroke="${OUT}" stroke-width="${f(4 * s)}" stroke-linejoin="round"/>`;
    }
    return g;
  }
  if (kind === 'pine') {
    let g = `<rect x="${f(x - 14 * s)}" y="${f(y - 80 * s)}" width="${f(28 * s)}" height="${f(80 * s)}" fill="#7A4E2A" stroke="${OUT}" stroke-width="${f(4 * s)}"/>`;
    for (let i = 0; i < 4; i++) { const w = (150 - i * 26) * s, top = y - (120 + i * 78) * s, bot = y - (40 + i * 68) * s;
      g += `<path d="M${f(x - w)},${f(bot)} L${f(x)},${f(top)} L${f(x + w)},${f(bot)} Q${f(x)},${f(bot + 14 * s)} ${f(x - w)},${f(bot)} Z" fill="${i % 2 ? c2 : c1}" stroke="${OUT}" stroke-width="${f(5 * s)}" stroke-linejoin="round"/>`; }
    return g;
  }
  if (kind === 'tall') {
    let g = `<rect x="${f(x - 12 * s)}" y="${f(y - 60 * s)}" width="${f(24 * s)}" height="${f(60 * s)}" fill="#7A4E2A" stroke="${OUT}" stroke-width="${f(4 * s)}"/>`;
    g += `<ellipse cx="${f(x)}" cy="${f(y - 230 * s)}" rx="${f(64 * s)}" ry="${f(170 * s)}" fill="${c2}" stroke="${OUT}" stroke-width="${f(5 * s)}"/>`;
    g += `<path d="M${f(x - 30 * s)},${f(y - 330 * s)} Q${f(x)},${f(y - 360 * s)} ${f(x + 30 * s)},${f(y - 330 * s)}" stroke="${c1}" stroke-width="${f(10 * s)}" fill="none" stroke-linecap="round"/>`;
    return g;
  }
  // round broadleaf
  let g = `<path d="M${f(x - 16 * s)},${f(y)} Q${f(x - 10 * s)},${f(y - 110 * s)} ${f(x - 26 * s)},${f(y - 190 * s)} L${f(x + 26 * s)},${f(y - 190 * s)} Q${f(x + 10 * s)},${f(y - 110 * s)} ${f(x + 16 * s)},${f(y)} Z" fill="#8A5A30" stroke="${OUT}" stroke-width="${f(5 * s)}" stroke-linejoin="round"/>`;
  const blobs = [[-70, -250, 88], [70, -250, 88], [0, -320, 104], [-40, -180, 70], [50, -186, 70], [0, -240, 96]];
  for (const [bx, by, r] of blobs) g += `<circle cx="${f(x + bx * s)}" cy="${f(y + by * s)}" r="${f(r * s)}" fill="${c2}" stroke="${OUT}" stroke-width="${f(5 * s)}"/>`;
  for (const [bx, by, r] of blobs.slice(0, 3)) g += `<circle cx="${f(x + (bx - 22) * s)}" cy="${f(y + (by - 26) * s)}" r="${f(r * 0.46 * s)}" fill="${c1}" opacity=".9"/>`;
  return g;
}
function bush(x, y, s = 1, pal = 'green') {
  const [c1, c2] = SHADES[pal] || SHADES.green;
  return `<g>${[[-34, -26, 40], [0, -40, 50], [36, -24, 38]].map(([bx, by, r]) => `<circle cx="${f(x + bx * s)}" cy="${f(y + by * s)}" r="${f(r * s)}" fill="${c2}" stroke="${OUT}" stroke-width="${f(4.5 * s)}"/>`).join('')}
  <circle cx="${f(x - 6 * s)}" cy="${f(y - 46 * s)}" r="${f(16 * s)}" fill="${c1}"/></g>`;
}
function rock(x, y, s = 1, tone = '#A9A196') {
  return `<path d="M${f(x - 60 * s)},${f(y)} Q${f(x - 66 * s)},${f(y - 50 * s)} ${f(x - 20 * s)},${f(y - 66 * s)} Q${f(x + 30 * s)},${f(y - 80 * s)} ${f(x + 62 * s)},${f(y - 34 * s)} Q${f(x + 70 * s)},${f(y)} ${f(x + 60 * s)},${f(y)} Z" fill="${tone}" stroke="${OUT}" stroke-width="${f(5 * s)}" stroke-linejoin="round"/>
  <path d="M${f(x - 30 * s)},${f(y - 50 * s)} Q${f(x - 10 * s)},${f(y - 66 * s)} ${f(x + 10 * s)},${f(y - 58 * s)}" stroke="#E6E0D4" stroke-width="${f(5 * s)}" fill="none" stroke-linecap="round" opacity=".7"/>`;
}
function flowers(x, y, s = 1, cols = ['#F2C230', '#F7B6C2', '#FFFFFF', '#E9806B']) {
  let g = '';
  for (let i = 0; i < 5; i++) {
    const fx = x + (i - 2) * 22 * s, h = (46 + (i % 3) * 14) * s, c = cols[i % cols.length];
    g += `<path d="M${f(fx)},${f(y)} Q${f(fx + 6 * s)},${f(y - h / 2)} ${f(fx)},${f(y - h)}" stroke="#4E7A46" stroke-width="${f(4 * s)}" fill="none"/>`;
    for (let k = 0; k < 5; k++) { const a = k * 72 * Math.PI / 180; g += `<circle cx="${f(fx + Math.cos(a) * 9 * s)}" cy="${f(y - h + Math.sin(a) * 9 * s)}" r="${f(7 * s)}" fill="${c}" stroke="${OUT}" stroke-width="${f(2.5 * s)}"/>`; }
    g += `<circle cx="${f(fx)}" cy="${f(y - h)}" r="${f(5 * s)}" fill="#F2C230" stroke="${OUT}" stroke-width="2"/>`;
  }
  return g;
}
function grass(x, y, s = 1, col = '#4E7A46') {
  let g = '';
  for (const [dx, h, a] of [[-14, 40, -18], [-2, 56, 0], [10, 44, 16], [22, 30, 30]]) g += `<path d="M${f(x + dx * s)},${f(y)} Q${f(x + dx * s + a * 0.4 * s)},${f(y - h * s * 0.6)} ${f(x + dx * s + a * s)},${f(y - h * s)}" stroke="${col}" stroke-width="${f(6 * s)}" fill="none" stroke-linecap="round"/>`;
  return g;
}
function mushroom(x, y, s = 1, cap = '#D9543F') {
  return `<rect x="${f(x - 9 * s)}" y="${f(y - 34 * s)}" width="${f(18 * s)}" height="${f(34 * s)}" rx="6" fill="#F4EBD6" stroke="${OUT}" stroke-width="${f(4 * s)}"/>
  <path d="M${f(x - 40 * s)},${f(y - 30 * s)} Q${f(x)},${f(y - 84 * s)} ${f(x + 40 * s)},${f(y - 30 * s)} Z" fill="${cap}" stroke="${OUT}" stroke-width="${f(4.5 * s)}" stroke-linejoin="round"/>
  <circle cx="${f(x - 14 * s)}" cy="${f(y - 48 * s)}" r="${f(5 * s)}" fill="#FFFFFF"/><circle cx="${f(x + 12 * s)}" cy="${f(y - 58 * s)}" r="${f(4 * s)}" fill="#FFFFFF"/>`;
}
function cloud(x, y, s = 1) {
  return `<g fill="#FFFFFF" stroke="${OUT}" stroke-width="${f(4 * s)}" opacity=".92">${[[-40, 0, 34], [0, -14, 46], [40, 2, 32], [-16, 10, 28]].map(([dx, dy, r]) => `<circle cx="${f(x + dx * s)}" cy="${f(y + dy * s)}" r="${f(r * s)}"/>`).join('')}</g>`;
}
function bird(x, y, s = 1, flap = 0) {
  const w = 16 + 10 * Math.sin(flap);
  return `<path d="M${f(x - 22 * s)},${f(y - w * s)} Q${f(x - 10 * s)},${f(y)} ${f(x)},${f(y)} Q${f(x + 10 * s)},${f(y)} ${f(x + 22 * s)},${f(y - w * s)}" fill="none" stroke="${OUT}" stroke-width="${f(4 * s)}" stroke-linecap="round"/>`;
}
function butterfly(x, y, s = 1, flap = 0, col = '#F2C230') {
  const k = Math.abs(Math.cos(flap));
  return `<g transform="translate(${f(x)},${f(y)})"><ellipse cx="${f(-12 * s * k)}" cy="0" rx="${f(12 * s * k + 2)}" ry="${f(10 * s)}" fill="${col}" stroke="${OUT}" stroke-width="${f(3 * s)}"/><ellipse cx="${f(12 * s * k)}" cy="0" rx="${f(12 * s * k + 2)}" ry="${f(10 * s)}" fill="${col}" stroke="${OUT}" stroke-width="${f(3 * s)}"/><rect x="${f(-2 * s)}" y="${f(-8 * s)}" width="${f(4 * s)}" height="${f(16 * s)}" rx="2" fill="${OUT}"/></g>`;
}
function bench(x, y, s = 1) {
  return `<rect x="${f(x - 90 * s)}" y="${f(y - 80 * s)}" width="${f(180 * s)}" height="${f(16 * s)}" rx="6" fill="#B07A45" stroke="${OUT}" stroke-width="${f(4 * s)}"/>
  <rect x="${f(x - 90 * s)}" y="${f(y - 130 * s)}" width="${f(180 * s)}" height="${f(14 * s)}" rx="6" fill="#B07A45" stroke="${OUT}" stroke-width="${f(4 * s)}"/>
  <rect x="${f(x - 80 * s)}" y="${f(y - 64 * s)}" width="${f(12 * s)}" height="${f(64 * s)}" fill="#7A4E2A" stroke="${OUT}" stroke-width="${f(3 * s)}"/><rect x="${f(x + 68 * s)}" y="${f(y - 64 * s)}" width="${f(12 * s)}" height="${f(64 * s)}" fill="#7A4E2A" stroke="${OUT}" stroke-width="${f(3 * s)}"/>`;
}
function lamp(x, y, s = 1) {
  return `<rect x="${f(x - 8 * s)}" y="${f(y - 300 * s)}" width="${f(16 * s)}" height="${f(300 * s)}" fill="#5E6670" stroke="${OUT}" stroke-width="${f(4 * s)}"/>
  <path d="M${f(x - 34 * s)},${f(y - 300 * s)} Q${f(x)},${f(y - 336 * s)} ${f(x + 34 * s)},${f(y - 300 * s)} L${f(x + 22 * s)},${f(y - 290 * s)} L${f(x - 22 * s)},${f(y - 290 * s)} Z" fill="#3E4650" stroke="${OUT}" stroke-width="${f(4 * s)}"/>
  <circle cx="${f(x)}" cy="${f(y - 282 * s)}" r="${f(14 * s)}" fill="#FFE7A8" stroke="${OUT}" stroke-width="${f(3 * s)}"/>`;
}
function fence(x, y, s = 1, n = 5, gap = 70) {
  let g = '';
  for (let i = 0; i < n; i++) g += `<rect x="${f(x + i * gap * s - 7 * s)}" y="${f(y - 110 * s)}" width="${f(14 * s)}" height="${f(110 * s)}" fill="#D9B98A" stroke="${OUT}" stroke-width="${f(4 * s)}"/>`;
  g += `<rect x="${f(x - 10 * s)}" y="${f(y - 84 * s)}" width="${f((n - 1) * gap * s + 28 * s)}" height="${f(12 * s)}" fill="#C9A672" stroke="${OUT}" stroke-width="${f(3.5 * s)}"/>`;
  g += `<rect x="${f(x - 10 * s)}" y="${f(y - 46 * s)}" width="${f((n - 1) * gap * s + 28 * s)}" height="${f(12 * s)}" fill="#C9A672" stroke="${OUT}" stroke-width="${f(3.5 * s)}"/>`;
  return g;
}
function signpost(x, y, s = 1, text = '') {
  return `<rect x="${f(x - 6 * s)}" y="${f(y - 210 * s)}" width="${f(12 * s)}" height="${f(210 * s)}" fill="#7A4E2A" stroke="${OUT}" stroke-width="${f(4 * s)}"/>
  <path d="M${f(x - 90 * s)},${f(y - 200 * s)} L${f(x + 80 * s)},${f(y - 200 * s)} L${f(x + 100 * s)},${f(y - 180 * s)} L${f(x + 80 * s)},${f(y - 160 * s)} L${f(x - 90 * s)},${f(y - 160 * s)} Z" fill="#F4E3B4" stroke="${OUT}" stroke-width="${f(4 * s)}" stroke-linejoin="round"/>
  <text x="${f(x - 4 * s)}" y="${f(y - 175 * s)}" text-anchor="middle" font-family="DejaVu Sans, Arial" font-weight="700" font-size="${f(22 * s)}" fill="${OUT}">${text}</text>`;
}
function puddle(x, y, s = 1) { return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(90 * s)}" ry="${f(16 * s)}" fill="#8FB8C9" stroke="${OUT}" stroke-width="${f(4 * s)}" opacity=".85"/><path d="M${f(x - 40 * s)},${f(y - 2)} q${f(14 * s)},-6 ${f(28 * s)},0" stroke="#FFFFFF" stroke-width="4" fill="none" opacity=".7"/>`; }
function crate(x, y, s = 1, col = '#C9A06A') {
  return `<rect x="${f(x - 56 * s)}" y="${f(y - 100 * s)}" width="${f(112 * s)}" height="${f(100 * s)}" rx="4" fill="${col}" stroke="${OUT}" stroke-width="${f(5 * s)}"/>
  <path d="M${f(x - 56 * s)},${f(y - 100 * s)} L${f(x + 56 * s)},${f(y)} M${f(x + 56 * s)},${f(y - 100 * s)} L${f(x - 56 * s)},${f(y)}" stroke="#8A6540" stroke-width="${f(4 * s)}"/>`;
}
function barrel(x, y, s = 1, col = '#3E7CB1') {
  return `<rect x="${f(x - 44 * s)}" y="${f(y - 130 * s)}" width="${f(88 * s)}" height="${f(130 * s)}" rx="${f(14 * s)}" fill="${col}" stroke="${OUT}" stroke-width="${f(5 * s)}"/>
  <rect x="${f(x - 46 * s)}" y="${f(y - 98 * s)}" width="${f(92 * s)}" height="${f(10 * s)}" fill="#8A8F96" stroke="${OUT}" stroke-width="${f(3 * s)}"/><rect x="${f(x - 46 * s)}" y="${f(y - 46 * s)}" width="${f(92 * s)}" height="${f(10 * s)}" fill="#8A8F96" stroke="${OUT}" stroke-width="${f(3 * s)}"/>`;
}

/* ---------- effects */
const Fx = {
  shake(t, amp = 14, freq = 22, decay = 2.2) { // amp px, decays with time
    return [amp * Math.exp(-decay * t) * Math.sin(t * freq), amp * Math.exp(-decay * t) * Math.cos(t * freq * 1.31)];
  },
  speedLines(t, cx, cy, n = 28, seed = 3, r0 = 260, r1 = 900, col = '#FFFFFF') {
    const r = rng(seed); let g = '';
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, ph = (r() + t * (1.6 + r() * 1.4)) % 1;
      const ra = r0 + (r1 - r0) * ph, rb = ra + 120 + r() * 220;
      const w = 4 + r() * 8, op = clamp(Math.sin(ph * Math.PI) * 1.2);
      g += `<line x1="${f(cx + Math.cos(a) * ra)}" y1="${f(cy + Math.sin(a) * ra)}" x2="${f(cx + Math.cos(a) * rb)}" y2="${f(cy + Math.sin(a) * rb)}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" opacity="${f(op)}"/>`;
    }
    return g;
  },
  impact(age, x, y, s = 1) {
    if (age < 0 || age > 0.5) return '';
    const u = age / 0.5, R = (40 + 120 * u) * s, op = (1 - u);
    let g = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; g += `<line x1="${f(x + Math.cos(a) * R * 0.5)}" y1="${f(y + Math.sin(a) * R * 0.5)}" x2="${f(x + Math.cos(a) * R)}" y2="${f(y + Math.sin(a) * R)}" stroke="${OUT}" stroke-width="${f(10 * s * (1 - u) + 2)}" stroke-linecap="round" opacity="${f(op)}"/>`; }
    return g + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(18 * s * (1 - u) + 4)}" fill="#FFE7A8" opacity="${f(op)}"/>`;
  },
  dust(age, x, y, s = 1) {
    if (age < 0 || age > 0.6) return '';
    const u = age / 0.6; let g = '';
    for (const [dx, r] of [[-60, 26], [-20, 34], [20, 30], [60, 24]]) g += `<circle cx="${f(x + dx * s * (0.4 + u))}" cy="${f(y - 10 * s * u)}" r="${f(r * s * (0.5 + u))}" fill="#E9D7AE" stroke="${OUT}" stroke-width="3" opacity="${f((1 - u) * 0.85)}"/>`;
    return g;
  },
  wipe(t, t0, dur = 0.4, col = '#2B2118') { // coverage 0..1 across the wipe, then 0 again
    const u = clamp((t - t0) / dur); const cov = u < 0.5 ? u * 2 : 2 - u * 2;
    return cov > 0 ? `<rect width="1080" height="1920" fill="${col}" opacity="${f(cov)}"/>` : '';
  }
};

function ball(x, y, s = 1, spin = 0) { // football on the ground or in the air: (x,y) is its centre
  const k = Math.cos(spin);
  return `<g transform="translate(${f(x)},${f(y)})"><circle r="${f(26 * s)}" fill="#FFFFFF" stroke="${OUT}" stroke-width="${f(4 * s)}"/>
  <path d="M0,${f(-26 * s)} L${f(18 * s * k)},${f(-8 * s)} L${f(11 * s * k)},${f(16 * s)} L${f(-11 * s * k)},${f(16 * s)} L${f(-18 * s * k)},${f(-8 * s)} Z" fill="${OUT}"/></g>`;
}
function cone(x, y, s = 1) { // training cone
  return `<path d="M${f(x - 22 * s)},${f(y)} L${f(x - 6 * s)},${f(y - 84 * s)} L${f(x + 6 * s)},${f(y - 84 * s)} L${f(x + 22 * s)},${f(y)} Z" fill="#F26B1D" stroke="${OUT}" stroke-width="${f(4 * s)}" stroke-linejoin="round"/><rect x="${f(x - 28 * s)}" y="${f(y - 8 * s)}" width="${f(56 * s)}" height="${f(10 * s)}" rx="4" fill="${OUT}"/>`;
}
const Props = { ball, cone, rng, scatter, tree, bush, rock, flowers, grass, mushroom, cloud, bird, butterfly, bench, lamp, fence, signpost, puddle, crate, barrel, Fx };
if (typeof module !== 'undefined') module.exports = Props; else root.Props = Props;
})(typeof window !== 'undefined' ? window : globalThis);
