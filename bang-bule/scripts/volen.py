# Write EPISODE_DIR/volen.js from the tightened narration in EPISODE_DIR/vo/*.wav:  python3 volen.py EPISODE_DIR
import json, os, subprocess, sys

d = sys.argv[1]
out = {}
for f in sorted(os.listdir(os.path.join(d, 'vo'))):
    if f.endswith('.wav'):
        out[f[:-4]] = round(float(subprocess.check_output(
            ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(d, 'vo', f)])), 3)
open(os.path.join(d, 'volen.js'), 'w').write('window.VO_LEN=' + json.dumps(out) + ';\n')
print(out)
