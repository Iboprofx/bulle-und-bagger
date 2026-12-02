# Bulle & Bagger – täglicher Lauf

Ein Lauf erzeugt **ein** Short aus der nächsten offenen Idee und legt es in Metricool als Entwurf ab. Es gibt drei Läufe pro Tag (Slots morgens, mittags, abends).

**Zuerst `docs/STRATEGIE.md` lesen – sie ist verbindlich (Aufbau, Hook-Regeln, Antwort-Check, Caption, Sendeplätze, Videolog) und geht bei Widersprüchen diesem Runbook vor.**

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
Format (Stand 30.11. nachmittags, nach Reel-Analyse von e079-6 – Ibis hat „Jingle ans Ende“ gewählt), **30–35 s Sprechzeit + 6 s Jingle**:
| Zeit | Szene | Inhalt |
|---|---|---|
| 0–3 s | `hook` (Vertrags-Hook, `kickerAt: 4`) | Stempel ab Frame 4. Bulle nennt sofort Problem **und** Zahl: „Halt! Diese kleine Rate kostet dich 78.000 € mehr Zinsen.“ |
| 3–5 s | (gleiche Szene, 2. Zeile) | Bagger stellt den **Widerspruch als Frage**: „Weniger Zins, kleinere Rate – wieso zahl ich trotzdem drauf?“ |
| 5–10 s | `compare` | Die zwei Angebote / Varianten nebeneinander (nur Kernzahlen) |
| 10–15 s | `number` | **Re-Hook** mit noch krasserer Zahl („Jetzt wird's richtig teuer: 44 Jahre statt 29.“ + klein die Annahme) |
| 15–23 s | `debt` (Bagger-Duell) | Auflösung mit Bewegung statt Textfolie: zwei Balken „schon abbezahlt“, Jahreszähler, kleiner vs. großer Bagger |
| 23–29 s | `number` oder `compare` | Greifbare Konsequenz + **Fairness-Satz** (was die andere Variante kostet, z. B. „Dafür zahlst du bei B 250 € mehr im Monat.“) |
| 29–33 s | `cta` | Kurzer Nutzen in 1 Satz + **Frage an die Zuschauer** („Vergleich nie nur die Rate. Mit wie viel Prozent tilgst du?“). **Kein App-Aufruf, kein „Link im Profil“ im Video** (Strategie). Text im Bild nur die Frage. |
| danach | `jingle` `full` (dur 6.1) | Sonic Logo am **Ende** (Lautstärke ist an die Stimmen angepasst) |
Regeln dazu:
- Kein Logo-/Jingle-Intro, keine stille Pause: das erste Bild ist schon die Situation.
- Alle 2–3 s muss sich das Bild ändern (neue Karte, Zahl, Balken, Stempel). Keine Textfolie länger als ~4 s.
- Wenig Text im Bild: nur die wichtigste Zahl/Aussage; keine Liste, die dasselbe sagt wie der Sprecher. Die `tip`-Szene nur noch, wenn sie wirklich etwas Neues zeigt (max. 3 Punkte à 3–4 Wörter).
- Untertitel werden automatisch groß in 3–4-Wort-Häppchen gezeigt (Zahlen gelb); deshalb kurze Sätze schreiben.
- `debt`-Szene: `values` = Restschuld je Jahr (Jahr 0…N, in Python berechnen), `from`/`to` = Frames der Animation, `dig` 0…1 (Baggergröße/Tempo).
- Beispiel-Spec für die neue Struktur folgt mit dem nächsten Video; Bausteine siehe `src/Short.tsx`.
Regeln:
- Nur das **Thema** aus dem Podcast übernehmen. Keine Zitate, keine Nacherzählung von Fällen, **eigene Beispielzahlen**.
- Rechnungen nachrechnen (Python), Steuer-/Rechtsregeln per WebSearch auf den aktuellen Stand prüfen. Im Zweifel Idee überspringen (`status: "skipped"`, Grund notieren).
- **Hook (die ersten 2 Sekunden entscheiden) – Ibis' Vorgabe 30.11.:**
  - Die Hook nennt das Problem und die Zahl, aber **nicht den Grund**. Sie muss eine offene Frage im Kopf erzeugen („Wie kann das sein?“).
  - Stil „mitten in der Szene“: Bulle unterbricht Bagger kurz vor einer Entscheidung und nennt dabei gleich die Folge mit Zahl („Halt! Diese kleine Rate kostet dich 78.000 € mehr Zinsen.“); Bagger antwortet mit der Widerspruchs-Frage. Das *Warum* (die Auflösung) kommt erst danach.
  - Bild: ein konkretes Objekt der Situation ist ab Frame 0 zu sehen (z. B. Vertrag mit Unterschrift, die gerade gezogen wird), roter Stempel/Störer knallt nach ~0,4 s rein (Shake + Flash + SFX).
  - Spec (Vertrags-Hook): `contract` = {bank, title, rows: [[Label, Wert], …], highlightRow, highlightAt (Frame, wenn Bagger das Detail nennt)}, `kicker` = Stempeltext (z. B. „STOPP“), `kickerAt` = 4, `sfx` = `sfx/bagger_slam.mp3`, `text` leer. Andere Situationen (Exposé, Mietvertrag, Bankangebot) über dieselben Felder abbilden – nur Titel/Zeilen ändern. Beispiel: `content/shorts/e079-6.json`.
  - Hook-Clip (unscharfer Hintergrund) ist nur 5 s lang: clipStart + Hook-Dauer ≤ 5 s.
- Bulle = Finanzen, Bagger = Immobilie. Zahlen im Sprechtext ausschreiben („drei Komma vier Prozent“), im Untertitel als Ziffern.
- Hook-Clip: `hf/bulle.mp4` wenn Bulle führt, `hf/bagger.mp4` wenn Bagger führt (clipStart nach obiger Regel; bei kurzen Hooks wie bisher 1.2 bzw. 3.2).
- CTA: siehe Strategie – im Video **kein** App-Aufruf; die App steht nur in Caption und Profil. Die Auflösung (Warum) kommt frühestens bei 55 % der Sprechzeit, Re-Hook bei 8–14 s.

## 3. Stimmen (ElevenLabs-Connector)
- Stimmen/Modell aus `content/voices.json`. `creative_generate_speech`, `generations_count: 1`, **eine Zeile nach der anderen** (~8 s Pause), nie parallel.
- URLs via `creative_get_generations`, nach `public/vo/orig/<id>-<n>.mp3` laden, mit `pipeline/prep_audio.sh` nach `public/vo/<id>-<n>.mp3`; ausgegebene Dauer + 0,1 s als `dur` eintragen.
- Bei „busy“: keine weitere Generierung in diesem Turn, per `send_later` (1–2 Min.) fortsetzen.

## 4. Rendern & prüfen
- Spec speichern unter `content/shorts/<id>.json`, rendern (s. o.).
- 6–8 Kontrollbilder mit `ffmpeg -i … -ss <t> -frames:v 1` ziehen und ansehen: Text überlappt nicht, Zahlen erscheinen zur richtigen Zeit, keine leeren Szenen.

## 5. Veröffentlichen
- Video nach `videos/<id>.mp4` kopieren, committen und pushen (`git -c push.negotiate=true push`). Öffentliche URL: `https://raw.githubusercontent.com/Iboprofx/bulle-und-bagger/main/videos/<id>.mp4` – vor dem Einplanen mit `curl -sI` prüfen (200). (GitHub-Releases sind in Scheduled-Sessions gesperrt.)
- Metricool (Brand `bulleundbagger`, blogId 8265727): **`createScheduledPost` mit `draft: false`, `autoPublish: true`** – seit 02.12. auf Ibis' Wunsch direkt zum Slot-Termin einplanen (Ibis kann im Metricool-Kalender bis zur Uhrzeit löschen/ändern). (`createScheduledPostForReview` geht im Free-Plan nicht: 403.)
  - **Slots (Strategie):** morgens IG/TT/YT 07:00 + Facebook 09:30 (zwei Entwürfe), mittags 12:00 (alle vier), abends 18:00 (alle vier), Europe/Berlin. Termin = frühester Slot ab jetzt (mind. 45 Min. in der Zukunft), der in `content/videolog.csv` noch nicht belegt ist. Pro Slot genau ein Video.
  - In den Backlog `posted_for` und `slot` schreiben **und** eine Zeile in `content/videolog.csv` (Format siehe Strategie) mit neuer ID `BB-NNN`.
  - providers: instagram (REEL, isAiGenerated true), tiktok (isAigc true), youtube (type short, title = Hook, madeForKids false, isAiGeneratedContent true, category EDUCATION), facebook (REEL) – Facebook nur, wenn in `getBrandSettings` verbunden.
  - Text: **Caption-Vorlage aus `docs/STRATEGIE.md`** (Zeile 1 = Hook-Frage ohne Antwort, App-Satz, 3–5 Hashtags ohne Spoiler, Hinweis). YouTube-/TikTok-Titel = Hook-Frage ohne Antwort. Vorher Antwort-Check auf Titel, Caption-Zeile 1 und Hashtags.
- Backlog: `status: "scheduled"`, `video`, `posted_for` (Datum), Metricool-`plannerUrl`.

## 6. Abschluss
- `git add content videos && git commit -m "Short <id>" && git -c push.negotiate=true push` (Specs, Backlog, fertiges Video; keine Einzel-Audios).
- Kurze Meldung an Ibis: BB-ID, Hook + Hook-Typ, Slot, Link zum Video, Metricool-Link(s) zum Entwurf, Ergebnis Antwort-Check.
