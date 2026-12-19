import sys, glob, os
from PIL import Image, ImageDraw
d = sys.argv[1]; fs = sorted(glob.glob(d + '/t_*.jpg'), key=lambda f: float(os.path.basename(f)[2:-4])); cols = int(sys.argv[3]) if len(sys.argv) > 3 else 5
w, h = 360, 640; rows = (len(fs) + cols - 1) // cols; S = Image.new('RGB', (cols * w, rows * h), 'black')
for i, f in enumerate(fs):
    im = Image.open(f).resize((w, h)); S.paste(im, ((i % cols) * w, (i // cols) * h)); ImageDraw.Draw(S).text(((i % cols) * w + 6, (i // cols) * h + 6), os.path.basename(f)[2:-4], fill='yellow')
S.save(sys.argv[2], quality=88)
