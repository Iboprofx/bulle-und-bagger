import sys, time, json
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
t0=time.time()
m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2)
import subprocess, numpy as np
raw = subprocess.run(["ffmpeg","-v","error","-i",src,"-f","s16le","-ac","1","-ar","16000","-"],capture_output=True).stdout
audio = np.frombuffer(raw, np.int16).astype(np.float32)/32768.0
segs, info = m.transcribe(audio, language="de", beam_size=1, vad_filter=True)
with open(out, "w") as f:
    for s in segs:
        f.write(f"[{int(s.start//60):02d}:{int(s.start%60):02d}] {s.text.strip()}\n"); f.flush()
print("done", round(time.time()-t0), "s", info.duration)
