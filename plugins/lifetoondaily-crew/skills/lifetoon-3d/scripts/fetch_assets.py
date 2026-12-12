#!/usr/bin/env python3
"""Download CC0 assets for the realistic (three.js PBR) pipeline into a local cache.

  python3 fetch_assets.py assets.json [--cache DIR]

assets.json: {"textures": ["Bricks085", ...]        ambientCG ids (1K-JPG: Color, NormalGL, Roughness, AO, Displacement, Metalness)
              "hdris":    ["kloofendal_48d_partly_cloudy_puresky", ...]   Poly Haven HDRIs (2k .hdr)
              "models":   ["rock_07", ...]}         Poly Haven models (glTF with 1k textures)
All three sources are CC0 (public domain): no attribution needed, safe for monetised videos.
The cache defaults to $LIFETOON3D_CACHE or ~/.cache/lifetoon3d (outside the repo). Files already present are skipped."""
import json, os, sys, zipfile, io, urllib.request, concurrent.futures as cf
args = sys.argv[1:]
spec = json.load(open(args[0]))
cache = args[args.index('--cache') + 1] if '--cache' in args else os.environ.get('LIFETOON3D_CACHE') or os.path.expanduser('~/.cache/lifetoon3d')
cache = os.path.abspath(cache)
UA = {'User-Agent': 'toon-pipeline-asset-fetch/1.0'}
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r: return r.read()
def tex(i):
    d = os.path.join(cache, 'tex', i)
    if os.path.isdir(d) and os.listdir(d): return i + ' (cached)'
    os.makedirs(d, exist_ok=True)
    z = zipfile.ZipFile(io.BytesIO(get(f'https://ambientcg.com/get?file={i}_1K-JPG.zip')))
    for n in z.namelist():
        if n.lower().endswith(('.jpg', '.png')) and '/' not in n:
            open(os.path.join(d, n), 'wb').write(z.read(n))
    return i
def hdri(i):
    p = os.path.join(cache, 'hdri', i + '_2k.hdr')
    if os.path.exists(p): return i + ' (cached)'
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'wb').write(get(f'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/{i}_2k.hdr')); return i
def model(i):
    d = os.path.join(cache, 'models', i)
    if os.path.exists(os.path.join(d, i + '.gltf')): return i + ' (cached)'
    g = json.loads(get(f'https://api.polyhaven.com/files/{i}'))['gltf']['1k']['gltf']
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, i + '.gltf'), 'wb').write(get(g['url']))
    for rel, f in g.get('include', {}).items():
        p = os.path.join(d, rel); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'wb').write(get(f['url']))
    return i
jobs = [(tex, i) for i in spec.get('textures', [])] + [(hdri, i) for i in spec.get('hdris', [])] + [(model, i) for i in spec.get('models', [])]
bad = 0
with cf.ThreadPoolExecutor(8) as ex:
    futs = {ex.submit(fn, i): (fn.__name__, i) for fn, i in jobs}
    for f in cf.as_completed(futs):
        k = futs[f]
        try: print('ok', k[0], f.result())
        except Exception as e: bad += 1; print('FAIL', k, e)
print('cache:', cache); sys.exit(1 if bad else 0)
