window.DURATION = 4;
window.EXTRA_DEFS = window.RACE_DEFS;
const SHOTS = [
  { Y: 1880.6, cam: { z: 1 }, ev: null, jake: 'happy' },
  { Y: 1918.3, cam: { z: 1.55, foc: 'GMY' }, ev: 'WWI: Germany mobilises', jake: 'surprised' },
  { Y: 1944.4, cam: { z: 1.6, foc: 'USA' }, ev: 'WWII: the USA takes the lead', jake: 'laugh' },
  { Y: 1992.2, cam: { z: 1.0 }, ev: '1991: the Soviet Union collapses', jake: 'surprised' }
];
window.frame = function (t) {
  const s = SHOTS[Math.min(3, Math.floor(t))];
  let cam = { z: s.cam.z };
  if (s.cam.foc) { const p = window.jetFocus(s.cam.foc, s.Y); cam.fx = p.x - 120; cam.fy = p.y; }
  document.getElementById('root').innerHTML = window.drawRace(s.Y, t, cam, s.ev, { focus: s.cam.foc, jake: { expr: s.jake } });
};
