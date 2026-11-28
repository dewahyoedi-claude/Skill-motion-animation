/* Shared jungle environment for scenes 3–5. */
window.JUNGLE = (function () {
  const L = window.LIB, { f, rnd, layer, leafP, OUT, W, H } = L;
  const range = (p, c, sp, extra = 800) => { const lo = Math.floor((c.x * p - (540 + extra) / c.z) / sp), hi = Math.ceil((c.x * p + (540 + extra) / c.z) / sp); const a = []; for (let i = lo; i <= hi; i++) a.push(i); return a; };
  const leaf = (Lg, Wd, fill, sw = 4) => `<path d="${leafP(Lg, Wd)}" fill="${fill}" stroke="${OUT}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  function sky(t, warm = 0) { return `<rect width="${W}" height="${H}" fill="${warm ? '#E8EFC0' : '#D9EBC2'}"/><rect width="${W}" height="${H * 0.6}" fill="#F4F2CC" opacity=".6"/>`; }
  function far(c, t) { const p = 0.25, gy = -260; let g = `<rect x="${f(c.x * p - 4000)}" y="${gy - 40}" width="8000" height="4000" fill="#8FB886"/>`;
    for (const i of range(p, c, 220)) { const x = i * 220 + rnd(i, 1) * 100, h = 900 + rnd(i, 2) * 500, col = rnd(i, 3) > .5 ? '#9CC491' : '#90BC88';
      g += `<rect x="${f(x - 14)}" y="${f(gy - h)}" width="28" height="${f(h)}" fill="#84AE7C"/><ellipse cx="${f(x)}" cy="${f(gy - h)}" rx="${f(150 + rnd(i, 4) * 50)}" ry="95" fill="${col}"/><ellipse cx="${f(x - 90)}" cy="${f(gy - h + 70)}" rx="110" ry="80" fill="${col}"/>`; }
    return layer(p, c, g) + `<rect width="${W}" height="${H}" fill="#E6F1D4" opacity=".35"/>`; }
  function mid(c, t) { const p = 0.55, gy = -140; let g = `<rect x="${f(c.x * p - 4000)}" y="${gy - 8}" width="8000" height="4000" fill="#6FA455"/>`;
    for (const i of range(p, c, 340)) { const x = i * 340 + rnd(i, 5) * 150, w = 60 + rnd(i, 6) * 40;
      g += `<path d="M${f(x - w / 2)},${gy} C${f(x - w / 2 - 46)},${gy} ${f(x - w / 2 - 8)},${gy - 90} ${f(x - w / 2)},${gy - 220} L${f(x - w / 2 + 12)},-2200 L${f(x + w / 2 - 12)},-2200 L${f(x + w / 2)},${gy - 220} C${f(x + w / 2 + 8)},${gy - 90} ${f(x + w / 2 + 46)},${gy} ${f(x + w / 2)},${gy} Z" fill="${rnd(i, 7) > .5 ? '#6E5038' : '#7A5A3E'}" stroke="${OUT}" stroke-width="4"/>`;
      const by = gy - 900 - rnd(i, 8) * 300, sd = rnd(i, 9) > .5 ? 1 : -1;
      for (const [a, b, r] of [[sd * 200, -60, 90], [sd * 120, -110, 70], [sd * 270, -90, 70]]) g += `<circle cx="${f(x + a)}" cy="${f(by + b)}" r="${r}" fill="#3E8A4E" stroke="${OUT}" stroke-width="4"/>`;
      g += `<path d="M${f(x)},${f(by)} Q${f(x + sd * 120)},${f(by - 40)} ${f(x + sd * 220)},${f(by - 80)}" stroke="#6E5038" stroke-width="22" fill="none" stroke-linecap="round"/>`; }
    return layer(p, c, g) + `<rect width="${W}" height="${H}" fill="#E6F1D4" opacity=".14"/>`; }
  function vines(c, t) { const p = 0.9; let g = '';
    for (const i of range(p, c, 460)) { const x = i * 460 + rnd(i, 20) * 200, top = -2600, len = 1500 + rnd(i, 21) * 700, sw = 26 * Math.sin(t * 0.8 + i * 1.7);
      g += `<path d="M${f(x)},${top} Q${f(x + sw)},${f(top + len * 0.55)} ${f(x + sw * 1.8)},${f(top + len)}" stroke="#2F6230" stroke-width="8" fill="none"/>`;
      for (let q = 2; q < 10; q++) { const u = q / 10; g += `<g transform="translate(${f(x + sw * 1.8 * u * u)},${f(top + len * u)}) rotate(${q % 2 ? 55 : -55})">${leaf(48, 16, '#3F8B45', 3)}</g>`; } }
    return layer(p, c, g); }
  function ground(c, t) { let g = `<rect x="${f(c.x - 4000)}" y="-30" width="8000" height="3000" fill="#5E9A44"/><path d="M${f(c.x - 4000)},-6 L${f(c.x + 4000)},-6 L${f(c.x + 4000)},260 L${f(c.x - 4000)},260 Z" fill="#B99A68"/>`;
    for (const i of range(1, c, 90)) { const x = i * 90 + rnd(i, 40) * 50, s = 0.8 + rnd(i, 41) * 0.6, sw = 4 * Math.sin(t * 2 + i);
      g += `<path transform="translate(${f(x)},-2) scale(${f(s * 100) / 100})" d="M-24,0 Q-26,-30 ${f(-34 + sw)},-52 Q-12,-30 -8,-6 Q${f(-2 + sw)},-48 ${f(4 + sw)},-66 Q10,-30 8,-4 Q20,-30 ${f(34 + sw)},-50 Q26,-20 24,0 Z" fill="${rnd(i, 42) > .5 ? '#5FA84B' : '#6BB455'}" stroke="${OUT}" stroke-width="3.5"/>`;
      if (rnd(i, 43) < 0.25) { let fern = `<g transform="translate(${f(x + 30)},-4) scale(${f(0.8 + rnd(i, 44) * 0.6)})">`; for (let k = -3; k <= 3; k++) fern += `<g transform="rotate(${k * 24 + 2.5 * Math.sin(t * 1.6 + i + k)})">${leaf(170 - Math.abs(k) * 18, 34, '#4F9B45')}</g>`; g += fern + '</g>'; } }
    return g; }
  function front(c, t, density = 0.5) { const p = 1.35; let g = '';
    for (const i of range(p, c, 900)) { if (rnd(i, 60) > density) continue; const x = i * 900 + rnd(i, 61) * 300, s = 1.3 + rnd(i, 62) * 0.6;
      let pl = `<g transform="translate(${f(x)},260) scale(${f(s * 100) / 100})">`; for (let k = -2; k <= 2; k++) pl += `<g transform="rotate(${f(k * 20 + 3 * Math.sin(t * 1.4 + i + k))})">${leaf(330 - Math.abs(k) * 40, 62, '#1F5232', 5)}</g>`; g += pl + '</g>'; }
    return layer(p, c, g); }
  function rays(t, o = 1) { let g = ''; [[760, .13], [930, .1], [580, .08]].forEach(([x, a], k) => { g += `<path d="M${x},-40 L${x + 130},-40 L${x - 500},${H + 40} L${x - 740},${H + 40} Z" fill="#FFF6D2" opacity="${f(a * o * (0.75 + 0.25 * Math.sin(t * 0.7 + k * 1.9)) * 100) / 100}"/>`; }); return g; }
  function mist(t, o = 0.5) { let g = ''; for (let i = 0; i < 4; i++) { const x = ((i * 380 + t * 25) % 1700) - 300; g += `<ellipse cx="${f(x)}" cy="${1250 + i * 60}" rx="420" ry="70" fill="#FFFFFF" opacity="${f(o * 0.35 * 100) / 100}"/>`; } return g; }
  function birds(t) { let g = ''; for (let i = 0; i < 3; i++) { const x = ((i * 420 + t * (120 + i * 30)) % 1500) - 200, y = 380 + i * 90 + 30 * Math.sin(t * 2 + i), w = 16 * Math.sin(t * 10 + i);
    g += `<path d="M${f(x - 24)},${f(y - w)} Q${f(x - 10)},${f(y - 12)} ${f(x)},${f(y)} Q${f(x + 10)},${f(y - 12)} ${f(x + 24)},${f(y - w)}" stroke="#2B3A2A" stroke-width="5" fill="none" stroke-linecap="round"/>`; } return g; }
  function all(c, t, mainInner, opt = {}) { return sky(t) + far(c, t) + mid(c, t) + layer(1, c, ground(c, t) + mainInner) + vines(c, t) + front(c, t, opt.front ?? 0.45) + rays(t, opt.rays ?? 1) + mist(t, opt.mist ?? 0.5) + birds(t); }
  return { sky, far, mid, vines, ground, front, rays, mist, birds, all, leaf, range };
})();
