/* Vertical military race: top-view jets fly UP the screen; time runs upward; smoke trails below each jet are the
 * vertical trend lines; strength is the horizontal axis (stronger = further right). Uses FL/C/flags from race.js. */
(function () {
  const S = window.MIL.series, C = window.COUNTRY;
  const has = (s, y) => S[s] && S[s][y] !== undefined && !S[s]['gap' + y];
  const val = (s, Y) => { const a = Math.floor(Y), b = a + 1, u = Y - a; if (!has(s, a)) return null; return has(s, b) ? S[s][a] + (S[s][b] - S[s][a]) * u : S[s][a]; };
  const PY = 70, XL = 120, XR = 990, VMAX = 40;
  const wy = Y => -(Y - 1880) * PY;                          // world y: later years higher up
  const VMIN = .5, wx = v => XL + Math.max(0, Math.log(Math.max(VMIN, v) / VMIN) / Math.log(VMAX / VMIN)) * (XR - XL);
  const f1 = n => Math.round(n * 10) / 10, O = '#0A0F1E';
  const T = (x, y, s, t, fill, o = '') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="${s}" fill="${fill}" stroke="${O}" stroke-width="${s * .16}" paint-order="stroke" stroke-linejoin="round" ${o}>${t}</text>`;
  const SHORT = { 'United Kingdom': 'UK', 'Russian Empire': 'Russia', 'Soviet Russia': 'Sov. Russia', 'German Empire': 'Germany', 'Qing China': 'China', 'China (ROC)': 'China', 'Austria-Hungary': 'Austria-H.', 'Ottoman Empire': 'Ottoman', 'North Korea': 'N. Korea', 'South Korea': 'S. Korea', 'Saudi Arabia': 'Saudi', 'North Vietnam': 'N. Vietnam', 'West Germany': 'W. Germany' };
  /* top-view fighter pointing up, centred on (0,0), ~120 px long at scale 1 */
  function jetTop(c, flag, s, bank, t) {
    const fl = 1 + .25 * Math.sin(t * 30);
    return `<g transform="scale(${s.toFixed(3)}) rotate(${f1(bank)})">
      <path d="M-9,52 L0,${f1(52 + 46 * fl)} L9,52 Z" fill="url(#flameV)"/>
      <path d="M0,-62 Q10,-40 11,-10 L56,22 L56,34 L11,24 L10,44 L26,58 L26,64 L0,58 L-26,64 L-26,58 L-10,44 L-11,24 L-56,34 L-56,22 L-11,-10 Q-10,-40 0,-62 Z" fill="${c}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M0,-50 Q7,-34 6,-16 Q0,-10 -6,-16 Q-7,-34 0,-50 Z" fill="#9FE3FF" stroke="${O}" stroke-width="3"/>
      <path d="M0,-6 V40" stroke="${O}" stroke-opacity=".35" stroke-width="4"/>
      <use href="#fl_${flag}" x="20" y="16" width="27" height="18"/><rect x="20" y="16" width="27" height="18" fill="none" stroke="${O}" stroke-width="2"/>
      <use href="#fl_${flag}" x="-47" y="16" width="27" height="18"/><rect x="-47" y="16" width="27" height="18" fill="none" stroke="${O}" stroke-width="2"/>
    </g>`;
  }
  window.RACE_V_DEFS = `<linearGradient id="flameV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".45" stop-color="#FF9A2A"/><stop offset="1" stop-color="#FF3A1A" stop-opacity="0"/></linearGradient>`;
  /* cam: {z, fx, fy} world point shown at screen (540, 700); default follows the jets' row */
  window.drawRaceV = function (Y, t, cam, ev, opts = {}) {
    const z = cam.z, fx = cam.fx ?? 555, fy = cam.fy ?? (wy(Y) + 100);
    let g = `<rect width="1080" height="1920" fill="url(#sky)"/>`;
    for (let i = 0; i < 70; i++) { const sx = (i * 197) % 1080, sy = ((i * 431 + Y * PY * .35) % 1920); g += `<circle cx="${sx}" cy="${f1(sy)}" r="${1 + (i % 3)}" fill="#fff" opacity=".3"/>`; }
    let w = `<g transform="translate(540,1000) scale(${z.toFixed(3)}) translate(${f1(-fx)},${f1(-fy)})">`;
    // strength grid (vertical lines) + year ticks (horizontal)
    [1, 2, 5, 10, 20, 40].forEach(v => { w += `<path d="M${f1(wx(v))},${f1(wy(Y) - 400)} V${f1(wy(Y) + 2200)}" stroke="#fff" stroke-opacity=".08" stroke-width="2"/>${T(wx(v), wy(Y) + 1440, 26, v + '%', '#8FA3D8', 'stroke-width="0"')}`; });
    for (let yr = Math.floor(Y / 10) * 10 - 30; yr <= Y + 5; yr += 10) w += `<path d="M40,${f1(wy(yr))} H1040" stroke="#fff" stroke-opacity=".07" stroke-width="2"/>${T(70, wy(yr) - 10, 28, yr, '#8FA3D8', 'stroke-width="0"')}`;
    const jets = [];
    Object.keys(C).forEach(s => {
      const col = C[s].c; let p = '', segs = [];
      for (let yr = Math.max(1880, Math.floor(Y) - 26); yr <= Math.floor(Y); yr++) {
        if (!has(s, yr)) { if (p) segs.push(p); p = ''; continue; }
        p += `${p ? 'L' : 'M'}${f1(wx(S[s][yr]))},${f1(wy(yr))}`;
      }
      const v = val(s, Y);
      if (v !== null && p) p += `L${f1(wx(v))},${f1(wy(Y))}`;
      if (p) segs.push(p);
      segs.forEach(q => { w += `<path d="${q}" fill="none" stroke="${col}" stroke-width="24" stroke-opacity=".16" stroke-linecap="round" stroke-linejoin="round" filter="url(#blur4)"/><path d="${q}" fill="none" stroke="${col}" stroke-width="8" stroke-opacity=".85" stroke-linecap="round" stroke-linejoin="round"/>`; });
      if (v !== null) {
        for (let k = 1; k <= 7; k++) { const yy = Y - k * .16, vv = val(s, yy); if (vv === null) break; w += `<circle cx="${f1(wx(vv) + Math.sin(t * 9 + k + s.length) * 3)}" cy="${f1(wy(yy) + 40)}" r="${f1(6 + k * 3)}" fill="#fff" opacity="${f1((1 - k / 8) * 5) / 10}"/>`; }
        const v2 = val(s, Y - .5) ?? v, bank = Math.max(-28, Math.min(28, (wx(v) - wx(v2)) * .9));
        jets.push({ s, x: wx(v), y: wy(Y), v, bank });
      }
    });
    jets.sort((a, b) => b.v - a.v); jets.forEach((j, i) => j.rank = i + 1);
    // tags above the top-10 jets, staggered in rows so they don't collide
    const tagged = jets.filter(j => j.rank <= 10 || j.s === opts.focus).sort((a, b) => a.x - b.x);
    const rows = [];
    tagged.forEach(j => {
      const nm = C[j.s].nm(Math.floor(Y)), sh = SHORT[nm] || nm, wd = 70 + sh.length * 15;
      let r = 0; while (rows[r] !== undefined && rows[r] > j.x - wd / 2 - 6) r++; if (r > 2) return; rows[r] = j.x + wd / 2;
      const ty = j.y - 92 - r * 50;
      w += `<path d="M${f1(j.x)},${f1(j.y - 58)} V${f1(ty + 22)}" stroke="${C[j.s].c}" stroke-width="2" stroke-opacity=".6"/>`;
      w += `<g transform="translate(${f1(j.x - wd / 2)},${f1(ty - 22)})"><rect width="${wd}" height="44" rx="22" fill="#0A0F1E" fill-opacity=".85" stroke="${C[j.s].c}" stroke-width="3"/><text x="12" y="31" font-family="'Baloo 2', cursive" font-size="25" fill="#FFD93D">#${j.rank}</text><text x="${j.rank > 9 ? 56 : 46}" y="31" font-family="'Baloo 2', cursive" font-size="25" fill="#fff">${sh}</text></g>`;
    });
    jets.slice().reverse().forEach(j => {
      const bob = Math.sin(t * 4 + j.s.charCodeAt(0)) * 4;
      if (j.rank === 1) w += `<circle cx="${f1(j.x)}" cy="${f1(j.y)}" r="110" fill="url(#glow)" opacity=".55"/>`;
      w += `<g transform="translate(${f1(j.x)},${f1(j.y + bob)})">${jetTop(C[j.s].c, C[j.s].fl(Math.floor(Y)), j.rank === 1 ? .95 : j.rank <= 10 ? .72 : .5, j.bank, t)}</g>`;
    });
    w += '</g>';
    g += w;
    // leaderboard (top 5) top-right under the year (hidden while the camera zooms in)
    if (z < 1.2) { g += `<g transform="translate(700,370)"><rect width="350" height="${42 + 5 * 46}" rx="22" fill="#0A0F1E" fill-opacity=".78" stroke="#3A4A80" stroke-width="3"/>${T(175, 32, 26, 'TOP 5', '#FFD93D', 'stroke-width="0"')}`;
    jets.slice(0, 5).forEach((j, i) => { const nm = C[j.s].nm(Math.floor(Y)); g += `<use href="#fl_${C[j.s].fl(Math.floor(Y))}" x="18" y="${48 + i * 46}" width="42" height="28"/><text x="72" y="${71 + i * 46}" font-family="'Baloo 2', cursive" font-size="25" fill="#fff">${SHORT[nm] || nm}</text><text x="334" y="${71 + i * 46}" text-anchor="end" font-family="'Baloo 2', cursive" font-size="25" fill="${C[j.s].c}">${j.v.toFixed(1)}%</text>`; });
    g += '</g>'; }
    if (opts.jake) g += window.jakeCam(t, opts.jake.expr, opts.jake.pose);
    g += T(540, 110, 46, opts.title || 'MILITARY STRENGTH RACE', '#FFD93D') + T(540, 290, 190, Math.floor(Y), '#FFFFFF', 'letter-spacing="6"');
    g += `<text x="540" y="340" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="24" fill="#8FA3D8">Stronger → further right · Data: Correlates of War NMC v7</text>`;
    if (ev) g += `<g transform="translate(345,420)"><rect x="-325" y="-45" width="650" height="90" rx="24" fill="#E8324A" fill-opacity=".92" stroke="#fff" stroke-width="5"/>${T(0, 16, 40, ev, '#fff')}</g>`;
    return g;
  };
  window.jetFocusV = (s, Y) => { const v = val(s, Y); return v === null ? null : { x: wx(v), y: wy(Y) }; };
})();
