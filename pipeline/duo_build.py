"""Format DUO: Zeilen-WAVs → eine Tonspur + Wort-Timings + Beats → content/duo/duNNN.json
Aufruf: python pipeline/duo_build.py content/duo/duNNN_script.json work/duNNN content/duo/duNNN.json [tempo]
Script-JSON: lines[{who,text}], beats[{line, word, ...Beat-Felder ohne t}], optional music/musicStart/note.
Untertitel zeigen die Schreibweise aus dem Skript (26.000 €), Timing kommt aus Whisper auf der Sprechfassung."""
import sys, os, json, re, subprocess
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from normalize_de import norm
from faster_whisper import WhisperModel
src, wd, out = sys.argv[1:4]; tempo = float(sys.argv[4]) if len(sys.argv) > 4 else 1.1
S = json.load(open(src)); slug = os.path.basename(out)[:-5]
letters = lambda s: len(re.sub(r'[^0-9A-Za-zÄÖÜäöüß]', '', s))
def tokens(text):
    raw = text.split(); toks = []
    for t in raw:
        if toks and t.rstrip('.,!?:;') in ('€', '%'): toks[-1] += ' ' + t
        else: toks.append(t)
    return toks
model = WhisperModel('small', device='cpu', compute_type='int8')
SR = 24000; parts = []; words = []; line_t = []; cur = 0.0
for i, l in enumerate(S['lines']):
    p = os.path.join(wd, f'line_{i:02d}.wav'); q = os.path.join(wd, f'line_{i:02d}_t.wav')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-af', f'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo={tempo}', '-ar', str(SR), '-ac', '1', q], check=True)
    a, _ = sf.read(q)
    a16 = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32)
    segs, _ = model.transcribe(a16, language='de', word_timestamps=True, beam_size=1)
    ww = [w for s in segs for w in s.words]
    toks = tokens(l['text'])
    # Zeitachse über Buchstaben: whisper-Buchstaben ↔ Sprechfassung-Buchstaben
    tl = [(0.0, 0)]; acc = 0
    for w in ww:
        n = letters(w.word); tl.append((w.start, acc)); acc += n; tl.append((w.end, acc))
    if acc == 0: tl = [(0.0, 0), (len(a) / SR, 1)]; acc = 1
    ntot = sum(max(1, letters(norm(t))) for t in toks)
    ts = [x[0] for x in tl]; cs = [x[1] / acc * ntot for x in tl]
    c = 0; lw = []
    for t in toks:
        n = max(1, letters(norm(t)))
        s0 = float(np.interp(c + 0.15, cs, ts)); e0 = float(np.interp(c + n - 0.15, cs, ts)); c += n
        lw.append({'w': t, 's': round(cur + s0, 3), 'e': round(cur + max(e0, s0 + 0.12), 3), 'who': l['who']})
    words.append(lw); line_t.append((cur, cur + len(a) / SR))
    parts.append(a); cur += len(a) / SR
    nxt = S['lines'][i + 1]['who'] if i + 1 < len(S['lines']) else None
    gap = 0.0 if nxt is None else (0.28 if nxt != l['who'] else 0.18)
    parts.append(np.zeros(int(gap * SR))); cur += gap
    print(i, l['who'], ' '.join(w.word for w in ww))
mix = np.concatenate(parts)
os.makedirs('public/vo', exist_ok=True)
wav = os.path.join(wd, 'vo.wav'); sf.write(wav, mix, SR)
mp3 = f'public/vo/{slug}.mp3'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '44100', '-b:a', '160k', mp3], check=True)
beats = []
for b in S['beats']:
    b = dict(b); li = b.pop('line'); wi = b.pop('word', 0)
    b['t'] = 0 if (li == 0 and wi == 0) else round(words[li][wi]['s'] - 0.05, 3)
    beats.append(b)
res = {'audio': f'vo/{slug}.mp3', 'musicSrc': S.get('musicSrc', 'music_story_tension.mp3'), 'music': S.get('music', 0.07), 'musicStart': S.get('musicStart', 0),
       'note': S.get('note'), 'end': round(cur + 0.6, 2), 'words': [w for lw in words for w in lw], 'beats': beats}
json.dump(res, open(out, 'w'), ensure_ascii=False, indent=1)
print('Dauer', round(cur, 1), 's →', out)
