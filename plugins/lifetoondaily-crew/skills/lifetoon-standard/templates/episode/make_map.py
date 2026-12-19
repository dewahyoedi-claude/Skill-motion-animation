#!/usr/bin/env python3
"""Bake the floor maps for the Komodo dragon episode (public-domain Natural Earth data), in the style of the Toba / Tidur Siang maps.
   Sources: Natural Earth I high-res shaded relief (NE1_HR_LC_SR_W, CC0), Natural Earth 1:50m countries and 1:10m land (CC0).
   Outputs (in <cache>/maps/):
     komodo_map.jpg    lon 100..156, lat -36..8, 50 px per degree: Indonesia to Australia, soft political tint, names
     komodo_inset.jpg  lon 119.15..120.15, lat -9.0..-8.3, 1200 px per degree: the five dragon islands, crisp 1:10m coasts,
                       laid over the main map in the 3D set (same projection, so it lines up)
   python3 make_map.py"""
import os, json, math, numpy as np, shapefile
from PIL import Image, ImageDraw, ImageFilter, ImageFont
Image.MAX_IMAGE_PIXELS = None
C = os.environ.get('LIFETOON3D_CACHE') or os.path.expanduser('~/.cache/lifetoon3d')
LON0, LON1, LAT0, LAT1, PPD = 100, 156, -46, 18, 50
src = Image.open(f'{C}/src_ne1hr/NE1_HR_LC_SR_W.tif')
S = 60
W, H = (LON1 - LON0) * PPD, (LAT1 - LAT0) * PPD
im = src.crop(((LON0 + 180) * S, (90 - LAT1) * S, (LON1 + 180) * S, (90 - LAT0) * S)).convert('RGB').resize((W, H), Image.LANCZOS)
im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
P = lambda lon, lat: ((lon - LON0) * PPD, (LAT1 - lat) * PPD)
inside = lambda ring, m=5: any(LON0 - m < q[0] < LON1 + m and LAT0 - m < q[1] < LAT1 + m for q in ring)
gj = json.load(open(f'{C}/maps/ne_50m_admin_0_countries.geojson'))
PAL = {1: (250, 214, 120), 2: (170, 220, 140), 3: (245, 170, 150), 4: (250, 235, 140), 5: (200, 170, 230), 6: (150, 210, 200), 7: (240, 190, 110)}
SPECIAL = {'Indonesia': (255, 150, 70), 'Australia': (250, 210, 90), 'Papua New Guinea': (170, 220, 140), 'Timor-Leste': (200, 170, 230)}
tl = Image.new('RGB', (W, H)); tm = Image.new('L', (W, H)); td, tmd = ImageDraw.Draw(tl), ImageDraw.Draw(tm)
rings = []
for f in gj['features']:
    pr, g = f['properties'], f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    col = SPECIAL.get(pr['NAME'], PAL.get(pr['MAPCOLOR7'], (230, 230, 200)))
    for poly in polys:
        if inside(poly[0]):
            pts = [P(q[0], q[1]) for q in poly[0]]; td.polygon(pts, fill=col); tmd.polygon(pts, fill=255); rings.append(pts)
tm = tm.filter(ImageFilter.GaussianBlur(1.5))
im = Image.composite(Image.blend(im, tl, 0.30), im, tm)
d = ImageDraw.Draw(im, 'RGBA')
for lo in range(100, 157, 10): d.line([P(lo, LAT0), P(lo, LAT1)], fill=(255, 255, 255, 40), width=2)
for la in range(-40, 19, 10): d.line([P(LON0, la), P(LON1, la)], fill=(255, 255, 255, 40), width=2)
d.line([P(LON0, 0), P(LON1, 0)], fill=(255, 220, 120, 70), width=3)   # equator
# crisp 1:10m coasts (small islands included), then bold land borders
land = []
for n in ('ne_10m_land', 'ne_10m_minor_islands'):
    sf = shapefile.Reader(f'{C}/src_ne10m/{n}/{n}')
    for s in sf.shapes():
        pts, parts = s.points, list(s.parts) + [len(s.points)]
        for a, b in zip(parts[:-1], parts[1:]):
            r = pts[a:b]
            if inside(r, 1): land.append(r)
for r in land: d.line([P(*q) for q in r], fill=(30, 60, 90, 130), width=2, joint='curve')
bl = [[P(q[0], q[1]) for q in ln] for ln in json.load(open(f'{C}/maps/ne_50m_boundary_lines_land.json')) if inside(ln)]
for r in bl: d.line(r, fill=(70, 20, 30, 200), width=7, joint='curve')
for r in bl: d.line(r, fill=(255, 225, 120, 255), width=3, joint='curve')
FB, FI = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf', '/usr/share/fonts/truetype/freefont/FreeSansBoldOblique.ttf'
def label(dr, Pf, txt, lon, lat, size, font=FB, fill=(255, 255, 255), stroke=(35, 25, 30), track=0.12):
    fn = ImageFont.truetype(font, size); x, y = Pf(lon, lat)
    widths = [dr.textlength(ch, font=fn) for ch in txt]; tw = sum(widths) + track * size * (len(txt) - 1); cx = x - tw / 2
    for ch, w in zip(txt, widths):
        dr.text((cx, y), ch, font=fn, fill=fill, anchor='lm', stroke_width=max(3, size // 9), stroke_fill=stroke); cx += w + track * size
for t_, lo, la, sz in [('AUSTRALIA', 134, -24, 120), ('BORNEO', 114, 1.5, 56), ('SULAWESI', 121.3, -2.2, 40), ('JAVA', 110, -7.2, 38), ('SUMATRA', 102.6, -1.5, 36),
                       ('PAPUA', 139.5, -4.4, 46), ('FLORES', 121.3, -8.35, 26), ('SUMBAWA', 117.7, -8.65, 22), ('BALI', 115.1, -9.2, 20), ('TIMOR', 125.0, -9.5, 26), ('PHILIPPINES', 122.5, 12.5, 40), ('MINDANAO', 125, 7.6, 24),
                       ('QUEENSLAND', 145, -21.5, 36), ('PAPUA NEW GUINEA', 145, -6.2, 28)]:
    label(d, P, t_, lo, la, sz)
for t_, lo, la, sz in [('INDIAN OCEAN', 110, -22, 70), ('JAVA SEA', 111, -5.0, 34), ('FLORES SEA', 122.6, -6.6, 30), ('TIMOR SEA', 127, -11.5, 36),
                       ('ARAFURA SEA', 136, -9.5, 36), ('CORAL SEA', 152, -15, 40), ('TASMAN SEA', 154, -38, 34), ('SOUTH CHINA SEA', 113, 12, 36), ('PACIFIC OCEAN', 145, 10, 50), ('BANDA SEA', 127, -5.5, 34)]:
    label(d, P, t_, lo, la, sz, FI, (215, 240, 255), (20, 50, 90), 0.18)
os.makedirs(f'{C}/maps', exist_ok=True)
im.save(f'{C}/maps/komodo_map.jpg', quality=92); print('wrote komodo_map.jpg', im.size)

# ---------- the inset: the dragon islands, 24x sharper, same projection
IL0, IL1, IA0, IA1, IP = 118.95, 120.75, -10.55, -6.65, 1000
IW, IH = round((IL1 - IL0) * IP), round((IA1 - IA0) * IP)
x0, y0 = P(IL0, IA1); x1, y1 = P(IL1, IA0)
base = im.crop((round(x0), round(y0), round(x1), round(y1))).resize((IW, IH), Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))
Q = lambda lon, lat: ((lon - IL0) * IP, (IA1 - lat) * IP)
# a clean turquoise sea over the middle (feathered into the blurred base at the edges), shallow reef rings around every island
sea = Image.new('RGB', (IW, IH), (36, 120, 160)); sd = ImageDraw.Draw(sea)
for k in range(IH): v = k / IH; sd.line([(0, k), (IW, k)], fill=(int(30 + 14 * v), int(126 - 20 * v), int(168 - 16 * v)))
mask = Image.new('L', (IW, IH), 0); ImageDraw.Draw(mask).rectangle((40, 40, IW - 40, IH - 40), fill=255); mask = mask.filter(ImageFilter.GaussianBlur(30))
ins = Image.composite(sea, base, mask); dd = ImageDraw.Draw(ins, 'RGBA')
isl = [r for r in land if min(q[0] for q in r) < IL1 + 0.1 and max(q[0] for q in r) > IL0 - 0.1 and min(q[1] for q in r) < IA1 + 0.1 and max(q[1] for q in r) > IA0 - 0.1]
def gili(cx, cy, rx, ry, seed):   # Gili Motang is too small for 1:10m: a hand-drawn outline at its real spot
    return [(cx + rx * math.cos(u) * (1 + 0.12 * math.sin(3 * u + seed)), cy + ry * math.sin(u) * (1 + 0.1 * math.sin(5 * u + seed))) for u in np.linspace(0, 2 * math.pi, 60)]
isl.append(gili(119.772, -8.585, 0.02, 0.016, 1))
reef = Image.new('L', (IW, IH), 0); rd = ImageDraw.Draw(reef)
for r in isl: rd.polygon([Q(*q) for q in r], fill=255)
reef = reef.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(10))
ins = Image.composite(Image.new('RGB', (IW, IH), (90, 205, 200)), ins, reef.point(lambda v: int(v * 0.75))); dd = ImageDraw.Draw(ins, 'RGBA')
LANDC = (196, 170, 110)
for r in isl:
    pts = [Q(*q) for q in r]; dd.polygon(pts, fill=LANDC); dd.line(pts + pts[:1], fill=(240, 220, 170, 255), width=8); dd.line(pts + pts[:1], fill=(60, 45, 30, 255), width=3)
# dry savanna texture and green valleys on the land
rnd = np.random.default_rng(3); lm = Image.new('L', (IW, IH), 0)
for r in isl: ImageDraw.Draw(lm).polygon([Q(*q) for q in r], fill=255)
lm = lm.filter(ImageFilter.MinFilter(9)); la_ = np.array(lm) > 128
tex = np.array(ins).astype(float); n = rnd.normal(0, 1, (IH // 8 + 1, IW // 8 + 1)); n = np.array(Image.fromarray(((n - n.min()) / np.ptp(n) * 255).astype(np.uint8)).resize((IW, IH), Image.BICUBIC)) / 255.0
for c, (a, b) in enumerate([(150, 205), (140, 175), (70, 110)]): tex[..., c] = np.where(la_, a + (b - a) * n, tex[..., c])
g = n > 0.62; tex[la_ & g] = tex[la_ & g] * 0.55 + np.array([60, 110, 50]) * 0.45
ins = Image.fromarray(tex.clip(0, 255).astype(np.uint8)); dd = ImageDraw.Draw(ins, 'RGBA')
for r in isl: pts = [Q(*q) for q in r]; dd.line(pts + pts[:1], fill=(60, 45, 30, 255), width=3)
for t_, lo, la, sz in [('FLORES', 120.35, -8.62, 54), ('Labuan Bajo', 119.95, -8.44, 26), ('SUMBAWA', 119.05, -8.42, 30)]: label(dd, Q, t_, lo, la, sz)
os.makedirs(f'{C}/maps', exist_ok=True)
ins.save(f'{C}/maps/komodo_inset.jpg', quality=92); print('wrote komodo_inset.jpg', ins.size)
