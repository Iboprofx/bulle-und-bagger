# LESE-REEL – Runbook (ab 18.12.2026)
Muster der erfolgreichsten Immobilien-Reels auf Instagram (Dez. 2026: Vergleichstabellen-Reels kleiner Accounts mit 120.000–270.000 Aufrufen):
6–8 s, KEINE Stimme, rote Warn-Hook oben, dichte Vergleichstabelle mit konkreten Euro-Werten, nachdenkliche Figur im Hintergrund, Musik.
Zuschauer schaffen es nicht in 7 s → pausieren, schauen mehrfach, speichern, teilen.

- Komponente: src/LeseReel.tsx, Vorlage: content/lese/le001.json (Eigenkapital 0 vs. 50.000 €).
- Hook: Warnung/Frage + konkreter Betrag („Das kostet dich 26.000 € mehr Zinsen“). Muster: „X? Das kostet dich Y €“, „Gleiche Wohnung – Y € Unterschied“, „Niemals …, bevor du das gerechnet hast“.
- Tabelle: zwei Varianten (links rot = die typische Entscheidung, rechts blau = die bessere), 3 Blöcke: Eckdaten (5–7 Zeilen), laufend (2–3 Zeilen, Cashflow nach Steuer), „Nach 10 Jahren:“ (2–3 Zeilen). Alle Werte mit Python rechnen, Annahmen in die footnote, „Beispielrechnung, keine Finanzberatung“.
- `highlight` = [Block, Zeile] der Zeile mit der Pointe.
- Render: `npx remotion render src/index.ts LeseReel out/LE-NNN.mp4 --props=content/lese/leNNN.json --browser-executable=/usr/bin/google-chrome --codec=h264 --concurrency=2`
- Caption: Hook wiederholen, 1 Satz Erklärung, „Kommentiere RECHNER und ich schick dir den Link zum Durchrechnen“ bzw. „Rechne dein Objekt durch: immoevaluator.de“, Hinweis Beispielrechnung, 6–8 Hashtags.
- Themen-Ideen: Tilgung 1 % vs. 3 %, Zinsbindung 10 vs. 15 J., Altbau vs. Neubau (AfA), Bundesland A vs. B (Grunderwerbsteuer), Mieten vs. Kaufen, Makler mit/ohne, Sondertilgung vs. ETF, WG-Zimmer vs. ganze Wohnung vermieten, Kaufpreis-Faktor 20 vs. 25.

## Ab 02.01.2027 (Testwoche): Alltags-Version
- Themen für ALLE (nicht nur Investoren): zwei Optionen, die jeder kennt, gegenübergestellt. Queue: content/queue/lese/README.md.
- Hook oben rot/weiß, Warnung + Betrag, Du-Form („Du zahlst 38.000 € zu viel, wenn …“).
- Tabelle max. 8–10 Zeilen, runde Beträge, letzte Zeile = Pointe (highlight).
- Musik: "musicSrc": "music_slowed_lofi.mp3", "musicStart": 0, "music": 0.5. Dauer 8 s ("seconds": 8).
- Render: `npx remotion render src/index.ts LeseReel out/LE-NNN.mp4 --props=content/lese/leNNN.json --browser-executable=/usr/bin/google-chrome --codec=h264 --concurrency=2`
