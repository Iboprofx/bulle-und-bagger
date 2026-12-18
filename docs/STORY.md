# STORY – Runbook (ab 13.12.2026, 1 Video pro Tag)

Vorbilder für den Aufbau: Story-Reels von App-Accounts (Naviou, Novaire). Eigener Look: hell, Blau-Akzent #1a3f9e, nachgebaute UI-Karten. Keine Kopien fremder Texte/Designs.
Referenz-Videos: content/story/st001.json (Steuern sparen) und content/story/st002.json (Makler) – st002 ist die Vorlage.

## Inhalt
- **20–30 s** (Facebook-Auswertung 13.12.: Reels mit 15–30 s bekamen 1.441 Aufrufe, 30–45 s nur 211, 45–60 s nur 225). Skript max. 60–75 Wörter, 7–10 kurze Sätze. Eine kleine Alltagsgeschichte in der Du-Form für Leute zwischen 18 und 35, die zeigt: ein Immobilien-/Geld-Problem, das man nicht versteht → Wendung → Auflösung mit Zahlen → immoevaluator rechnet es dir aus.
- SATZ 1 = HOOK, der sofort neugierig macht und die Antwort NICHT verrät (er steht ab Frame 0 groß im Bild). Kein Intro, kein Logo am Anfang.
- Struktur (kompakt!): Hook (1 Satz) → Problem/Verwirrung (1–2 Sätze, Chat-Szene) → Auflösung in max. 3 Rechenzeilen → großer Ergebnis-Moment (reveal, dunkler Screen, leuchtende Zahl) → 1 Satz immoevaluator + kurze Pointe. Lieber eine Zahl weniger als eine Sekunde zu lang. Der Schluss soll zum Anfang zurückführen (Loop).
- Themen-Ideen (jede nur einmal, vorher in content/story/ prüfen): Mieten vs. Kaufen mit 25; Eigenkapital – wie viel wirklich?; Nebenkostenabrechnung prüfen; Kaufnebenkosten (warum 10 % extra); Tilgung 1 % vs. 3 %; Wohnung als Kapitalanlage mit 30 – lohnt das?; Zinsbindung 10 vs. 15 Jahre; Bausparvertrag – sinnvoll?; Instandhaltungsrücklage; Mietrendite brutto vs. netto; Leerstand; Sonder-AfA Neubau; Erbschaft Wohnung – behalten oder verkaufen?; WG-Zimmer vermieten.
- Zahlen: nur eigene, mit Python nachgerechnete Beispielrechnungen mit realistischen Annahmen, oder Fakten aus Quellen (WebSearch). Nichts schönrechnen. Annahmen kommen als `footnote` ins JSON, dazu „Keine Finanz-/Steuerberatung“.

## Aussprache (WICHTIG)
script_tts.txt NICHT von Hand schreiben, sondern aus script_display.txt erzeugen: `python pipeline/normalize_de.py work/NNN/script_display.txt work/NNN/script_tts.txt` (schreibt Zahlen, €, %, Jahreszahlen, Abkürzungen wie EZB/AfA/immoevaluator korrekt aus). Neue Problemwörter in AUSSPRACHE in pipeline/normalize_de.py ergänzen. Stimme läuft jetzt mit dem größeren Modell (1.7B, natürlicher; ca. 7× Echtzeit).

## Pipeline
1. `work/stNNN/script_tts.txt` (Zahlen ausgeschrieben, „Immo-Evaluator“) und `script_display.txt` (gleiche Sätze; Ziffern mit €/%, Schlüsselwörter mit *Sternchen* für blaue Hervorhebung). Satztrennung an . ? ! – beide Dateien gleich viele Sätze (prüfen!).
2. Setup: `pip install --break-system-packages --index-url https://download.pytorch.org/whl/cpu torch torchaudio && pip install --break-system-packages qwen-tts soundfile faster-whisper`
3. Stimme (kostenlos, feste Erzählerstimme): `python pipeline/tts_local.py erzaehler work/stNNN/script_tts.txt work/stNNN/vo_raw.wav` (≈ 5–8 min, im Hintergrund starten und abwarten).
4. Wort-Zeiten: `ffmpeg -i work/stNNN/vo_raw.wav -ar 16000 -ac 1 work/stNNN/raw16.wav && python pipeline/story_align.py work/stNNN/raw16.wav work/stNNN/script_tts.txt work/stNNN/script_display.txt work/stNNN/sent_raw.json`
5. Sprechdynamik: `work/stNNN/plan.json` = je Satz [tempo, pause_s]. Grundtempo 1.25 (zügig!), Aufbau-Sätze 1.3, Pointen 1.05–1.1; Pausen 0.05–0.15, vor/nach Pointen 0.4–0.6. Dann `python pipeline/pace.py work/stNNN/vo_raw.wav work/stNNN/sent_raw.json work/stNNN/plan.json work/stNNN/vo_paced.wav work/stNNN/sentences.json` und `ffmpeg -i work/stNNN/vo_paced.wav -af "acompressor=threshold=-20dB:ratio=3:attack=5:release=60:makeup=2,loudnorm=I=-14:TP=-1.5" -ar 44100 public/vo/story/stNNN.mp3`. Zielänge 20–30 s, harte Obergrenze 32 s – sonst Skript kürzen und neu erzeugen.
6. In sentences.json „€“/„%“-Wörter an das vorige Wort hängen (mit  ), wie in st002.
7. `content/story/stNNN.json`: audio, sentences, scenes, end (= letztes Wort + 1.2), footnote, musicSrc `music_story_tension.mp3`, music 0.2, musicDelay = (Frame des Reveal-Hits / 30) − 48.0 (der Musik-Höhepunkt liegt bei 48 s; negativer Wert = Musik startet später im Track, das ist richtig so), sfx [{at: hitFrame, src: 'sfx/hit.mp3', volume: 0.7}, {at: 0, src: 'sfx/intro_boom.mp3', volume: 0.35}].
   Szenen-Typen (src/Story.tsx): grid, listing, chat (label, msg, msg2/msg2At, reply/replyAt, chips), confused, big (emoji), check (items, badge), calc (chips, rows mit at/color/big), reveal (old, value, sub, hitAt in Frames = Startframe des Pointen-Worts, color), app (tiles, bigLabel, bigValue), end. `from`/`to`/`at` sind Satzindizes. Jede Szene max. ~4 s, dann wechseln; insgesamt 4–6 Szenen.
8. Render: `npx remotion render src/index.ts Story out/ST-NNN.mp4 --props=content/story/stNNN.json --browser-executable=/usr/bin/google-chrome --codec=h264 --concurrency=2` (≈ 6 min). 5 Frames prüfen (abgeschnittener Text? Karten im Bild?).
9. `videos/ST-NNN.mp4` committen + pushen (git add -f für public/vo).
10. Metricool (brand 8265727, Europe/Berlin): instagram REEL (isAiGenerated true), tiktok (title Pflicht, isAigc true), youtube short (Titel mit #shorts, madeForKids false, isAiGeneratedContent true, category EDUCATION), facebook REEL. Text: Hook-Satz, 1 Satz Nutzen, „Rechne selbst: immoevaluator.de“, „Beispielrechnung, keine Finanz-/Steuerberatung. KI-Stimme.“, 6–8 Hashtags.
