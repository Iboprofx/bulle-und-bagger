# Bulle & Bagger – täglicher Lauf

Ein Lauf erzeugt **ein** Short aus der nächsten offenen Idee und plant es in Metricool ein. Es gibt drei Läufe pro Tag (Slots morgens, mittags, abends).

## 0. Setup (jede frische Session)
```bash
# Repo zuerst mit add_repo(owner=Iboprofx, repo=bulle-und-bagger, access=push) anhängen
git clone --depth 1 https://github.com/Iboprofx/bulle-und-bagger.git && cd bulle-und-bagger
npm ci
pip install --break-system-packages -q faster-whisper   # nur falls eine Folge transkribiert werden muss
```
Rendern: `npx remotion render src/index.ts Short out/<id>.mp4 --props=content/shorts/<id>.json --browser-executable=/usr/bin/google-chrome --codec=h264 --concurrency=2`
(Fehlt Chrome: `npx remotion browser ensure`.)

## 1. Thema wählen
- `content/backlog.json` → erste Idee mit `status: "open"`.
- Keine offene Idee mehr → nächste Folge aus `https://immocation.podigee.io/feed/mp3` (älteste, deren Nummer nicht in `episodes_done` steht; Feed per WebFetch lesen, MP3 per curl laden), mit `python3 pipeline/transcribe.py ep.mp3 ep.txt` transkribieren (dauert ~9 Min. pro 34 Min. Audio), 5–8 neue Ideen in den Backlog schreiben, Folge in `episodes_done` eintragen.

## 2. Skript schreiben
Format wie `content/shorts/e079-6.json` (Ibis' Vorgabe 30.11.), 45–60 s:
1. `hook` (Szenen-Hook, s. u.) – 2 Zeilen
2. `jingle` variant `stinger` (dur 2.4) – kurzes „Bulle und Bagger!“ mit Logo
3. **Problem** zuerst erklären: `tip` mit `badge: "DAS PROBLEM"`, `badgeColor: "#ff6b6b"`, `icon: "!"` – Bulle sagt in 1 Zeile klar, worum es geht und warum es ein Problem ist („Das Problem: …“)
4. **Rechnung/Erklärung**: `compare` (Titel beginnt mit „Die Rechnung:“) und 1–2 `number`
5. **Lösung**: `tip` mit `badge: "DIE LÖSUNG"`
6. `cta`
7. `jingle` variant `full` (dur 6.1) – Sonic Logo „Bulle rechnet, Bagger checkt – Bulle und Bagger!“ (`public/jingle/jingle_v1.mp3`, Musik wird automatisch geduckt)
Regeln:
- Nur das **Thema** aus dem Podcast übernehmen. Keine Zitate, keine Nacherzählung von Fällen, **eigene Beispielzahlen**.
- Rechnungen nachrechnen (Python), Steuer-/Rechtsregeln per WebSearch auf den aktuellen Stand prüfen. Im Zweifel Idee überspringen (`status: "skipped"`, Grund notieren).
- **Hook (die ersten 2 Sekunden entscheiden) – Ibis' Vorgabe 30.11.:**
  - Die Hook darf die Antwort **nicht** verraten. Sie muss eine offene Frage im Kopf erzeugen („Warum?“, „Was ist da los?“). Kein Fazit, keine Zahl als Auflösung im Einstieg.
  - Stil „mitten in der Szene“: Bulle unterbricht Bagger in einem Moment kurz vor einer Entscheidung – z. B. „Halt! Unterschreib das NICHT!“ → Bagger: „Warum? Die Rate ist doch super niedrig!“. Zwei kurze Zeilen (je ≤ 7 Wörter), danach folgt die Auflösung Schritt für Schritt; die große Zahl kommt erst später.
  - Bild: ein konkretes Objekt der Situation ist ab Frame 0 zu sehen (z. B. Vertrag mit Unterschrift, die gerade gezogen wird), roter Stempel/Störer knallt nach ~0,4 s rein (Shake + Flash + SFX).
  - Spec (Vertrags-Hook): `contract` = {bank, title, rows: [[Label, Wert], …], highlightRow, highlightAt (Frame, wenn Bagger das Detail nennt)}, `kicker` = Stempeltext (z. B. „STOPP“), `kickerAt` ≈ 12, `sfx` = `sfx/bagger_slam.mp3`, `text` leer. Andere Situationen (Exposé, Mietvertrag, Bankangebot) über dieselben Felder abbilden – nur Titel/Zeilen ändern. Beispiel: `content/shorts/e079-6.json`.
  - Hook-Clip (unscharfer Hintergrund) ist nur 5 s lang: clipStart + Hook-Dauer ≤ 5 s.
- Bulle = Finanzen, Bagger = Immobilie. Zahlen im Sprechtext ausschreiben („drei Komma vier Prozent“), im Untertitel als Ziffern.
- Hook-Clip: `hf/bulle.mp4` wenn Bulle führt, `hf/bagger.mp4` wenn Bagger führt (clipStart nach obiger Regel; bei kurzen Hooks wie bisher 1.2 bzw. 3.2).
- CTA immer auf die App: „… in unserer App. Link im Profil.“ – url `immoevaluator.de`.

## 3. Stimmen (ElevenLabs-Connector)
- Stimmen/Modell aus `content/voices.json`. `creative_generate_speech`, `generations_count: 1`, **eine Zeile nach der anderen** (~8 s Pause), nie parallel.
- URLs via `creative_get_generations`, nach `public/vo/orig/<id>-<n>.mp3` laden, mit `pipeline/prep_audio.sh` nach `public/vo/<id>-<n>.mp3`; ausgegebene Dauer + 0,1 s als `dur` eintragen.
- Bei „busy“: keine weitere Generierung in diesem Turn, per `send_later` (1–2 Min.) fortsetzen.

## 4. Rendern & prüfen
- Spec speichern unter `content/shorts/<id>.json`, rendern (s. o.).
- 6–8 Kontrollbilder mit `ffmpeg -i … -ss <t> -frames:v 1` ziehen und ansehen: Text überlappt nicht, Zahlen erscheinen zur richtigen Zeit, keine leeren Szenen.

## 5. Veröffentlichen
- Video nach `videos/<id>.mp4` kopieren, committen und pushen (`git -c push.negotiate=true push`). Öffentliche URL: `https://raw.githubusercontent.com/Iboprofx/bulle-und-bagger/main/videos/<id>.mp4` – vor dem Einplanen mit `curl -sI` prüfen (200). (GitHub-Releases sind in Scheduled-Sessions gesperrt.)
- Metricool (Brand `bulleundbagger`, blogId 8265727): **`createScheduledPost` mit `draft: true`** – als Entwurf zum Slot-Termin ablegen; Ibis plant/veröffentlicht selbst. (`createScheduledPostForReview` geht im Free-Plan nicht: 403.) Nie ohne `draft: true` einplanen.
  - **Slots:** täglich 08:00, 12:30 und 18:00 Europe/Berlin (Test, welche Uhrzeit besser läuft). Termin = der früheste Slot ab jetzt (mind. 45 Min. in der Zukunft), der im Backlog noch nicht als `posted_for` belegt ist. Pro Slot genau ein Post.
  - In den Backlog `posted_for` als `YYYY-MM-DD HH:MM` und `slot` (`morgens`/`mittags`/`abends`) schreiben – für die spätere Auswertung nach Uhrzeit.
  - providers: instagram (REEL, isAiGenerated true), tiktok (isAigc true), youtube (type short, title = Hook, madeForKids false, isAiGeneratedContent true, category EDUCATION), facebook (REEL) – Facebook nur, wenn in `getBrandSettings` verbunden.
  - Text: 1–2 Sätze + 4–6 Hashtags + „Keine Steuer-, Anlage- oder Finanzierungsberatung. Vereinfachte Beispielrechnung.“
- Backlog: `status: "scheduled"`, `video`, `posted_for` (Datum), Metricool-`plannerUrl`.

## 6. Abschluss
- `git add content videos && git commit -m "Short <id>" && git -c push.negotiate=true push` (Specs, Backlog, fertiges Video; keine Einzel-Audios).
- Kurze Meldung an Ibis: Thema, Link zum Video, Metricool-Link zum Entwurf.
