"""Two Kokoro voices: narrator = am_fenrir, Jake = am_puck. Builds voice.wav + timing.json (Jake-only mouth envelope)."""
import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer
K = Kokoro("/tmp/claude-0/kokoro/kokoro-v1.0.onnx", "/tmp/claude-0/kokoro/voices-v1.0.bin")
T = Tokenizer()
segs = json.load(open("narration.json"))
SR = 24000; LEAD = 0.5; TAIL = 2.2; TARGET = 60.0
VOICE = {"N": ("am_fenrir", 1.12), "J": ("am_puck", 1.12)}
clips = []
for s in segs:
    v, sp = VOICE[s["who"]]
    a, sr = K.create(T.phonemize(s["text"], lang="en-us"), voice=v, speed=sp, is_phonemes=True)
    idx = np.where(np.abs(a) > 0.01)[0]; clips.append(a[max(0, idx[0]-240): idx[-1]+480])
speech = sum(len(a) for a in clips) / SR
# gaps: short between narrator->Jake in a scene, longer between scenes (ratio 1:2.2)
n_in = sum(1 for k in range(1, len(segs)) if segs[k]["sc"] == segs[k-1]["sc"]); n_sc = len(segs) - 1 - n_in
unit = (TARGET - LEAD - TAIL - speech) / (n_in + 2.2 * n_sc)
print("speech", round(speech, 2), "unit gap", round(unit, 3))
t = LEAD; out = []
for k, (s, a) in enumerate(zip(segs, clips)):
    if k: t += unit if s["sc"] == segs[k-1]["sc"] else 2.2 * unit
    s["t0"] = round(t, 3); s["dur"] = round(len(a)/SR, 3); s["audio"] = a; out.append(s); t += len(a)/SR
voice = np.zeros(int(TARGET*SR), dtype=np.float32); jv = np.zeros_like(voice)
for s in out:
    i = int(s["t0"]*SR); voice[i:i+len(s["audio"])] += s["audio"]
    if s["who"] == "J": jv[i:i+len(s["audio"])] += s["audio"]
sf.write("voice.wav", voice, SR)
fps = 30; hop = SR//fps
env = [float(np.sqrt(np.mean(jv[k*hop:(k+1)*hop]**2))) for k in range(int(TARGET*fps))]
m = max(env); env = [round(e/m, 3) for e in env]
json.dump({"total": TARGET, "segs": [{k: v for k, v in s.items() if k != "audio"} for s in out], "env": env}, open("timing.json", "w"))
for s in out: print(s["id"], s["t0"], s["dur"])
