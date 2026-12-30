# DUO – Runbook (ab 19.12.2026), 1:1 nach dem Aufbau der finanz.lehre-Top-Reels
Analyse 19.12. (finanz.lehre, 92.600 Follower): letzte 24 Reels 33.000–196.000 Aufrufe, typisch 90.000–140.000. Länge 88–93 s.
Top: „Warum bin ich sofort im Minus?“ 196.000, „5 Vorteile Altersvorsorgedepot“ 181.000.

## REGEL NR. 1 (ab 28.12.2026): Für ALLE verständlich, nicht für Immo-Profis
Problem: Fachthemen (Tilgung, AfA, Grunderwerbsteuer) versteht der Durchschnittsmensch nicht in 2 Sekunden → er wischt weg → kurze Watchtime → Algorithmus zeigt das Video kaum. DU-001 bis DU-007 waren zu fachlich und zu lang (50–66 s).
Test für jedes Skript: Würde es ein 17-Jähriger oder deine Oma beim ersten Hören verstehen? Wenn nein → umschreiben.

1. THEMA = Alltag, nicht Immobilien-Technik: Miete, Gehalt, Inflation, Vermieter, „Warum kann ich mir nichts leisten?“, Wohnung finden, Nebenkosten, Sparen. Immobilien/App sind die Pointe am Ende, nicht der Einstieg.
2. HOOK OHNE FACHWORT, mit Gefühl („Bin ich der Dumme?“, Neid, Ungerechtigkeit, Neugier) und Bezug zum Zuschauer („du/dein“): z. B. „Warum zahlt dein Vermieter weniger Steuern als du?“, „Was verdient dein Vermieter eigentlich an dir?“. Verbotene Wörter im Hook: AfA, Tilgung, Grunderwerbsteuer, Zinsbindung, Cashflow, Rendite, Werbungskosten, Kaufpreisfaktor.
3. EINE Erkenntnis, EINE runde Zahl (z. B. „rund 300 € im Monat“). Keine Listen mit 3–5 Punkten, keine Prozente mit Komma, keine Rechenwege. Max. 2–3 Zahlen im ganzen Video.
4. ALLTAGSVERGLEICH für jede Zahl: „so viel wie ein Netflix-Abo jeden Monat“, „ein Urlaub pro Jahr“, „ein Kleinwagen“.
5. LÄNGE 20–30 s (max. 32 s), 50–75 gesprochene Wörter, 5–7 Zeilen.
6. Bagger spricht wie ein normaler Mensch (umgangssprachlich, emotional: „Moment… heißt das, ich bin der Dumme?“, „Echt jetzt?!“). Bulle erklärt wie einem Kumpel, kurze Sätze, keine Fachbegriffe (falls unvermeidbar: sofort in 3 Wörtern erklären).
7. Schluss: kurze Auflösung + CTA „Schreib RECHNER in die Kommentare“ (oder „Rechne es selbst aus: immoevaluator.de“). Details/Fachwissen gehören in die App, nicht ins Video.

## Der Aufbau (Look wie bisher, Inhalt nach Regel Nr. 1)
1. Sek. 0: NAHAUFNAHME auf Bagger (verwirrt) + oben große Frage, 2 Zeilen, letztes Wort in Gold. Kein Logo, kein Intro.
2. Bagger stellt die Alltagsfrage (Ich-/Du-Form, Gefühl, ggf. 1 runde Zahl). Bei ca. 1,5–2 s Kamera raus → beide Figuren.
3. Bulle: 1 Satz Einordnung („Ganz einfach:“ / „Weil …“), dann die EINE Erkenntnis mit großer Zahl + Alltagsvergleich (Icon).
4. Bagger reagiert 1× emotional (Nahaufnahme), Bulle löst auf/Wendung („Aber: das kannst du auch.“, grün).
5. CTA. Look: heller grauer Verlauf, Oswald fett, Untertitel 1 Wort, schwarz, schräg, über dem Sprecher.

## Hook-Formeln
- ZUKUNFT/FOMO (wie ki.wissenswert, ~1.000 Likes/Tag): „In 10 Jahren zahlst du …“, „In 5 Jahren ist das ganz normal – und wer jetzt anfängt, …“, „Wer 2027 noch zur Miete wohnt, …“
- „Warum [jemand anderes] [Vorteil] – und du nicht?“ („Warum wird dein Vermieter reicher, während du Miete zahlst?“)
- „Was [Person aus dem Alltag] dir nicht sagt“ („Was dir dein Vermieter nicht sagt“)
- „Bin ich dumm, wenn ich [Alltagsentscheidung]?“ („Bin ich dumm, weil ich zur Miete wohne?“)
- „Wie viel [Alltagsding] kostet dich wirklich?“ („Wie viel kostet dich Miete in 10 Jahren?“)

## Produktion
- Skript: content/duo/duNNN_script.json (lines[{who,text}] + beats[{line,word,head,icons|big,cam,bagger,bulle}]), Vorlage du001. Zeilen max. ~110 Zeichen (sonst Endlosschleife der Stimme), 20–30 s gesamt (siehe Regel Nr. 1).
- Stimmen: `python pipeline/tts_dialog.py content/duo/duNNN_script.json work/duNNN` (1.7B-Modell, Aussprache automatisch über normalize_de)
- Montage: `python pipeline/duo_build.py content/duo/duNNN_script.json work/duNNN content/duo/duNNN.json 1.1`
- Render: `npx remotion render src/index.ts Duo out/DU-NNN.mp4 --props=content/duo/duNNN.json --browser-executable=/usr/bin/google-chrome --codec=h264 --concurrency=2`
- Posen Bagger (Fragesteller): bagger_worried (Hook-Nahaufnahme), bagger_think, bagger_talk, bagger_point, bagger_up (am Ende zufrieden). NICHT bagger_shock/serious (unscharf/fehlerhaft).
- Caption: Frage wiederholen + „Jeden Tag Immo-Wissen. Keine Steuerberatung.“ + 5 Hashtags. Immer als KI-generiert markieren.

## Ab 25.12.2026: Stimme + Musik
- STIMME (ab 02.01.2027): ElevenLabs statt lokaler Stimme. Bulle = „Lennard“ (HNYELfQMgCeL9N0RGyxo), Bagger = „Finn“ (1J0wWp4zPQIvsK7Xwh34), Modell eleven_v4.
  1. `python pipeline/tts_lines.py content/duo/duNNN_script.json` → Sprechfassung je Zeile + Zeichensumme.
  2. ElevenLabs account_get_usage: Restzeichen (character_limit − character_count) müssen Zeichensumme + 100 abdecken, sonst lokale Stimme (tts_dialog.py) als Fallback.
  3. creative_create_flow, dann je Zeile creative_generate_speech (prompt = Sprechfassung, model_id eleven_v4, voice_id, generations_count 1, flow_id). Warten bis fertig (creative_get_flow_run_status), dann creative_get_generations → preview_url mit curl laden → `ffmpeg -i x.mp3 -ar 24000 -ac 1 work/duNNN/line_XX.wav`. Nie eine Generierung doppelt starten.
  4. duo_build.py mit Tempo 1.05 (ElevenLabs spricht schon natürlich).
- MUSIK: lizenzfreie „Slowed“-Lofi-Musik public/music_slowed_lofi.mp3 (selbst generiert, Higgsfield/ElevenLabs Music). Geschützte Songs NIE in die Datei einbauen.
  - Render IMMER mit `"music": 0` → out/DU-NNN_ig.mp4 (für Instagram).
  - `sh pipeline/add_music.sh out/DU-NNN_ig.mp4 out/DU-NNN.mp4` → Version mit Lofi für TikTok/YouTube/Facebook.
  - Instagram bekommt den echten Song „Still Love You (slowed)“ legal über Metricool instagramData.audioConfiguration aus der Instagram-Musikbibliothek.

## Ab 30.12.2026: Viral-Elemente (Pflicht in jedem Video)
- ZÄHLER: Jede große Zahl ("big") zählt automatisch von 0 hoch und ploppt am Ende (count: false nur bei Jahreszahlen/Prozent ohne Effekt). Die Zahl ist der Höhepunkt → als "big" setzen, nicht nur als Icon-Label.
- SCHLOSS-VORSCHAU (wie echtpreis): Bei Themen mit 2–3 Teilaspekten direkt nach dem Hook ein Beat mit "locks": [{title, sub, value}] → Karten mit 🔒. In den folgenden Beats dieselbe Liste wiederholen und die jeweils besprochene Karte mit "open": true (+ "tone": "red"/"green") aufdecken. Hält Zuschauer bis zum Ende („ich will das letzte Schloss sehen“). Max. 3 Karten, Titel 1–2 Wörter, value kurz (z. B. „+6 %“, „120 €“, „✓“).
- Bei nur EINER Erkenntnis: statt Schlössern Zukunfts-Hook + Zähler.
- CTA: „Schreib RECHNER in die Kommentare“ – ManyChat schickt automatisch den Link (Einrichtung: docs/MANYCHAT.md).
