"""Dialog-Sprachausgabe (Format DUO): lädt das Stimmmodell einmal und erzeugt jede Zeile mit der passenden Stimme.
Aufruf: python pipeline/tts_dialog.py content/duo/duNNN_script.json work/duNNN
Schreibt work/duNNN/line_XX.wav; Text wird vorher mit normalize_de ausgeschrieben."""
import sys, os, json, time
import soundfile as sf, torch
torch.set_num_threads(os.cpu_count() or 2)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from normalize_de import norm
from qwen_tts import Qwen3TTSModel
src, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
here = os.path.dirname(os.path.abspath(__file__)); refs = os.path.join(here, '..', 'refs', 'voices')
rt = open(os.path.join(refs, 'ref_text.txt')).read().strip()
m = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cpu', dtype=torch.bfloat16)
for i, l in enumerate(json.load(open(src))['lines']):
    p = os.path.join(out, f'line_{i:02d}.wav')
    if os.path.exists(p): continue
    t = time.time(); txt = norm(l['text'])
    w, sr = m.generate_voice_clone(text=txt, language='German', ref_audio=os.path.join(refs, f"{l['who']}.wav"), ref_text=rt, max_new_tokens=int(len(txt) * 1.6) + 40)
    if len(w[0]) / sr > len(txt) / 9: print('WARNUNG: Zeile', i, 'zu lang – evtl. Endlosschleife, Zeile kürzen', flush=True)
    sf.write(p, w[0], sr); print(i, l['who'], round(time.time() - t), 's', round(len(w[0]) / sr, 1), 's |', txt, flush=True)
print('done')
