"""Kostenlose Sprachausgabe mit Qwen3-TTS (Apache-2.0) – feste Stimmen für Bulle & Bagger per Voice-Clone.
Aufruf: python pipeline/tts_local.py bulle|bagger|erzaehler|design script_tts.txt out.wav
Setup (einmal pro Container):
  pip install --break-system-packages --index-url https://download.pytorch.org/whl/cpu torch torchaudio
  pip install --break-system-packages qwen-tts soundfile faster-whisper
Dauer: ca. 6× Echtzeit auf 2 CPU-Kernen (45 s Sprache ≈ 5 min)."""
import sys, time, os
import soundfile as sf, torch
torch.set_num_threads(os.cpu_count() or 2)
from qwen_tts import Qwen3TTSModel
who, txt_p, out = sys.argv[1:4]
here = os.path.dirname(os.path.abspath(__file__))
refs = os.path.join(here, '..', 'refs', 'voices')
text = open(txt_p).read().strip()
t = time.time()
if who in ('bulle', 'bagger', 'erzaehler'):
    m = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-0.6B-Base', device_map='cpu', dtype=torch.bfloat16)
    rt = 'erzaehler_ref_text.txt' if who == 'erzaehler' else 'ref_text.txt'
    w, sr = m.generate_voice_clone(text=text, language='German', ref_audio=os.path.join(refs, f'{who}.wav'), ref_text=open(os.path.join(refs, rt)).read().strip())
else:  # 'design': freie Stimme per Beschreibung (VOICE_INSTRUCT)
    m = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cpu', dtype=torch.bfloat16)
    ins = os.environ.get('VOICE_INSTRUCT', 'Junger deutscher Mann, Mitte 20, erzählt lebendig und ausdrucksstark eine Geschichte direkt an den Zuhörer, wechselndes Tempo, deutliche Betonung, kurze Pausen vor Pointen, Hochdeutsch.')
    w, sr = m.generate_voice_design(text=text, instruct=ins, language='German')
sf.write(out, w[0], sr)
print('ok', round(time.time() - t), 's Rechenzeit,', round(len(w[0]) / sr, 1), 's Audio')
