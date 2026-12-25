"""Gibt die Sprechfassung jeder Skriptzeile aus (für ElevenLabs): Zahlen, €, %, Abkürzungen ausgeschrieben.
Aufruf: python pipeline/tts_lines.py content/duo/duNNN_script.json  → JSON-Liste [{i, who, voice_id, text}] + Zeichensumme"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from normalize_de import norm
VOICES = {'bulle': 'HNYELfQMgCeL9N0RGyxo', 'bagger': '1J0wWp4zPQIvsK7Xwh34'}  # ElevenLabs: Lennard (warm, ruhig) / Finn (freundlich, locker)
L = [{'i': i, 'who': l['who'], 'voice_id': VOICES[l['who']], 'text': norm(l['text'])} for i, l in enumerate(json.load(open(sys.argv[1]))['lines'])]
print(json.dumps(L, ensure_ascii=False, indent=1)); print('ZEICHEN', sum(len(x['text']) for x in L))
