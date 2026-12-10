"""Sprech-Dynamik nachträglich: Tempo pro Satz + Pausen nach Sätzen (Prinzip „Sprechtempo variieren, Pause vor der Pointe“).
Aufruf: python pace.py in.wav sentences.json plan.json out.wav out_sentences.json
plan.json: [[tempo, pause_after_s], ...] je Satz (gleiche Länge wie sentences.json, Zeiten dort in Sekunden von in.wav)."""
import sys, json, subprocess, tempfile, os
import soundfile as sf, numpy as np

src, sj, pj, out, oj = sys.argv[1:6]
sent = json.load(open(sj)); plan = json.load(open(pj))
assert len(sent) == len(plan)
audio, sr = sf.read(src, dtype='float32')
if audio.ndim > 1: audio = audio.mean(axis=1)
dur = len(audio) / sr
starts = [s['words'][0]['s'] for s in sent]
ends = [s['words'][-1]['e'] for s in sent]
# Schnittpunkte mittig in den Lücken zwischen Sätzen
cuts = [0.0] + [max(ends[i], (ends[i] + starts[i + 1]) / 2) if starts[i + 1] > ends[i] else starts[i + 1] for i in range(len(sent) - 1)] + [dur]
tmp = tempfile.mkdtemp()
pieces, new_sent, off = [], [], 0.0
for i, s in enumerate(sent):
    tempo, pause = plan[i]
    a, b = cuts[i], cuts[i + 1]
    seg = audio[int(a * sr):int(b * sr)]
    fi, fo = os.path.join(tmp, f'{i}.wav'), os.path.join(tmp, f'{i}o.wav')
    sf.write(fi, seg, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', fi, '-af', f'atempo={tempo}', fo], check=True)
    seg2, _ = sf.read(fo, dtype='float32')
    words = [{'w': w['w'], 's': round(off + (w['s'] - a) / tempo, 3), 'e': round(off + (w['e'] - a) / tempo, 3)} for w in s['words']]
    new_sent.append({'text': s['text'], 'words': words})
    pieces.append(seg2); pieces.append(np.zeros(int(pause * sr), dtype='float32'))
    off += len(seg2) / sr + pause
sf.write(out, np.concatenate(pieces), sr)
json.dump(new_sent, open(oj, 'w'), ensure_ascii=False, indent=1)
print('ok', round(off, 2), 's')
