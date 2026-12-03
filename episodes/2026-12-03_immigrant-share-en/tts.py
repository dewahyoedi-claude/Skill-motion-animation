import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer
K = Kokoro("/tmp/claude-0/kokoro/kokoro-v1.0.onnx", "/tmp/claude-0/kokoro/voices-v1.0.bin")
T = Tokenizer()
segs = json.load(open("narration.json"))
SR = 24000; GAP = 0.32; LEAD = 0.5
out = []; t = LEAD
for s in segs:
    ph = T.phonemize(s["text"], lang="en-us")
    a, sr = K.create(ph, voice="am_fenrir", speed=1.12, is_phonemes=True)
    # trim silence
    idx = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, idx[0]-240): idx[-1]+480]
    s["t0"] = round(t, 3); s["dur"] = round(len(a)/SR, 3); s["audio"] = a
    out.append(s); t += len(a)/SR + (GAP if s["id"] not in ("hook",) else 0.45)
total = t + 1.6
voice = np.zeros(int(total*SR), dtype=np.float32)
for s in out:
    i = int(s["t0"]*SR); voice[i:i+len(s["audio"])] += s["audio"]
sf.write("voice.wav", voice, SR)
# mouth envelope at 30 fps
fps = 30; hop = SR//fps
env = [float(np.sqrt(np.mean(voice[k*hop:(k+1)*hop]**2))) for k in range(int(total*fps))]
m = max(env); env = [round(e/m, 3) for e in env]
json.dump({"total": round(total, 2), "segs": [{k: v for k, v in s.items() if k != "audio"} for s in out], "env": env}, open("timing.json", "w"))
for s in out: print(s["id"], s["t0"], s["dur"])
print("total", total)
