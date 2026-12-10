"""Wort-Zeitstempel für lokal erzeugte Sprache (Qwen3-TTS) per faster-whisper + Abgleich mit dem Skript.
Aufruf: python story_align.py audio.wav script_tts.txt script_display.txt out.json [speed]
Beide Skripte müssen dieselben Sätze enthalten (Trennung an . ? !). Ausgabe: [{text, words:[{w,s,e}]}] in Sekunden
der (ggf. mit atempo=speed beschleunigten) Ausgabedatei."""
import sys, re, json, difflib
from faster_whisper import WhisperModel

audio, tts_p, disp_p, out_p = sys.argv[1:5]
speed = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
split = lambda t: [s.strip() for s in re.split(r'(?<=[.?!])\s+|(?<=[.?!]\*)\s+', t.replace('\n', ' ').strip()) if s.strip() and re.search(r'\w', s)]
tts_s, disp_s = split(open(tts_p).read()), split(open(disp_p).read())
assert len(tts_s) == len(disp_s), (len(tts_s), len(disp_s))
norm = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())

m = WhisperModel('small', device='cpu', compute_type='int8')
import soundfile as sf
arr, sr = sf.read(audio, dtype='float32')
assert sr == 16000, 'bitte 16-kHz-Mono-WAV übergeben'
segs, _ = m.transcribe(arr, language='de', word_timestamps=True, initial_prompt=open(tts_p).read()[:400])
ww = [w for s in segs for w in s.words]
hyp = [norm(w.word) for w in ww]

ref_words = []  # (sentence index, word)
for i, s in enumerate(tts_s):
    for w in s.split():
        if norm(w):
            ref_words.append((i, norm(w)))
ref = [w for _, w in ref_words]
times = [None] * len(ref)
for tag, a0, a1, b0, b1 in difflib.SequenceMatcher(None, ref, hyp, autojunk=False).get_opcodes():
    if tag == 'equal' or (tag == 'replace' and a1 - a0 == b1 - b0):
        for k in range(a1 - a0):
            times[a0 + k] = (ww[b0 + k].start, ww[b0 + k].end)
# Lücken interpolieren
known = [i for i, t in enumerate(times) if t]
for i in range(len(times)):
    if times[i] is None:
        prev = max([k for k in known if k < i], default=None)
        nxt = min([k for k in known if k > i], default=None)
        a = times[prev][1] if prev is not None else 0.0
        b = times[nxt][0] if nxt is not None else a + 0.4
        gap = [k for k in range(prev + 1 if prev is not None else 0, nxt if nxt is not None else len(times))]
        j = gap.index(i)
        st = a + (b - a) * j / len(gap)
        times[i] = (st, st + (b - a) / len(gap))
sent_span = {}
for (si, _), t in zip(ref_words, times):
    a, b = sent_span.get(si, (t[0], t[1]))
    sent_span[si] = (min(a, t[0]), max(b, t[1]))
out = []
for i, d in enumerate(disp_s):
    a, b = sent_span[i]
    dw = d.split()
    L = sum(len(w) + 1 for w in dw)
    acc, words = 0, []
    for w in dw:
        s0 = a + (b - a) * acc / L
        acc += len(w) + 1
        words.append({'w': w, 's': round(s0 / speed, 3), 'e': round((a + (b - a) * acc / L) / speed, 3)})
    out.append({'text': d, 'words': words})
json.dump(out, open(out_p, 'w'), ensure_ascii=False, indent=1)
print('ok', len(out), 'Sätze; Ende', out[-1]['words'][-1]['e'])
