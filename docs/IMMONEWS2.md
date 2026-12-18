# IMMONEWS 2 – Runbook (ab 09.12.2026, Pilot BB-025)

Vorbild für den Aufbau: große Finanz-News-Reels (finanz.lehre). Eigener Look: Bulle & Bagger, keine Eule, keine fremden Designs.

## Format
- 40–50 s, EINE Figur pro Video (abwechselnd Bulle / Bagger), ein Thema.
- Kopfzeile „IMMONEWS TT.MM.JJJJ“, Label „KI-generiert“ (Pflicht).
- Alle 2–3 s ein neuer Beat: neue Pose + neues Icon (Fluent-3D-Emoji) mit Schlagwort ODER große Zahlenkarte.
- Gelbe Wort-für-Wort-Untertitel, Zoom 1.1–1.2 auf jedem 2.–3. Beat, Hintergrund-Icons.
- Skript-Aufbau: 1) große Zahl / harte News (0–3 s) 2) Kontext 3) „Aber was heißt das für dich?“ (Zoom, ❓) 4) eigene Beispielrechnung in Euro 5) Wendung „der Punkt, den kaum einer kennt“ 6) was tun 7) „Rechne dein Objekt vorher durch, mit immoevaluator punkt d e. Folg uns für Immonews jeden Tag.“
- Themen: aktuell + breit + emotional (Bauzinsen, Immobilienpreise, Mieten, Nebenkosten, Heizung, Grundsteuer, Wohngeld, Mietrecht-Urteile). Cover-Frage im Titel.
- Zahlen nur aus aktuellen Quellen (WebSearch) oder als eigene, im Video gekennzeichnete Beispielrechnung. Quellen in `source`.

## Posen (public/poses/*.png, freigestellt)
- Bulle: bulle_serious, bulle_talk, bulle_explain, bulle_point, bulle_you (zeigt auf Zuschauer), bulle_think, bulle_shock, bulle_worried, bulle_crossed, bulle_up, bulle_down
- Bagger: bagger_serious, bagger_talk, bagger_explain, bagger_point, bagger_think, bagger_shock, bagger_worried, bagger_up, bagger_hint
- Dieselbe Pose nicht zweimal hintereinander.

## Aussprache (WICHTIG)
script_tts.txt NICHT von Hand schreiben, sondern aus script_display.txt erzeugen: `python pipeline/normalize_de.py work/NNN/script_display.txt work/NNN/script_tts.txt` (schreibt Zahlen, €, %, Jahreszahlen, Abkürzungen wie EZB/AfA/immoevaluator korrekt aus). Neue Problemwörter in AUSSPRACHE in pipeline/normalize_de.py ergänzen. Stimme läuft jetzt mit dem größeren Modell (1.7B, natürlicher; ca. 7× Echtzeit).

## Pipeline
1. Thema + Fakten recherchieren (WebSearch), Skript ~110–130 Wörter.
2. Stimme (KOSTENLOS, lokal – ab 10.12.2026 Standard, kein ElevenLabs mehr für Sprache):
   - Zwei Textdateien schreiben: `work/NNN/script_tts.txt` (Zahlen als Wörter ausgeschrieben, „immoevaluator“ als „Immo-Evaluator“) und `work/NNN/script_display.txt` (gleiche Sätze, Zahlen als Ziffern mit €/%). Beide müssen exakt dieselben Sätze haben (Trennung an . ? !).
   - Setup: `pip install --break-system-packages --index-url https://download.pytorch.org/whl/cpu torch torchaudio && pip install --break-system-packages qwen-tts soundfile faster-whisper`
   - `python pipeline/tts_local.py bulle|bagger work/NNN/script_tts.txt work/NNN/vo_raw.wav` (≈ 5 min, im Hintergrund starten und warten)
   - Wort-Zeiten: `ffmpeg -i work/NNN/vo_raw.wav -ar 16000 -ac 1 work/NNN/raw16.wav && python pipeline/story_align.py work/NNN/raw16.wav work/NNN/script_tts.txt work/NNN/script_display.txt work/NNN/sent.json && python pipeline/words_from_align.py work/NNN/sent.json work/NNN/words.json`
   - Beat-Startzeiten = Startzeit des ersten Worts jedes Satzes aus sent.json.
   - Nur falls die lokale Stimme scheitert: Fallback ElevenLabs `creative_generate_speech` (eleven_v4, generations_count 1; Bulle `UWIS1FSyElVr3TaO2JYD`, Bagger `Cx9eG8CNCDtCPeLiemtm`).
3. Audio: `ffmpeg -i work/NNN/vo_raw.wav -af "atempo=1.18,acompressor=threshold=-20dB:ratio=3:attack=5:release=60:makeup=2,equalizer=f=3000:t=q:w=1.2:g=2.5,loudnorm=I=-14:TP=-1.5" -ar 44100 public/vo/im/bbNNN.mp3`
4. JSON `content/immonews/bbNNN.json` nach Vorlage `bb025.json`: date, audio, speed 1.18, musicSrc music_action_c.mp3, music 0.13, source, words [{w,s,e}] (Rohzeiten), beats [{t, pose, icon+label | big{value,label,color,arrow}, zoom?, note?}], end = Ende letztes Wort + 0.3.
   Beat-Startzeiten = Satzanfänge (Rohzeit). Icons als Emoji-Zeichen.
5. Render: `npx remotion render src/index.ts Immonews out/BB-NNN.mp4 --props=content/immonews/bbNNN.json --browser-executable=/usr/bin/google-chrome --codec=h264 --concurrency=2` (~5 min; bei Timeout im Hintergrund laufen lassen und warten).
6. Stichprobe: 4 Frames mit ffmpeg ansehen (Text abgeschnitten? Pose passt?).
7. `videos/BB-NNN.mp4` committen + pushen (git add -f für public/vo).
8. Metricool (brand 8265727, Europe/Berlin): createScheduledPost, Netzwerke instagram (REEL, isAiGenerated true), tiktok (title Pflicht, isAigc true), youtube (short, title mit #shorts, madeForKids false, isAiGeneratedContent true), facebook (REEL). Media = raw.githubusercontent-URL. Text mit „KI-generierte Figuren“ und bei Rechnungen „Keine Finanzberatung“.
