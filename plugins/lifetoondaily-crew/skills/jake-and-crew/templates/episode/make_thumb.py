#!/usr/bin/env python3
"""Thumbnail (1080x1920) from a subtitle-free realistic frame:
   node ../../skills/jake-and-crew/scripts/render3d.js . --preview 51.2 --nosubs --outdir thumb_src
   python3 make_thumb.py thumb_src/t_51.20.jpg thumbnail.jpg"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.18)).enhance(1.08)
W, H = im.size
# darken the top for the title
grad = Image.new('L', (W, H), 0); g = ImageDraw.Draw(grad)
for y in range(H): g.line([(0, y), (W, y)], fill=int(190 * max(0, 1 - y / 760) ** 1.4))
im = Image.composite(Image.new('RGB', (W, H), (8, 6, 4)), im, grad)
d = ImageDraw.Draw(im)
BLACK = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
def text(xy, s, size, fill, stroke=12, anchor='mm'):
    f = ImageFont.truetype(BLACK, size)
    d.text(xy, s, font=f, fill=fill, stroke_width=stroke, stroke_fill=(20, 14, 10), anchor=anchor)
text((W // 2, 150), 'WHY ARE ANCIENT', 92, (255, 255, 255))
text((W // 2, 262), 'CITIES BURIED', 112, (255, 210, 58), 14)
text((W // 2, 378), 'UNDERGROUND?', 112, (255, 210, 58), 14)
# tag + arrow toward the buried layers
tag = 'BURIED CITY!'; f = ImageFont.truetype(BLACK, 66); bx = d.textbbox((0, 0), tag, font=f)
tw, th = bx[2] - bx[0], bx[3] - bx[1]; x0, y0 = 70, int(sys.argv[3]) if len(sys.argv) > 3 else 1300
d.rounded_rectangle([x0, y0, x0 + tw + 60, y0 + th + 50], 22, fill=(214, 40, 30), outline=(255, 255, 255), width=6)
d.text((x0 + 30, y0 + 22), tag, font=f, fill=(255, 255, 255), anchor='lt')
ax, ay = x0 + tw + 70, y0 + th // 2 + 25
d.line([(ax, ay), (ax + 170, ay + 110)], fill=(255, 210, 58), width=18)
d.polygon([(ax + 205, ay + 135), (ax + 130, ay + 125), (ax + 185, ay + 68)], fill=(255, 210, 58))
im.save(out, quality=92)
print('wrote', out)
