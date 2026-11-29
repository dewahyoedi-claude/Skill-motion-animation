window.DURATION = 4;
window.EXTRA_DEFS = window.RACE_DEFS + window.RACE_V_DEFS;
const SHOTS = [
  { Y: 1880.6, z: 1, ev: null, jake: 'happy' },
  { Y: 1918.3, z: 1.45, foc: 'GMY', ev: 'WWI: Germany mobilises', jake: 'surprised' },
  { Y: 1944.4, z: 1.45, foc: 'USA', ev: 'WWII: USA takes the lead', jake: 'laugh' },
  { Y: 1992.2, z: 1, ev: '1991: the USSR collapses', jake: 'surprised' }
];
window.frame = function (t) {
  const s = SHOTS[Math.min(3, Math.floor(t))];
  const cam = { z: s.z };
  if (s.foc) { const p = window.jetFocusV(s.foc, s.Y); cam.fx = Math.min(p.x, 1080 - 540 / s.z); cam.fy = p.y + 100; }
  document.getElementById('root').innerHTML = window.drawRaceV(s.Y, t, cam, s.ev, { focus: s.foc, jake: { expr: s.jake } });
};
