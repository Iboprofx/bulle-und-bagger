# Content-Strategie Bulle & Bagger – verbindliche Regeln für jeden Lauf

Quelle: Content-Strategie-Prompt im Claude-Projekt „Immoevaluator“ (30.11.2026). Gilt ab 01.12.2026.
Bei Widerspruch zum RUNBOOK gilt diese Datei, außer bei Technik (Render, Upload, Metricool-Aufrufe).

## Phase
- **01.12. bis BB-026: Vorbereitungsphase.** 21 Videos nach Standard posten, nichts am Standard ändern
  (Länge, Untertitel, Figuren-Einstieg, CTA gleich). Nur Themen, Hook-Typen und Uhrzeiten gleichmäßig mischen.
- Tests (T1 erstes Bild, T2 Hook-Typ, …) startet nur Ibis bzw. eine Analyse-Session. Die Routine testet nichts eigenmächtig.

## Videoaufbau (Standard, ~32 s Sprechzeit; bei anderer Länge anteilig)
| Zeit | Inhalt |
|---|---|
| 0–2 s | Problem, Bewegung, Hook. Stimme beginnt sofort. Ohne Ton verständlich, max. 6 Wörter im Bild |
| 2–5 s | **genau eine** klare Frage |
| 5–8 s | erster Hinweis oder falsche Vermutung |
| 8–14 s | **Re-Hook** mit neuer Wendung (verrät nichts) |
| 14–18 s | weitere Vermutung ausschließen, noch keine Antwort |
| 18–27 s | **Auflösung** (frühestens bei 55 % der Laufzeit) mit einfacher Animation |
| 27 s–Ende | kurzer Nutzen + leichte Frage an den Zuschauer. Danach Jingle (Ibis' Wahl) |

- Länge 30–35 s Sprechzeit (≈ 70–80 Wörter, 2,5 Wörter/s; nach Vertonung messen). Nie über 36 s Sprechzeit.
- Alle 2–3 s ein sinnvoller Bildwechsel; das Bild zeigt immer, worüber gesprochen wird. Ein Gedanke pro Video.
- **Erstes Bild (Standard = Variante A):** Problem, Objekt oder Zahl füllt ≥ 60 % der Fläche; eine Figur handelt direkt damit (Bulle stoppt Vertrag, Bagger kippt Rechnungen aus). Niemand posiert, winkt oder stellt sich vor.
- Bulle prüft Geldfluss, Finanzierung, Rendite, Steuern. Bagger prüft Haus, Zustand, laufende Kosten, Unterlagen. Eine Figur stellt die Frage des Zuschauers, die andere findet Hinweise; wer mehr weiß, wechselt. Keine Figur ist dauerhaft dumm. Jede Zeile bringt Hinweis, Widerspruch, Irrtum oder Folge – kein Small Talk.
- In der Spec `"url": ""` setzen – dann zeigt die `cta`-Szene keine URL-Pille, nur die Frage an die Zuschauer.
- **Kein gesprochener App-Aufruf, kein Follow-Aufruf, kein „Link im Profil“ im Video.** Die App steht nur in Caption und Profil (bis zum CTA-Test T4).
- Untertitel Wort für Wort bzw. wie bisher in kurzen Häppchen (nicht ändern während der Vorbereitungsphase). Texte im Bild 2–4 Wörter.
- Lesezonen freihalten: oben 300 px, unten 500 px, links 50 px, rechts in den unteren 850 px 200 px.
- Bei Rechnungen „Rechenbeispiel, vor Steuern“ (bzw. „nach Steuern“) klein ins Bild.

## Hook-Regeln (Pflicht)
1. Mitten in der Situation starten. Konkretes Problem, überraschende Zahl oder echter Widerspruch; die wichtigste Information fehlt noch.
2. Verboten: Begrüßung, Logo-Intro, „Heute erklären wir“, „Wusstest du schon?“, „Der Trick ist“, Definitionen am Anfang, „Das verschweigen dir alle“, erfundene Dringlichkeit, Garantien.
3. Für jede Idee **drei Hooks** schreiben (Geldsymptom, Widerspruch, Folgenszenario „Was passiert, wenn …?“), je 1–5 bewerten (Verständlichkeit, Relevanz, Neugier, Bildwirkung, Ehrlichkeit), besten nehmen. Hook-Typ in `content/videolog.csv` notieren. Über die Tage Hook-Typen gleichmäßig mischen.
4. **Antwort-Check:** Lies nur, was der Zuschauer vor der Auflösung sieht oder hört – gesprochener Text, Text im Bild, Untertitel, **YouTube-Titel, TikTok-Titel, erste Caption-Zeile, Hashtags**. Lässt sich die Hook-Frage damit schon beantworten (Ursache, Lösung, Fachbegriff der Lösung, Ergebnis, Urteil)? → durchgefallen, überarbeiten.
5. Das Video beantwortet die Hook-Frage vollständig und ehrlich.

Beispiele: schlecht „Kaufnebenkosten drücken deine Rendite.“ → besser „5 % Rendite im Inserat. Warum bleibt in dieser Rechnung weniger übrig?“ · schlecht „Die Abschreibung senkt deine Steuer.“ → besser „Auf dem Papier ein Minus, auf dem Konto ein Plus. Wie geht das?“

## Themenwinkel (Hypothesen)
Geldsymptom statt Technikgeräusch: Minus auf dem Konto, unerwartete Abbuchung, Steuerbescheid, Hausgeldabrechnung, Bankabsage, scheinbar hohe Rendite. „Was passiert, wenn …?“ bei Zinsbindungsende, Leerstand, Reparatur, Verkauf – Annahmen immer zeigen. Keine Panik, keine Renditeversprechen. Reihen nur, wenn jedes Video allein verständlich ist.

## Fakten
- Allgemeine Information, keine Beratung, keine Kaufempfehlung, keine Garantie.
- Jede Steuer-/Rechts-/Marktaussage mit aktueller Primärquelle prüfen (gesetze-im-internet.de, BMF, Finanzverwaltung, Gerichte, Bundesbank, Destatis). Quelle + Stand in `content/videolog.csv` (Spalte `quellen`). Ohne Quelle: Idee überspringen.
- Jede Rechnung in Python nachrechnen. Erfundene Beispiele dürfen nicht wie echte Kundenfälle wirken.
- Nur Themen aus immocation, keine Zitate/Nacherzählungen.

## Caption (alle Plattformen gleich, außer Titel)
```
<Zeile 1: Hook-Frage ohne Antwort>

<optional 1 Satz Kontext ohne Antwort>

Schätze in etwa einer Minute, was von deiner vermieteten Immobilie monatlich bleibt – mit unserer kostenlosen App, ohne Anmeldung. Keine Steuerberatung. Link im Profil.

#<3–5 Hashtags, die nichts verraten>

Vereinfachte Beispielrechnung. Keine Steuer-, Anlage- oder Finanzierungsberatung.
```
- Keine URL in der Caption. YouTube-/TikTok-Titel = Hook-Frage ohne Antwort.
- App nur so beschreiben (Stand Website 30.11.): fünf Fragen, etwa eine Minute, schätzt, was von einer vermieteten Immobilie monatlich bleibt (Steuerwirkung, Abschreibung, Tilgung), kostenlos, ohne Anmeldung, keine Steuerberatung. Keine weiteren Funktionen behaupten.

## Sendeplätze (Europe/Berlin, Startwerte)
| Slot | Instagram, TikTok, YouTube | Facebook |
|---|---|---|
| morgens | 07:00 | 09:30 |
| mittags | 12:00 | 12:00 |
| abends | 18:00 | 18:00 |
Morgens deshalb **zwei** Metricool-Posts (IG/TT/YT um 07:00, FB um 09:30), mittags/abends ein Post mit allen vier Netzwerken. Seit 02.12. direkt eingeplant (draft: false, autoPublish: true), nicht mehr als Entwurf.

## Videolog
Jedes Video bekommt eine ID `BB-NNN` (nächste freie in `content/videolog.csv`) und eine Zeile dort:
`id,backlog_id,datum,slot,uhrzeit_ig_tt_yt,uhrzeit_fb,hook,hook_typ,themencluster,winkel,erstes_bild,figur_in_2s,frage,rehook_s,aufloesung_s,laenge_s,sprechzeit_s,cta,quellen,metricool_urls,notiz`
