"""Build WebGL textures from the NASA Blue Marble (Topography & Bathymetry, Dec 2004) 21600x10800 image.

Outputs (assets/):
  base-8192.jpg            whole earth, 8192x4096 (WebGL max texture size in headless Chromium)
  detail-<key>.jpg         full-resolution (60 px/deg) crops around each featured country
"""
import json, sys
from pathlib import Path
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "bm21600.jpg"
PX_PER_DEG = 21600 / 360

# lon0, lat0 (south), lon1, lat1 (north) -- generous margins so the camera never sees the edge when zoomed in
DETAIL = {
    "indonesia": (80, -28, 160, 22),
    "japan": (112, 12, 162, 56),
    "egypt": (8, 6, 54, 46),
    "brazil": (-90, -48, -18, 16),
}

def main():
    img = Image.open(SRC)
    img.load()
    out = ROOT / "assets"
    img.resize((8192, 4096), Image.LANCZOS).save(out / "base-8192.jpg", quality=92)
    meta = {}
    for key, (lo0, la0, lo1, la1) in DETAIL.items():
        box = (round((lo0 + 180) * PX_PER_DEG), round((90 - la1) * PX_PER_DEG),
               round((lo1 + 180) * PX_PER_DEG), round((90 - la0) * PX_PER_DEG))
        crop = img.crop(box)
        assert crop.width <= 8192 and crop.height <= 8192
        crop.save(out / f"detail-{key}.jpg", quality=92)
        meta[key] = {"bounds": [lo0, la0, lo1, la1], "size": [crop.width, crop.height]}
        print(key, crop.size)
    (out / "detail.json").write_text(json.dumps(meta, indent=1))

if __name__ == "__main__":
    main()
