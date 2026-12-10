"""Macht aus story_align-Ausgabe (Sätze) die flache Wortliste für Immonews-JSON (words: [{w,s,e}], Rohzeiten)."""
import sys, json
s = json.load(open(sys.argv[1]))
json.dump([w for x in s for w in x['words']], open(sys.argv[2], 'w'), ensure_ascii=False)
print('ok', sum(len(x['words']) for x in s), 'Wörter')
