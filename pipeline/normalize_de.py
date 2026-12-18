"""Display-Text → Sprechtext für die TTS (gegen komische Aussprache).
Aufruf: python pipeline/normalize_de.py script_display.txt script_tts.txt
- Zahlen, Beträge, Prozente, Jahreszahlen und Abkürzungen werden ausgeschrieben
- *Sternchen* (Betonung im Bild) werden entfernt
- eigene Ausspracheregeln in AUSSPRACHE ergänzen"""
import re, sys
from num2words import num2words

AUSSPRACHE = {
    'immoevaluator.de': 'Immo-Evaluator punkt d e', 'immoevaluator': 'Immo-Evaluator',
    'AfA': 'Abschreibung', 'EK': 'Eigenkapital', 'NK': 'Nebenkosten', 'EZB': 'E-Zett-Be',
    'z. B.': 'zum Beispiel', 'z.B.': 'zum Beispiel', 'ca.': 'circa', 'inkl.': 'inklusive', 'ggf.': 'gegebenenfalls',
    'Mio.': 'Millionen', 'Mrd.': 'Milliarden', 'Nr.': 'Nummer', 'qm': 'Quadratmeter', 'm²': 'Quadratmeter',
    'BGB': 'Be-Ge-Be', 'GmbH': 'Ge-Em-Be-Ha', 'ETF': 'E-Te-Ef', 'KfW': 'Ka-Ef-We', 'Destatis': 'Destatis',
    '&': 'und', '§': 'Paragraf',
}

def zahl(s):
    s = s.replace('.', '')
    if ',' in s:
        a, b = s.split(',', 1)
        nach = num2words(int(b), lang='de') if len(b) <= 2 and not b.startswith('0') else ' '.join(num2words(int(c), lang='de') for c in b)
        return glatt(num2words(int(a), lang='de')) + ' Komma ' + nach
    return glatt(num2words(int(s), lang='de'))

def glatt(w):
    # „einhundert“ → „hundert“, „eintausend“ → „tausend“ (klingt natürlicher)
    return re.sub(r'^ein(hundert|tausend)', r'\1', w)

def norm(t):
    t = t.replace('*', '').replace('−', 'minus ').replace('–', ' – ')
    for k, v in sorted(AUSSPRACHE.items(), key=lambda kv: -len(kv[0])):
        t = re.sub(r'(?<![\w-])' + re.escape(k) + r'(?![\w-])', v, t)
    t = re.sub(r'\b(19|20)(\d\d)\b(?![.,]\d)', lambda m: num2words(int(m.group(0)), lang='de', to='year'), t)
    t = re.sub(r'(\d[\d.]*(?:,\d+)?)\s*%', lambda m: zahl(m.group(1)) + ' Prozent', t)
    t = re.sub(r'(\d[\d.]*(?:,\d+)?)\s*€', lambda m: zahl(m.group(1)) + ' Euro', t)
    t = re.sub(r'€\s*(\d[\d.]*(?:,\d+)?)', lambda m: zahl(m.group(1)) + ' Euro', t)
    t = re.sub(r'(\d+)\.(?=\s+(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember))', lambda m: num2words(int(m.group(1)), lang='de', to='ordinal') + 'n', t)
    t = re.sub(r'\d[\d.]*(?:,\d+)?', lambda m: zahl(m.group(0)), t)
    return re.sub(r'\s+', ' ', t).strip()

if __name__ == '__main__':
    src, dst = sys.argv[1:3]
    open(dst, 'w').write(norm(open(src).read()) + '\n')
    print(open(dst).read())
