/* Asia military VS: flags, big waving flag backgrounds, VS screen, why-card, commentator desk. Code-drawn, 0 credits.
 * Needs window.BR (data/bracket.json) and the ToonRig. */
(function () {
  const O = '#0A0F1E', f1 = n => Math.round(n * 10) / 10;
  const T = (x, y, s, t, fill, o = '') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="${s}" fill="${fill}" stroke="${O}" stroke-width="${s * .16}" paint-order="stroke" stroke-linejoin="round" ${o}>${t}</text>`;
  const star = (cx, cy, r, fill, rot = -Math.PI / 2) => { let p = ''; for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 ? r * .4 : r; p += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`; } return `<path d="${p}Z" fill="${fill}"/>`; };
  /* 60x40 flags */
  const FL = {
    CHN: `<rect width="60" height="40" fill="#DE2910"/>${star(10, 10, 6, '#FFDE00')}${[[20, 4], [24, 8], [24, 14], [20, 18]].map(([x, y]) => star(x, y, 2, '#FFDE00')).join('')}`,
    IND: `<rect width="60" height="14" fill="#FF9933"/><rect y="13" width="60" height="14" fill="#fff"/><rect y="26" width="60" height="14" fill="#138808"/><circle cx="30" cy="20" r="5" fill="none" stroke="#000080" stroke-width="1.2"/>${Array.from({ length: 12 }, (_, i) => `<path d="M30,20 L${(30 + Math.cos(i * Math.PI / 6) * 5).toFixed(2)},${(20 + Math.sin(i * Math.PI / 6) * 5).toFixed(2)}" stroke="#000080" stroke-width=".6"/>`).join('')}`,
    KOR: `<rect width="60" height="40" fill="#fff"/><path d="M22,20 a8,8 0 0 1 16,0 Z" fill="#CD2E3A"/><path d="M22,20 a8,8 0 0 0 16,0 Z" fill="#0047A0"/>${[[9, 8], [51, 8], [9, 32], [51, 32]].map(([x, y]) => `<path d="M${x - 5},${y - 3} h10 M${x - 5},${y} h10 M${x - 5},${y + 3} h10" stroke="#000" stroke-width="1.6"/>`).join('')}`,
    JPN: `<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="12" fill="#BC002D"/>`,
    TUR: `<rect width="60" height="40" fill="#E30A17"/><circle cx="22" cy="20" r="10" fill="#fff"/><circle cx="25" cy="20" r="8" fill="#E30A17"/>${star(36, 20, 5, '#fff', 0)}`,
    IDN: `<rect width="60" height="20" fill="#CE1126"/><rect y="20" width="60" height="20" fill="#fff"/>`,
    PAK: `<rect width="60" height="40" fill="#01411C"/><rect width="15" height="40" fill="#fff"/><circle cx="38" cy="20" r="10" fill="#fff"/><circle cx="41" cy="18" r="9" fill="#01411C"/>${star(42, 14, 3.5, '#fff', -.4)}`,
    ISR: `<rect width="60" height="40" fill="#fff"/><rect y="5" width="60" height="5" fill="#0038B8"/><rect y="30" width="60" height="5" fill="#0038B8"/><path d="M30,13 L36,23.5 H24 Z M30,27 L24,16.5 H36 Z" fill="none" stroke="#0038B8" stroke-width="1.6"/>`,
    IRN: `<rect width="60" height="14" fill="#239F40"/><rect y="13" width="60" height="14" fill="#fff"/><rect y="26" width="60" height="14" fill="#DA0000"/><path d="M27,15 q3,5 0,10 M33,15 q-3,5 0,10 M30,14 v12" stroke="#DA0000" stroke-width="1.6" fill="none"/>`,
    TWN: `<rect width="60" height="40" fill="#FE0000"/><rect width="30" height="20" fill="#000095"/><circle cx="15" cy="10" r="5" fill="#fff"/>`,
    VNM: `<rect width="60" height="40" fill="#DA251D"/>${star(30, 21, 11, '#FFCD00')}`,
    THA: `<rect width="60" height="40" fill="#A51931"/><rect y="6.67" width="60" height="26.67" fill="#F4F5F8"/><rect y="13.33" width="60" height="13.33" fill="#2D2A4A"/>`,
    SAU: `<rect width="60" height="40" fill="#006C35"/><path d="M14,15 q4,-4 8,0 t8,0 t8,0 t8,0 M16,19 h28" stroke="#fff" stroke-width="2" fill="none"/><path d="M14,27 h30 l4,-2" stroke="#fff" stroke-width="2" fill="none"/>`,
    PRK: `<rect width="60" height="40" fill="#024FA2"/><rect y="7" width="60" height="26" fill="#fff"/><rect y="9" width="60" height="22" fill="#ED1C27"/><circle cx="21" cy="20" r="8" fill="#fff"/>${star(21, 20, 7, '#ED1C27')}`
  };
  const STRIPS = 48;
  window.VS_DEFS = Object.entries(FL).map(([k, v]) => `<symbol id="f_${k}" viewBox="0 0 60 40" preserveAspectRatio="none">${v}</symbol>`).join('')
    + Array.from({ length: STRIPS }, (_, i) => `<clipPath id="vs${i}" clipPathUnits="objectBoundingBox"><rect x="${(i / STRIPS - .002).toFixed(4)}" y="-0.2" width="${(1 / STRIPS + .006).toFixed(4)}" height="1.4"/></clipPath>`).join('')
    + `<linearGradient id="dimTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></linearGradient>
       <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0A0"/><stop offset=".5" stop-color="#F2C230"/><stop offset="1" stop-color="#A87A10"/></linearGradient>
       <filter id="neon"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  /* big waving flag filling a box: vertical strips shifted on a travelling wave, with fold shading */
  window.bigFlag = function (code, x, y, w, h, t, ph = 0) {
    let g = `<g>`;
    for (let i = 0; i < STRIPS; i++) {
      const u = i / STRIPS, a = t * 4.2 - u * 7 + ph, dy = Math.sin(a) * h * .022 * (.3 + u), sh = Math.cos(a) * .13;
      g += `<g transform="translate(0,${dy.toFixed(1)})"><use href="#f_${code}" x="${x}" y="${y}" width="${w}" height="${h}" clip-path="url(#vs${i})"/><rect x="${f1(x + u * w - 1)}" y="${y}" width="${f1(w / STRIPS + 2)}" height="${h}" fill="${sh > 0 ? '#fff' : '#000'}" opacity="${Math.abs(sh).toFixed(2)}"/></g>`;
    }
    return g + '</g>';
  };
  const B = () => window.BR, NM = c => B().names[c], ST = c => B().stats[c];
  const fmt = (f, v) => f === 'budget_usd' ? (v >= 1e11 ? `$${(v / 1e9).toFixed(0)}B` : `$${(v / 1e9).toFixed(1)}B`) : v.toLocaleString('en-US');
  /* VS screen: two huge waving flags, names, ranks, VS badge */
  window.vsScreen = function (fi, t, p = 1) {
    const F = B().fights[fi], a = F.champ, b = F.chal;
    let g = window.bigFlag(a, -60, -40, 1200, 860, t) + window.bigFlag(b, -60, 780, 1200, 860, t, 2);
    g += `<rect width="1080" height="1920" fill="url(#dimTop)"/><path d="M0,790 L1080,730 L1080,880 L0,940 Z" fill="${O}"/>`;
    const bad = (x, y, txt, c) => `<g transform="translate(${x},${y})"><rect x="-150" y="-36" width="300" height="72" rx="20" fill="${c}" stroke="#fff" stroke-width="4"/>${T(0, 16, 40, txt, '#fff', 'stroke-width="0"')}</g>`;
    g += T(540, 150, 52, `FIGHT ${fi + 1} OF ${B().fights.length}`, '#FFD93D');
    g += T(540, 430, NM(a).length > 10 ? 110 : 130, NM(a).toUpperCase(), '#fff') + bad(540, 520, `🏆 CHAMP · #${ST(a).rank}`, '#C23B3B');
    g += T(540, 1150, NM(b).length > 10 ? 110 : 130, NM(b).toUpperCase(), '#fff') + bad(540, 1240, `🥊 CHALLENGER · #${ST(b).rank}`, '#1F5FD0');
    const s = .6 + .4 * p;
    g += `<g transform="translate(540,835) rotate(-8) scale(${s.toFixed(3)})"><circle r="140" fill="#FFD93D" stroke="${O}" stroke-width="12" filter="url(#neon)"/>${T(0, 50, 140, 'VS', '#E8324A', 'stroke-width="18"')}</g>`;
    return g;
  };
  /* stat duel: bars for each stat, winner side lit */
  window.statDuel = function (fi, t, p = 1) {
    const F = B().fights[fi], a = F.champ, b = F.chal, A = ST(a), Bs = ST(b);
    let g = window.bigFlag(a, -60, -40, 600, 2000, t) + window.bigFlag(b, 540, -40, 600, 2000, t, 2) + `<rect width="1080" height="1920" fill="#000" opacity=".55"/>`;
    g += T(540, 140, 50, 'STAT DUEL', '#FFD93D') + T(270, 240, 54, NM(a), '#fff') + T(810, 240, 54, NM(b), '#fff');
    const rows = [['active', 'Active troops'], ['aircraft', 'Aircraft'], ['fighters', 'Fighter jets'], ['tanks', 'Tanks'], ['naval', 'Naval vessels'], ['submarines', 'Submarines'], ['budget_usd', 'Defence budget']];
    rows.forEach(([f, lab], i) => {
      const y = 340 + i * 150, va = A[f] || 0, vb = Bs[f] || 0, mx = Math.max(va, vb, 1), k = Math.min(1, Math.max(0, p * 7 - i));
      const wa = 270 * va / mx * k, wb = 270 * vb / mx * k;
      g += window.ICON[f](540, y + 42, 74) + T(540, y - 4, 30, lab, '#CFD8F0', 'stroke-width="0"');
      g += `<rect x="${f1(495 - wa)}" y="${y + 20}" width="${f1(wa)}" height="44" rx="12" fill="${va >= vb ? '#FFD93D' : '#8892B0'}"/><rect x="585" y="${y + 20}" width="${f1(wb)}" height="44" rx="12" fill="${vb >= va ? '#FFD93D' : '#8892B0'}"/>`;
      g += T(480 - wa, y + 56, 30, fmt(f, va), '#fff', 'text-anchor="end"').replace('text-anchor="middle" ', '') + T(600 + wb, y + 56, 30, fmt(f, vb), '#fff').replace('text-anchor="middle"', 'text-anchor="start"');
    });
    g += T(540, 1430, 34, `PowerIndex (lower = stronger): ${A.pwrindx.toFixed(4)} vs ${Bs.pwrindx.toFixed(4)}`, '#fff', 'stroke-width="0"');
    return g;
  };
  /* why-card */
  window.whyCard = function (fi, t, p = 1) {
    const F = B().fights[fi], w = F.winner, l = F.loser;
    let g = window.bigFlag(w, -80, -60, 1240, 2040, t) + `<rect width="1080" height="1920" fill="#000" opacity=".35"/>`;
    const s = .85 + .15 * p;
    g += `<g opacity="${p.toFixed(2)}" transform="translate(540,800) scale(${s.toFixed(3)}) translate(-540,-800)"><rect x="60" y="230" width="960" height="1130" rx="44" fill="#FFF8EA" stroke="${O}" stroke-width="8"/>`;
    g += `<rect x="60" y="230" width="960" height="170" rx="44" fill="#E8324A"/><rect x="60" y="340" width="960" height="60" fill="#E8324A"/>`;
    g += `<use href="#f_${w}" x="100" y="262" width="150" height="100"/><rect x="100" y="262" width="150" height="100" fill="none" stroke="#fff" stroke-width="4"/>`;
    g += `<text x="280" y="310" font-family="'Baloo 2', cursive" font-size="40" fill="#FFE3A3">WHY</text><text x="280" y="372" font-family="'Baloo 2', cursive" font-size="${NM(w).length > 10 ? 54 : 64}" fill="#fff">${NM(w).toUpperCase()} WINS</text>`;
    g += `<g transform="translate(860,315) rotate(8)"><rect x="-120" y="-40" width="240" height="80" rx="18" fill="#FFD93D" stroke="${O}" stroke-width="5"/>${T(0, 14, 34, F.margin, O, 'stroke-width="0"')}</g>`;
    g += `<text x="110" y="470" font-family="'Baloo 2', cursive" font-size="42" fill="${O}">🏅 Rank #${F.wrank} vs #${F.lrank} (${NM(l)})</text>`;
    g += `<text x="110" y="525" font-family="'Patrick Hand', cursive" font-size="36" fill="#555">PowerIndex ${F.wpi.toFixed(4)} vs ${F.lpi.toFixed(4)} (lower = stronger)</text>`;
    F.why.forEach((line, i) => { const y = 620 + i * 130; g += `<rect x="100" y="${y - 52}" width="880" height="104" rx="24" fill="#E7F8EA" stroke="#2E9C5A" stroke-width="4"/>${window.ICON[F.whyf[i]](160, y, 84)}<text x="220" y="${y + 14}" font-family="'Baloo 2', cursive" font-size="${line.length > 34 ? 36 : 40}" fill="#1E6A3A">${line}</text>`; });
    F.but.forEach((line, i) => { const y = 1030; g += `<rect x="100" y="${y - 52}" width="880" height="104" rx="24" fill="#FFF0E0" stroke="#E08A2A" stroke-width="4"/>${F.butf ? window.ICON[F.butf](160, y, 84) : ''}<text x="${F.butf ? 220 : 130}" y="${y + 12}" font-family="'Baloo 2', cursive" font-size="${line.length > 50 ? 26 : line.length > 40 ? 30 : 34}" fill="#8A4A10">But ${line}</text>`; });
    g += `<text x="540" y="1180" text-anchor="middle" font-family="'Patrick Hand', cursive" font-size="30" fill="#666">Global Firepower 2026 ranking · stats on paper only</text>`;
    g += `<text x="540" y="1225" text-anchor="middle" font-family="'Patrick Hand', cursive" font-size="30" fill="#666">(nuclear weapons are not counted)</text>`;
    return g + '</g>';
  };
  /* commentator desk at the bottom: Jake, Emma, Kwame, Budi with headsets; `who` is talking */
  window.desk = function (t, who, expr = 'happy') {
    const R = window.ToonRig, crew = [['emma', 150, 'emma_casual'], ['jake', 405, 'jake_explorer'], ['kwame', 675, 'kwame_casual'], ['budi', 930, 'budi_casual']];
    let g = `<rect x="0" y="1580" width="1080" height="340" fill="#141A33"/><rect x="0" y="1580" width="1080" height="8" fill="#FFD93D"/>`;
    crew.forEach(([id, x, outfit], i) => {
      const talking = id === who, face = talking ? (Math.floor(t * 9) % 2 ? 'talkA' : 'talkO') : expr;
      if (talking) g += `<ellipse cx="${x}" cy="1720" rx="120" ry="150" fill="#FFD93D" opacity=".25"/>`;
      g += R.draw(id, { x, y: 2140, scale: .95, pose: talking ? R.MOVES.talkFront(t) : R.MOVES.idleFront(t + i), expr: face, outfit, blink: ((t * .93 + i) % 3.4) < .12, t });
      const hx = x, hy = 1640;   // headset
      g += `<path d="M${hx - 62},${hy + 20} Q${hx},${hy - 70} ${hx + 62},${hy + 20}" fill="none" stroke="#222" stroke-width="10"/><rect x="${hx - 76}" y="${hy + 8}" width="22" height="40" rx="8" fill="#333"/><rect x="${hx + 54}" y="${hy + 8}" width="22" height="40" rx="8" fill="#333"/><path d="M${hx - 66},${hy + 44} q10,40 46,46" fill="none" stroke="#333" stroke-width="5"/><circle cx="${hx - 18}" cy="${hy + 90}" r="7" fill="#333"/>`;
    });
    g += `<rect x="0" y="1800" width="1080" height="120" fill="#1F2A55" stroke="${O}" stroke-width="4"/><text x="540" y="1872" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="40" fill="#FFD93D">🎙️ JAKE &amp; FRIENDS · ${window.DESK_TITLE || 'ASIA MILITARY VS'}</text>`;
    return g;
  };
  /* hall of fame: Asia's top 5 by GFP 2026, with tournament wins and stand-out stat */
  window.hallOfFame = function (t, p = 1) {
    const S = B().stats, F = B().fights, wins = {};
    F.forEach(f => wins[f.winner] = (wins[f.winner] || 0) + 1);
    const top = Object.keys(S).sort((a, b) => S[a].rank - S[b].rank).slice(0, 5);
    const LAB = { active: 'active troops', aircraft: 'aircraft', fighters: 'fighter jets', tanks: 'tanks', naval: 'naval vessels', submarines: 'submarines', budget_usd: 'defence budget' };
    let g = window.bigFlag(top[0], -80, -60, 1240, 2040, t) + `<rect width="1080" height="1920" fill="#000" opacity=".6"/>`;
    g += `<g transform="translate(540,150)">${T(0, 0, 50, '🏛️ HALL OF FAME', '#FFD93D')}${T(0, 70, 40, "Asia's 5 strongest militaries (GFP 2026)", '#fff')}</g>`;
    top.forEach((c, i) => {
      const k = Math.min(1, Math.max(0, p * 6 - i * .8)), y = 250 + i * 228, x = 60 + (1 - k) * 1100;
      // stand-out stat: the field where this country ranks best among the 14
      let best = null, bestR = 99;
      Object.keys(LAB).forEach(fl => { const r = Object.keys(S).filter(o => (S[o][fl] || 0) > (S[c][fl] || 0)).length + 1; if (r < bestR) { bestR = r; best = fl; } });
      g += `<g transform="translate(${f1(x)},${y})"><rect width="960" height="208" rx="34" fill="${i === 0 ? 'url(#gold)' : '#FFF8EA'}" stroke="${O}" stroke-width="6"/>`;
      g += `<text x="40" y="132" font-family="'Baloo 2', cursive" font-size="96" fill="${O}">${i + 1}</text><use href="#f_${c}" x="120" y="40" width="180" height="120"/><rect x="120" y="40" width="180" height="120" fill="none" stroke="${O}" stroke-width="4"/>`;
      g += `<text x="330" y="88" font-family="'Baloo 2', cursive" font-size="54" fill="${O}">${NM(c)}</text><text x="330" y="138" font-family="'Baloo 2', cursive" font-size="32" fill="#555">GFP #${S[c].rank} · ${wins[c] || 0} win${wins[c] === 1 ? '' : 's'} here</text>`;
      g += `${window.ICON[best](360, 180, 46)}<text x="395" y="192" font-family="'Baloo 2', cursive" font-size="30" fill="#1E6A3A">#${bestR} in Asia: ${fmt(best, S[c][best])} ${LAB[best]}</text></g>`;
    });
    return g;
  };
  window.bubble = function (who, txt) {
    const X = { emma: 150, jake: 405, kwame: 675, budi: 930 }[who] || 540;
    const words = txt.split(' '), lines = []; let cur = '';
    words.forEach(w => { if ((cur + ' ' + w).trim().length > 30) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }); if (cur.trim()) lines.push(cur.trim());
    const h = 26 + lines.length * 50, y0 = 1540 - h;
    let g = `<path d="M${X - 20},${y0 + h - 4} L${X},${y0 + h + 40} L${X + 24},${y0 + h - 4} Z" fill="#fff" stroke="${O}" stroke-width="4"/><rect x="40" y="${y0}" width="1000" height="${h}" rx="26" fill="#fff" stroke="${O}" stroke-width="4"/><path d="M${X - 18},${y0 + h - 4} L${X + 22},${y0 + h - 4}" stroke="#fff" stroke-width="8"/>`;
    lines.forEach((l, k) => g += `<text x="540" y="${y0 + 58 + k * 50}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="40" fill="${O}">${l}</text>`);
    return g;
  };
})();
