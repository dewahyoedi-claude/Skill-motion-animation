import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer
K = Kokoro("/tmp/claude-0/kokoro/kokoro-v1.0.onnx", "/tmp/claude-0/kokoro/voices-v1.0.bin")
T = Tokenizer()
segs = json.load(open("narration.json"))
SR = 24000; GAP = 0.32; LEAD = 0.5
TARGET = 50.0; TAIL = 1.6
clips = []
for s in segs:
    ph = T.phonemize(s["text"], lang="en-us")
    a, sr = K.create(ph, voice="am_fenrir", speed=1.15, is_phonemes=True)
    idx = np.where(np.abs(a) > 0.01)[0]; clips.append(a[max(0, idx[0]-240): idx[-1]+480])
speech = sum(len(a) for a in clips) / SR
GAP = (TARGET - LEAD - TAIL - speech) / (len(segs) - 1)
print("gap", round(GAP, 3))
out = []; t = LEAD
for s, a in zip(segs, clips):
    s["t0"] = round(t, 3); s["dur"] = round(len(a)/SR, 3); s["audio"] = a
    out.append(s); t += len(a)/SR + GAP
total = TARGET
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
