/* lib3d.js: realistic PBR sets for LifeToonDaily (three.js, runs in headless Chromium on SwiftShader).
 *
 * World convention (same as World3D): metres, x right, y UP, z FORWARD (into the picture). Every helper takes world
 * coordinates and flips z for three.js internally, so set code never thinks about three's -z camera.
 *
 *   L.mat(id, {tile, tint, rough, metal, nscale, side, emissive, emissiveI, physical, aoI, envI})   ambientCG PBR material
 *        tile = metres covered by one texture repeat. Geometry built by the helpers gets world-space box UVs, so
 *        every surface keeps the true texture scale whatever its size.
 *   L.plain({color, rough, metal, ...})                  untextured MeshStandard / MeshPhysical material
 *   L.box(x0,x1, y0,y1, z0,z1, mat, o)                    static box (batched and merged per material by L.flush)
 *   L.cyl(x,y0,z, r,h, mat, {seg, r2, open})              static cylinder / cone frustum
 *   L.lathe(x,y,z, [[r,y],...], mat, seg)                 turned shape (columns, pots, stanchions)
 *   L.geo(geometry, mat, {dynamic})                       any geometry already in world coords (z forward)
 *   L.terrain(x0,x1,z0,z1, nx,nz, h(x,z), mat)            height field; returns mesh with .setH(fn) for animation
 *   await L.model(name)                                    Poly Haven glTF from the cache (real-world metres)
 *   L.place(model, x,y,z, {s, ry, fit, parent})          clone a model; fit = target height in metres
 *   await L.sky(name, {bg, env, rot})                     Poly Haven HDRI as background + image-based lighting
 *   L.sun([dx,dy,dz], I, color, {cx, cz, r, map})        shadow-casting sun (direction it shines FROM)
 *   L.canvasTex(w,h, draw(ctx))                           painted texture (signs, murals, decals)
 *   L.smokeTex()                                           soft puff texture for sprites (smoke, dust, ash clouds)
 *   L.flush()                                              merge the static batches into the scene (call at the end of build)
 * A set builder: async (L, THREE) => ({ scene, update(t, shot) }) ; L.scene is a fresh THREE.Scene per set.
 */
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const DEG = Math.PI / 180;

export function boot(SETS, CFG) {
  const W = CFG.width || 1080, H = CFG.height || 1920;
  const canvas = document.getElementById('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const camera = new THREE.PerspectiveCamera(60, W / H, 0.05, 6000); camera.rotation.order = 'YXZ';
  const pmrem = new THREE.PMREMGenerator(renderer);
  const texLoader = new THREE.TextureLoader(), gltfLoader = new GLTFLoader(), rgbe = new RGBELoader();
  const A = CFG.assets.replace(/\/$/, '');
  const TEX = new Map(), MODELS = new Map(), HDR = new Map();

  function makeLib() {
    const scene = new THREE.Scene();
    const batches = new Map();   // material -> [geometry]
    const L = { THREE, scene, renderer, camera, DEG };
    const V = (x, y, z) => new THREE.Vector3(x, y, -z);
    L.V = V;
    async function loadTex(path, srgb) {
      if (TEX.has(path)) return TEX.get(path);
      const p = texLoader.loadAsync(path).then(t => {
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
      }).catch(() => null);
      TEX.set(path, p); return p;
    }
    const pending = [];
    // A material is returned at once; its maps arrive before the first render (L.ready awaits them).
    L.mat = (id, o = {}) => {
      const M = o.physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
      const m = new M({ color: o.tint ? new THREE.Color(o.tint) : 0xffffff, roughness: o.rough ?? 1, metalness: o.metal ?? 0,
        side: o.side ?? THREE.FrontSide, envMapIntensity: o.envI ?? 1, ...(o.physical || {}) });
      if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.emissiveI ?? 1; }
      m.userData.tile = o.tile || 2;
      const base = `${A}/tex/${id}/${id}_1K-JPG_`;
      pending.push((async () => {
        const [c, n, r, ao, me] = await Promise.all([loadTex(base + 'Color.jpg', true), loadTex(base + 'NormalGL.jpg'), loadTex(base + 'Roughness.jpg'),
          loadTex(base + 'AmbientOcclusion.jpg'), o.metalMap ? loadTex(base + 'Metalness.jpg') : null]);
        const only = o.only || 'cnra';   // which maps to use: c(olor) n(ormal) r(oughness) a(o)
        if (c && only.includes('c')) m.map = c; if (n && only.includes('n')) { m.normalMap = n; m.normalScale.set(o.nscale ?? 1, o.nscale ?? 1); }
        if (r && only.includes('r')) m.roughnessMap = r; if (ao && only.includes('a')) { m.aoMap = ao; m.aoMapIntensity = o.aoI ?? 1; } if (me) { m.metalnessMap = me; m.metalness = 1; }
        m.needsUpdate = true;
      })());
      return m;
    };
    L.plain = (o = {}) => {
      const M = o.physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
      const { physical, tile, ...rest } = o;
      const m = new M({ roughness: 0.6, metalness: 0, ...rest, ...(physical || {}) }); m.userData.tile = tile || 2; return m;
    };
    // world-space box mapping: pick the plane the face is most aligned with
    L.worldUV = (g, tile, off = [0, 0]) => {
      const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) {
        const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
        let u, v;
        if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); }
        else if (ax >= az) { u = p.getZ(i) * Math.sign(n.getX(i) || 1); v = p.getY(i); }
        else { u = -p.getX(i) * Math.sign(n.getZ(i) || 1); v = p.getY(i); }
        uv[i * 2] = u / tile + off[0]; uv[i * 2 + 1] = v / tile + off[1];
      }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
    };
    const keep = g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; };
    // mirroring z flips the triangle winding: swap two corners of every triangle so faces still point outwards
    const rewind = g => { for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], n = a.itemSize, arr = a.array;
      for (let t = 0; t < a.count; t += 3) for (let c = 0; c < n; c++) { const i1 = (t + 1) * n + c, i2 = (t + 2) * n + c, tmp = arr[i1]; arr[i1] = arr[i2]; arr[i2] = tmp; } } return g; };
    L.geo = (g, mat, o = {}) => {   // g is in world coords with z FORWARD: flip it here
      g = keep(g); g.scale(1, 1, -1); rewind(g);
      if (!o.keepUV) L.worldUV(g, mat.userData.tile || 2, o.uvOff);
      if (o.dynamic) { const m = new THREE.Mesh(g, mat); m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; (o.parent || scene).add(m); return m; }
      const key = mat.uuid + (o.cast === false ? 'n' : '');
      if (!batches.has(key)) batches.set(key, { mat, cast: o.cast ?? true, geos: [] });
      batches.get(key).geos.push(g); return null;
    };
    L.box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => {
      const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
      if (o.rot) { g.rotateY(o.rot * DEG); }
      g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return L.geo(g, mat, o);
    };
    L.cyl = (x, y0, z, r, h, mat, o = {}) => {
      const g = new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg || 24, o.hseg || 1, !!o.open); g.translate(x, y0 + h / 2, z); return L.geo(g, mat, o);
    };
    L.sphere = (x, y, z, r, mat, o = {}) => { const g = new THREE.SphereGeometry(r, o.seg || 24, o.seg2 || 16); if (o.sy) g.scale(1, o.sy, 1); g.translate(x, y, z); return L.geo(g, mat, o); };
    L.lathe = (x, y, z, prof, mat, o = {}) => {
      const g = new THREE.LatheGeometry(prof.map(([r, yy]) => new THREE.Vector2(r, yy)), o.seg || 32); g.translate(x, y, z); return L.geo(g, mat, o);
    };
    L.tube = (pts, r, mat, o = {}) => {
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), o.n || 32, r, o.seg || 8, false); return L.geo(g, mat, o);
    };
    L.terrain = (x0, x1, z0, z1, nx, nz, h, mat, o = {}) => {
      const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2);   // now in xz, y up; plane z runs +-
      g.translate((x0 + x1) / 2, 0, -(z0 + z1) / 2);   // three coords
      const p = g.attributes.position;
      const apply = fn => { for (let i = 0; i < p.count; i++) p.setY(i, fn(p.getX(i), -p.getZ(i))); p.needsUpdate = true; g.computeVertexNormals(); };
      apply(h);
      const tile = mat.userData.tile || 2, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / tile, p.getZ(i) / tile);
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = o.cast ?? false; (o.parent || scene).add(m);
      m.setH = apply; return m;
    };
    L.model = async name => {
      if (!MODELS.has(name)) MODELS.set(name, gltfLoader.loadAsync(`${A}/models/${name}/${name}.gltf`).then(g => {
        g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 4; } });
        const bb = new THREE.Box3().setFromObject(g.scene); g.scene.userData.bb = bb; return g.scene;
      }));
      return MODELS.get(name);
    };
    L.place = (src, x, y, z, o = {}) => {
      const m = src.clone(); const bb = src.userData.bb, ht = bb.max.y - bb.min.y;
      const s = o.fit ? o.fit / ht : (o.s || 1);
      m.scale.setScalar(s); if (o.sx) m.scale.x *= o.sx;
      m.rotation.y = -(o.ry || 0) * DEG; m.position.set(x, y - bb.min.y * s, -z);
      if (o.tint) m.traverse(q => { if (q.isMesh) { q.material = q.material.clone(); q.material.color.multiply(new THREE.Color(o.tint)); } });
      if (o.shadow === false) m.traverse(q => { if (q.isMesh) q.castShadow = false; });
      (o.parent || scene).add(m); return m;
    };
    L.sky = async (name, o = {}) => {
      if (!HDR.has(name)) HDR.set(name, rgbe.loadAsync(`${A}/hdri/${name}_2k.hdr`).then(t => { t.mapping = THREE.EquirectangularReflectionMapping; return { t, env: pmrem.fromEquirectangular(t).texture }; }));
      const h = await HDR.get(name);
      if (o.bg !== false) { scene.background = h.t; scene.backgroundIntensity = o.bgI ?? 1; }
      scene.environment = h.env; scene.environmentIntensity = o.envI ?? 1;
      if (o.rot) { scene.backgroundRotation.y = o.rot * DEG; scene.environmentRotation.y = o.rot * DEG; }
      return h;
    };
    L.sun = (dir, I = 3, color = 0xfff1e0, o = {}) => {
      const s = new THREE.DirectionalLight(color, I); const r = o.r || 30, cx = o.cx || 0, cz = o.cz || 0, cy = o.cy || 0;
      const d = new THREE.Vector3(dir[0], dir[1], -dir[2]).normalize();
      s.position.set(cx, cy, -cz).addScaledVector(d, r * 3); s.target.position.set(cx, cy, -cz);
      s.castShadow = true; s.shadow.mapSize.set(o.map || 2048, o.map || 2048);
      Object.assign(s.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: r * 7 });
      s.shadow.bias = o.bias ?? -0.0004; s.shadow.normalBias = o.nbias ?? 0.02; s.shadow.radius = 3;
      scene.add(s, s.target); return s;
    };
    L.point = (x, y, z, color, I, dist, o = {}) => {
      const p = new THREE.PointLight(color, I, dist, 2); p.position.set(x, y, -z);
      if (o.shadow) { p.castShadow = true; p.shadow.mapSize.set(o.map || 512, o.map || 512); p.shadow.bias = -0.002; }
      scene.add(p); return p;
    };
    L.spot = (x, y, z, tx, ty, tz, color, I, o = {}) => {
      const s = new THREE.SpotLight(color, I, o.dist || 0, (o.angle || 30) * DEG, o.pen ?? 0.5, 2);
      s.position.set(x, y, -z); s.target.position.set(tx, ty, -tz);
      if (o.shadow !== false) { s.castShadow = true; s.shadow.mapSize.set(o.map || 1024, o.map || 1024); s.shadow.bias = -0.0005; }
      scene.add(s, s.target); return s;
    };
    L.canvasTex = (w, h, draw, srgb = true) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
    };
    let smoke = null;
    L.smokeTex = () => smoke || (smoke = L.canvasTex(256, 256, (g, w, h) => {
      const rnd = mulberry(7);
      for (let k = 0; k < 40; k++) {
        const x = w / 2 + (rnd() - 0.5) * w * 0.45, y = h / 2 + (rnd() - 0.5) * h * 0.45, r = w * (0.12 + rnd() * 0.18);
        const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }
    }));
    L.puff = (x, y, z, size, color, opacity, o = {}) => {
      const m = new THREE.SpriteMaterial({ map: L.smokeTex(), color: new THREE.Color(color), transparent: true, opacity, depthWrite: false, fog: true });
      const s = new THREE.Sprite(m); s.position.set(x, y, -z); s.scale.setScalar(size); s.material.rotation = o.rot || 0; (o.parent || scene).add(s); return s;
    };
    L.group = (parent) => { const g = new THREE.Group(); (parent || scene).add(g); return g; };
    L.flush = () => {
      for (const { mat, cast, geos } of batches.values()) {
        const g = mergeGeometries(geos, false); const m = new THREE.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; scene.add(m);
      }
      batches.clear();
    };
    L.ready = async () => { while (pending.length) await pending.shift(); };
    L.rng = mulberry;
    return L;
  }

  function dispose(scene) {
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  }
  const cache = { i: -1, set: null };
  async function getSet(i) {
    if (cache.i === i) return cache.set;
    if (cache.set) { dispose(cache.set.scene); renderer.renderLists.dispose(); }
    const L = makeLib();
    const set = await SETS[i](L, THREE);
    L.flush(); await L.ready();
    set.scene = set.scene || L.scene;
    renderer.compile(set.scene, camera);
    cache.i = i; cache.set = set; return set;
  }
  function applyCam(c) {
    camera.position.set(c.x, c.y, -c.z);
    camera.rotation.set(-c.pitch * DEG, -c.yaw * DEG, (c.roll || 0) * DEG);
    camera.fov = 2 * Math.atan((H / 2) / c.f) / DEG; camera.near = c.near || 0.05; camera.far = c.far || 6000;
    camera.updateProjectionMatrix();
  }
  /* post pass (set.look from light3d.js): grade on the 3D picture, bloom from its brightest parts, warm glow from the sun's side.
   * It sits between the 3D canvas and the SVG overlay, so the crew's flat colours, labels and subtitles stay clean. */
  let fx = null, small = null;
  function post(k) {
    if (!k) { canvas.style.filter = ''; if (fx) fx.canvas.style.display = 'none'; return; }
    if (!fx) { const mk = () => Object.assign(document.createElement('canvas'), { width: W / 4, height: H / 4 }), c = mk(); Object.assign(c.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px', mixBlendMode: 'screen' }); canvas.after(c); fx = c.getContext('2d'); small = mk().getContext('2d'); }
    const w = W / 4, h = H / 4; fx.canvas.style.display = 'block'; canvas.style.filter = `saturate(${k.sat}) contrast(${k.con})` + (k.warm > 0 ? ` sepia(${k.warm.toFixed(3)})` : k.warm < 0 ? ` hue-rotate(${(-k.warm * 40).toFixed(1)}deg)` : '');
    small.globalCompositeOperation = 'copy'; small.filter = 'grayscale(0.25) brightness(0.92) contrast(3.4)'; small.drawImage(canvas, 0, 0, w, h);   // keep highlights only
    fx.globalCompositeOperation = 'copy'; fx.filter = 'blur(5px)'; fx.globalAlpha = k.bloom * 0.45; fx.drawImage(small.canvas, 0, 0); fx.globalCompositeOperation = 'lighter'; fx.filter = 'blur(22px)'; fx.globalAlpha = k.bloom * 0.4; fx.drawImage(small.canvas, 0, 0); fx.filter = 'none'; fx.globalAlpha = 1;
    if (k.glow > 0.01 && k.sun) { const v = new THREE.Vector3(k.sun[0], k.sun[1], -k.sun[2]).applyQuaternion(camera.quaternion.clone().invert()), f = (h / 2) / Math.tan(camera.fov * DEG / 2), z = Math.max(0.25, -v.z), front = clampN((-v.z + 0.55) / 0.9), x = Math.max(-w * 0.25, Math.min(w * 1.25, w / 2 + v.x / z * f)), y = Math.max(-h * 0.15, Math.min(h * 0.8, h / 2 - v.y / z * f)), R = h * 0.75, g = fx.createRadialGradient(x, y, 0, x, y, R), c = new THREE.Color(k.glowColor), q = a => `rgba(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0},${(a * k.glow * front).toFixed(3)})`; g.addColorStop(0, q(0.75)); g.addColorStop(0.25, q(0.32)); g.addColorStop(0.6, q(0.1)); g.addColorStop(1, q(0)); fx.fillStyle = g; fx.fillRect(0, 0, w, h); }
  }
  const clampN = v => Math.max(0, Math.min(1, v));
  window.frame = async t => {
    const shot = window.SHOT(t);
    const set = await getSet(shot.i);
    applyCam(shot.cam);
    if (set.update) set.update(t, shot, camera);
    renderer.toneMappingExposure = (set.look && set.look.exposure) ?? set.exposure ?? 1;
    renderer.render(set.scene, camera);
    window.LT3D = { renderer, scene: set.scene, camera };   // for profiling: LT3D.renderer.info.render.triangles
    post(set.look);
    document.getElementById('root').innerHTML = shot.svg || '';
  };
  window.READY = true;
}

function mulberry(seed) { let a = (seed | 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
