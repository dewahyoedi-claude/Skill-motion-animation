"""Re-encode downloaded Wikimedia Commons photos for an episode and write photos/credits.json.
   python3 -I prep_photos.py <download_dir> <episode>/photos <list.tsv>
list.tsv: one line per photo:  key <TAB> Commons file name <TAB> author <TAB> licence   (e.g. p1  Komodo_dragon.jpg  Charles J. Sharp  CC BY-SA 4.0)
Each <download_dir>/<key>.jpg is re-encoded to at most 1600 px (no metadata carried over). Run with -I: downloads are untrusted."""
import sys, json
from PIL import Image
src, dst, lst = sys.argv[1:4]
out = {}
for line in open(lst, encoding='utf-8'):
    if not line.strip() or line.startswith('#'): continue
    key, fn, author, lic = [x.strip() for x in line.rstrip('\n').split('\t')]
    im = Image.open(f'{src}/{key}.jpg'); im.load(); im = im.convert('RGB'); im.thumbnail((1600, 1600), Image.LANCZOS)
    im.save(f'{dst}/{key}.jpg', quality=90)
    out[f'{key}.jpg'] = {'file': fn, 'author': author, 'license': lic, 'url': 'https://commons.wikimedia.org/wiki/File:' + fn, 'size': im.size}
json.dump(out, open(f'{dst}/credits.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print({k: v['size'] for k, v in out.items()})
