#!/usr/bin/env python3
"""Thumbnail (1080x1920): the real Komodo dragon photo with Jake (the hook frame), an inset of the 3D dragon in the savanna, a title and a tag.
   node ../../skills/lifetoon-3d/scripts/render3d.js . --preview 1.4,20.5 --nosubs --outdir thumb_src
   python3 make_thumb.py thumb_src/t_1.40.jpg thumb_src/t_20.50.jpg thumbnail.jpg"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
bg, ins, out = sys.argv[1:4]
im = Image.open(bg).convert('RGB'); W, H = im.size
im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.2)).enhance(1.08)
grad = Image.new('L', (W, H), 0); g = ImageDraw.Draw(grad)
for y in range(H):
    v = (255 if y < 480 else 255 * max(0, 1 - (y - 480) / 200)) + 170 * max(0, (y - 1450) / 470) ** 1.4
    g.line([(0, y), (W, y)], fill=int(min(255, v)))
im = Image.composite(Image.new('RGB', (W, H), (10, 12, 24)), im, grad)
d = ImageDraw.Draw(im)
BLACK = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
def text(xy, s, size, fill, stroke=12, anchor='mm'):
    d.text(xy, s, font=ImageFont.truetype(BLACK, size), fill=fill, stroke_width=stroke, stroke_fill=(8, 14, 26), anchor=anchor)
text((W // 2, 120), 'REAL DRAGONS', 118, (255, 255, 255), 13)
text((W // 2, 262), 'STILL EXIST', 132, (255, 206, 40), 15)
text((W // 2, 405), 'IN INDONESIA!', 118, (245, 80, 50), 15)
# inset: the 3D eruption 74,000 years ago
e = Image.open(ins).convert('RGB').crop((0, 860, 720, 1180)).resize((540, 240), Image.LANCZOS)
e = ImageEnhance.Contrast(e).enhance(1.12)
m = Image.new('L', e.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, e.size[0], e.size[1]], 34, fill=255)
ix, iy = W - e.size[0] - 40, 1330
d.rounded_rectangle([ix - 10, iy - 10, ix + e.size[0] + 10, iy + e.size[1] + 10], 42, fill=(245, 80, 50))
im.paste(e, (ix, iy), m)
lab = 'ONLY ~3,000 LEFT'; f = ImageFont.truetype(BLACK, 44); b = d.textbbox((0, 0), lab, font=f); lw = b[2] - b[0]; cx = ix + e.size[0] // 2
d.rounded_rectangle([cx - lw // 2 - 26, iy - 46, cx + lw // 2 + 26, iy + 26], 26, fill=(16, 22, 30), outline=(245, 80, 50), width=5)
d.text((cx, iy - 10), lab, font=f, fill=(255, 255, 255), anchor='mm')
tag = 'THE KOMODO DRAGON'; f = ImageFont.truetype(BLACK, 66); b = d.textbbox((0, 0), tag, font=f)
tw, th = b[2] - b[0], b[3] - b[1]; tx = (W - tw - 70) // 2; ty = H - 215
d.rounded_rectangle([tx, ty, tx + tw + 70, ty + th + 56], 30, fill=(46, 92, 40), outline=(255, 255, 255), width=8)
d.text((tx + 35, ty + 23), tag, font=f, fill=(255, 255, 255), anchor='lt')
im.save(out, quality=93)
print('wrote', out, im.size)
