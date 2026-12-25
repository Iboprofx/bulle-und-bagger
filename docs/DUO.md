# DUO – Runbook (ab 19.12.2026), 1:1 nach dem Aufbau der finanz.lehre-Top-Reels
Analyse 19.12. (finanz.lehre, 92.600 Follower): letzte 24 Reels 33.000–196.000 Aufrufe, typisch 90.000–140.000. Länge 88–93 s.
Top: „Warum bin ich sofort im Minus?“ 196.000, „5 Vorteile Altersvorsorgedepot“ 181.000.

## Der Aufbau (genau so übernehmen)
1. Sek. 0: NAHAUFNAHME auf den Ahnungslosen (Bagger, verwirrte Pose) + oben große Frage, 2 Zeilen, letzte Zeile = 1 Wort in Gold („SOFORT 26.000 € IM / MINUS?“). Kein Logo, kein Intro.
2. Bagger stellt die Frage, die der Zuschauer hat (Ich-Form, konkrete Zahl). Bei ca. 1,5–2 s fährt die Kamera raus → beide Figuren.
3. Bulle (Experte mit Mikro) antwortet: erst 1 Satz Einordnung („Ganz normal. Das sind die …“), dann NUMMERIERT („Nummer 1 … Nummer 2 … Nummer 3“) – Überschrift oben wechselt auf „NUMMER 1 / STICHWORT“.
4. Zu jeder Nummer: Icon mit Label, danach große rote/grüne Zahl. Bagger reagiert dazwischen mit kurzen Fragen („Zwölftausend nur für eine Steuer?“) – jeweils Nahaufnahme.
5. Wendung („Aber: …“, grün) → Auflösung → CTA: „Schreib RECHNER in die Kommentare“ + immoevaluator.de.
6. Look: heller grauer Verlauf, Oswald fett in Großbuchstaben, Untertitel 1 Wort, schwarz, schräg, über dem Kopf des Sprechers.

## Themen-Formeln (wie finanz.lehre)
- „Warum bin ich sofort im Minus?“-Typ: Frage des Anfängers in Ich-Form mit Betrag
- „X Vorteile / X Fehler / X Kosten von …“ (Listicle, Zahl in der Überschrift)
- Begriffs-Frage: „Was ist eigentlich die AfA?“, „Grundsteuer?“, „Sondertilgung?“

## Produktion
- Skript: content/duo/duNNN_script.json (lines[{who,text}] + beats[{line,word,head,icons|big,cam,bagger,bulle}]), Vorlage du001. Zeilen max. ~110 Zeichen (sonst Endlosschleife der Stimme), 45–60 s gesamt.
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
