/* World3D: a small perspective camera for LifeToonDaily scenes. Places 3D positions on screen, draws a 3D floor
 * and solid boxes, and turns any 3D point into a 2D draw position + scale for the 2D rig (characters are
 * billboards: they keep their drawing, but grow and shrink with distance and sort by depth).
 *
 *   World3D.camera({x,y,z, yaw, pitch, f, cx, cy})   x right, y UP, z forward (into the picture).
 *       yaw: degrees, turns the camera left/right; pitch: degrees, + looks down; f: focal length in px.
 *   cam.proj(x,y,z) -> {sx, sy, z} or null if behind the camera
 *   cam.billboard(x,y,z, refZ=1000) -> {sx, sy, s, z}   s = refZ / depth, multiply the character scale by s
 *   cam.floor(x0,x1,z0,z1,step,colA,colB) -> svg of a tiled floor, far tiles first
 *   cam.box(x,y,z,w,h,d,{top,left,right,stroke}) -> {svg, z}   solid box; only faces toward the camera are drawn
 *   cam.sortItems(items) -> items sorted far to near (items need a .z)
 *
 * Works in the browser (window.World3D) and in Node (module.exports).
 */
(function (root) {
const OUT = '#2B2118';
const f = n => Math.round(n * 10) / 10;
const D = Math.PI / 180;

function camera(o) {
  const c = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, f: 900, cx: 540, cy: 960, ...o };
  const cy_ = Math.cos(c.yaw * D), sy_ = Math.sin(c.yaw * D), cp = Math.cos(c.pitch * D), sp = Math.sin(c.pitch * D);
  c.proj = (x, y, z) => {
    const dx = x - c.x, dy = y - c.y, dz = z - c.z;
    const x1 = dx * cy_ - dz * sy_, z1 = dx * sy_ + dz * cy_;
    const y2 = dy * cp + z1 * sp, z2 = cp * z1 - sp * dy;
    if (z2 < 5) return null;
    return { sx: c.cx + c.f * x1 / z2, sy: c.cy - c.f * y2 / z2, z: z2 };
  };
  c.billboard = (x, y, z, refZ = 1000) => {
    const p = c.proj(x, y, z); if (!p) return null;
    return { sx: p.sx, sy: p.sy, s: (refZ / p.z) * (c.f / 880), z: p.z }; // zoom (focal length) also scales the billboards
  };
  c.floor = (x0, x1, z0, z1, step = 200, colA = '#C9B98C', colB = '#BBA978') => {
    const quads = [];
    for (let z = z0; z < z1; z += step) for (let x = x0; x < x1; x += step) {
      const pts = [c.proj(x, 0, z), c.proj(x + step, 0, z), c.proj(x + step, 0, z + step), c.proj(x, 0, z + step)];
      if (pts.some(p => !p)) continue;
      const zc = (z + step / 2);
      quads.push({ z: zc, pts, col: ((Math.floor(x / step) + Math.floor(z / step)) & 1) ? colA : colB });
    }
    quads.sort((a, b) => b.z - a.z);
    return quads.map(q => `<path d="M${q.pts.map(p => f(p.sx) + ',' + f(p.sy)).join(' L')} Z" fill="${q.col}" stroke="${OUT}" stroke-opacity=".18" stroke-width="2"/>`).join('');
  };
  c.box = (x, y, z, w, h, d, o2 = {}) => {
    const x0 = x - w / 2, x1 = x + w / 2, y0 = y, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2;
    const faces = [
      { n: [0, 1, 0], p: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], col: o2.top || '#E8D9B0' },
      { n: [0, 0, -1], p: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], col: o2.left || '#C9AE7E' },
      { n: [-1, 0, 0], p: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], col: o2.right || '#B39663' },
      { n: [0, 0, 1], p: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], col: o2.left || '#C9AE7E' },
      { n: [1, 0, 0], p: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], col: o2.right || '#B39663' },
    ];
    let g = '', zs = 0, cnt = 0;
    for (const fc of faces) {
      const cen = fc.p.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4, a[2] + p[2] / 4], [0, 0, 0]);
      const toCam = [c.x - cen[0], c.y - cen[1], c.z - cen[2]];
      if (fc.n[0] * toCam[0] + fc.n[1] * toCam[1] + fc.n[2] * toCam[2] <= 0) continue;
      const pts = fc.p.map(p => c.proj(...p)); if (pts.some(p => !p)) continue;
      zs += pts.reduce((a, p) => a + p.z, 0) / 4; cnt++;
      g += `<path d="M${pts.map(p => f(p.sx) + ',' + f(p.sy)).join(' L')} Z" fill="${fc.col}" stroke="${o2.stroke || OUT}" stroke-width="${o2.sw || 4}" stroke-linejoin="round"/>`;
    }
    return { svg: g, z: cnt ? zs / cnt : c.proj(x, y, z) ? c.proj(x, y, z).z : 1e9 };
  };
  c.sortItems = items => items.slice().sort((a, b) => b.z - a.z);
  return c;
}
const World3D = { camera, orbit: (cx, cz, r, deg) => ({ x: cx + Math.sin(deg * D) * r, z: cz + Math.cos(deg * D) * r }) };
if (typeof module !== 'undefined') module.exports = World3D; else root.World3D = World3D;
})(typeof window !== 'undefined' ? window : globalThis);
