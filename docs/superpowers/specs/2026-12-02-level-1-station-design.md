# Robo-Heimkehr – Level 1 „Die sterbende Station“ – Design

Stand: 2026-12-02 · Status: Entwurf zur Freigabe (Builder-Prüfung eingearbeitet)

Legende: **[Nutzer]** = vom Auftraggeber entschieden · **[Vorschlag]** = Entscheidung der Entwicklerin, korrigierbar ·
**[Builder]** = bewusst dem Umsetzenden überlassen.

---

## 1. Absicht und das Warum

Ein kleines, stimmungsvolles 3D-Erkundungs- und Rätselspiel im Browser, komplett im **Pop-up-Papier-Stil**
(Skill `xikhar/papercraft`). Ein Roboter ist auf einer zerfallenden Raumstation gestrandet und will **zurück auf
seinen Heimatplaneten**. Dafür muss er **ein Schiff aus Teilen zusammenbauen**, die er durch Rätsel findet – und zwar
**bevor die Station zusammenbricht**. **[Nutzer]**

Level 1 ist ein **Prototyp**: Er soll zeigen, ob Look, Spielgefühl und Rätselstruktur tragen. Danach wird entschieden,
ob und wie es weitergeht. **[Nutzer]**

Vorlage für die Station (Datei: `refs/station-referenz-chatgpt.webp`) ist ein vom Nutzer mit ChatGPT erzeugtes Bild (Draufsicht, Kreuzkorridor, Reaktorraum links,
Hüllenbruch oben links, Brücke im roten Alarm rechts, Schott oben, Rohrgänge unten). Es ist eine **Konzept-Referenz**
(Skill-Begriff: „collage of concepts“): Wir übernehmen Grundriss, Räume, Stimmung und Motive und bauen alles in Papier
nach. Das Bild selbst wird **nicht** ausgeliefert (liegt in `refs/`, das nicht ins Build kommt). **[Nutzer]/[Skill]**

## 2. Ziele, Nicht-Ziele, Anti-Ziele

**Ziele**
- Ein vollständig durchspielbares Level von ca. **15–20 Minuten** **[Vorschlag]**.
- Fünf Schiffsteile, jeweils hinter einem eigenen Rätsel; drei Helfer-Roboter mit eigenen Mini-Rätseln. **[Nutzer: Teile
  per Rätsel, helfende Roboter]**, Anzahl **[Vorschlag]**.
- Alle wichtigen Objekte (Türen, Konsolen, Reaktor, Kisten, Ventile, Klappen) sind **beweglich und interagierbar**,
  bewegt wie Papier (Scharniere, Klappen, Aufrichten). **[Nutzer]**
- Zeitdruck nach **Variante C**: ruhiges Erkunden, wachsende Unruhe der Station, **echter Countdown nur im Finale**.
  **[Nutzer]**
- Deutsche Texte, Desktop-Browser, 3D. **[Nutzer]**
- Gut hörbare Geräusche, leise mystische Hintergrundmusik. **[Nutzer]**

**Nicht-Ziele (für Level 1)**
- Mobile/Touch, Gamepad, Mehrsprachigkeit, Online-Funktionen, Accounts, Highscores.
- Mehrere Level, Level-Editor, Speicherstände über Sitzungen hinweg (nur Checkpoint für das Finale, siehe 6.5).
- Kampf oder Gegner, die den Roboter angreifen.

**Anti-Ziele (wäre ein Fehlschlag, auch wenn es „funktioniert“)**
- Es sieht aus wie generisches CG/Low-Poly statt wie fotografiertes Papiermodell (Skill-Bannliste `look.md` §12).
- Dauerstress: Erkunden fühlt sich gehetzt an, Spieler verliert nach 10 Minuten Fortschritt.
- Rätsel nur durch Raten oder Pixelsuche lösbar; Spieler weiß nicht, was als Nächstes zu tun ist.
- Das ChatGPT-Bild oder Galerie-Inhalte des Skills tauchen 1:1 im Spiel auf.

## 3. Rahmenbedingungen

- **Plattform:** aktuelle Desktop-Browser (Chrome, Edge, Firefox; Safari best effort), Tastatur + Maus. Ziel 60 fps auf
  einem durchschnittlichen Laptop mit integrierter Grafik bei 1920×1080; Untergrenze 30 fps. **[Vorschlag]**
- **Technik:** three.js (Version wie im Skill, r187) + **Vite**; JavaScript-ES-Module. Die Skill-Bibliotheken aus
  `assets/lib/` (paperkit-3d, paper-motion, paper-life, paper-sound, paper-music) werden ins Projekt **kopiert**
  (`src/vendor/papercraft/`, MIT-Lizenz mitkopieren) und importiert; die Harness-Vorlage `popup-3d/harness.js` ist
  Ausgangspunkt. **[Nutzer: Weg 1]**
- **Hosting:** Render, **Static Site**, Auto-Deploy **nur vom Branch `main`**, keine PR-Previews. **[Nutzer]**
- **Arbeitsweise (verbindlich):** **[Nutzer]**
  1. Arbeit nur auf Feature-Branches, nie direkt auf `main`.
  2. Tests (Unit + Browser) laufen **vor jedem Push** (Git-Hook `pre-push`) und zusätzlich in GitHub Actions.
  3. Änderungen gelangen **nur per Pull Request** nach `main` (Branch-Schutz: PR + grüne Checks Pflicht).
  4. Render veröffentlicht ausschließlich `main`.
- **Repository:** neues **öffentliches** GitHub-Repo **[Nutzer]** (Branch-Schutz kostenlos erzwingbar), Name
  `robo-heimkehr` **[Vorschlag]**. Hinweis: Code und `refs/` (Referenzbild) sind damit öffentlich sichtbar. Der Skill wird zusätzlich unter
  `.claude/skills/papercraft/` ins Repo gelegt, damit jede künftige Sitzung ihn hat.
- **Bildgenerierung:** Vor dem Bau werden 3–4 **Konzeptbilder** im Papier-Stil erzeugt (ElevenLabs, Credits des
  Nutzers), der Nutzer wählt eines als Look-Ziel. Inputs: 2–3 Galerie-Bilder des Skills als *Stil*-Referenz plus das
  Nutzerbild als *Layout*-Referenz. **[Nutzer: ja zu Konzeptbildern]**, Ablauf nach Skill `image-gen.md`.
- **ElevenLabs-Budget [Nutzer]:** höchstens **die Hälfte des Restguthabens** zum Projektstart. Stand 2026-12-02:
  106.632 Credits übrig (Creator-Plan, Reset am 2026-12-15) → Obergrenze **≈ 53.000 Credits** für Konzeptbilder und
  Musik-Versuche. Versuche sind ausdrücklich erlaubt **[Nutzer]**; jeder Generierungsschritt wird mit Kosten im
  Projekt-Log festgehalten, vor Überschreiten wird gestoppt.
- **Zwischenstände [Nutzer: Variante A]:** Meilensteine gehen per Pull Request (mit grünen Tests) nach `main` und sind
  danach auf der Render-Seite spielbar. Die Live-Seite zeigt also den jeweils aktuellen Bauzustand des Prototyps.

## 4. Lösungswege (Approaches)

| Weg | Beschreibung | Abwägung |
|---|---|---|
| **1. three.js + Vite + Skill-Bibliotheken** | Spiel-Code modular auf der Papercraft-Harness, Build mit Vite, Tests mit Vitest + Playwright | Etwas mehr Setup; skaliert auf Rätsel, Inventar, Dialoge, weitere Level; Tests sauber integrierbar |
| 2. three.js ohne Build | Direkt aus der Skill-Vorlage, plain HTML/JS | Schnellster erster Frame; wird mit Spiellogik unübersichtlich, Tests schwerer |
| 3. Engine (Godot o. ä.) | Port des Looks in eine Engine | Skill hat dafür nur ungetestete Notizen; Look müsste neu erarbeitet werden – verworfen |

**Gewählt: Weg 1** **[Nutzer]** – weil der Skill genau dafür gebaut ist und das Projekt über Level 1 hinaus wachsen soll.

## 5. Look (Papier-Spezifikation, Startwerte)

Grundlage sind die 12 Material-Gesetze des Skills (`SKILL.md` §1). Die vollständige Paper-Spec mit Zahlen schreibt der
Builder in Schritt 1 des Skill-Workflows aus; diese Eckpunkte sind gesetzt:

- **Bewusste Abweichung vom Skill:** Die Station **schwebt im Weltall**, der Sternenraum ist rund um die Station
  sichtbar (Skill-Gesetz 6 verlangt sonst Boden bis über alle Bildränder). Umsetzung: tiefes Nachtblau-Papier
  als „Weltraum-Bogen“ unter/um die Station, Sterne als kleine gedruckte/ausgestanzte Papierpunkte, wenige Sternkarten
  mit leichtem Parallax. Keine glänzende Skybox, kein Foto. **[Nutzer]**
- **Kamera:** Draufsicht schräg von oben wie im Referenzbild, Makro-Linse (24–32° FOV, 40–55° Neigung), Tilt-Shift-
  Schärfeband über dem Roboter. Die Kamera folgt dem Roboter innerhalb der Station; der Spieler kann sie mit
  Maus-Ziehen bzw. `Q`/`R` in 90°-Schritten drehen, damit nichts dauerhaft verdeckt ist. **[Vorschlag]**
- **Palette (abgeleitet aus dem Referenzbild, Startpunkt):** **[Vorschlag]**
  - Boden: helle, gedämpfte Graublau-Deckplatten mit gedruckten Leitlinien (cremeweiß statt reinweiß)
  - Leitfamilie: Stahlgrau-Karton in 3–4 Wertstufen
  - Akzent 1: Amber/Orange (Warnstreifen, Lampen, Rohre)
  - Akzent 2: Alarmrot (Brücke, Gefahr), sparsam
  - Glut-Orange + Rauchgrau am Hüllenbruch
  - Weltraum: tiefes Nachtblau mit cremefarbenen Sternen; Schatten bläulich-violett statt grau/schwarz
  - Tinte: dunkles Graubraun statt Schwarz
- **Licht:** kühles Stationslicht von der Seite als Hauptlicht; warme Lichtpools unter Lampen; rotes Pulsieren der
  Brücke; Glutlicht am Bruch. Wird die Station unruhiger, flackern Lampen und das Alarmrot breitet sich aus.
- **Roboter (Spielfigur) [Nutzer, 2026-12-02]:** Vorlage ist `refs/pip-referenz.webp` (vom Nutzer, ersetzt den
  früheren Entwurf im gesamten Spiel). Als 3D-Papiermodell nachgebaut, Wiedererkennung hat Vorrang:
  - Kastenkopf in Senfgelb und Creme mit Türkis-Seiten, **zwei große runde Augen** (dunkle Linse, Glanzpunkt, Creme-Ring),
    Mund-Gitter aus drei Schlitzen, runde Ohr-Scheiben, **Antenne** mit Knick und **rotem Kugelkopf**.
  - Rumpf: **türkise Brustplatte** mit Creme-**Zahnrad**, Tasche mit **Schraubenschlüssel**, kleinem roten Anhänger,
    Hosenträger-Laschen; senfgelbe **Schulterpolster**; **Rucksack** hinten.
  - **Ziehharmonika-Gelenke** (gefaltete Creme-Papierbälge) an Hals, Armen und Beinen; türkise Armmanschetten,
    Creme-Hände mit Fingern; Stiefel Senfgelb/Türkis mit **Creme-Profilsohle**.
  - Farben: Senfgelb `#d6a63c`, Türkis `#4f8a88`, Creme `#e6dbc1`, Rot `#c9584a`, Augenlinse `#3a3638`.
  - Detailgrad: bewusst **über** der Skill-Empfehlung (10–20 Karten) – ca. 30–45 Karten, weil der Nutzer eine sehr
    detaillierte, flüssig animierte Figur wünscht. Keine Karte darf eine andere schneiden (`cardClips`).
  - **Animation [Nutzer: so gut und flüssig wie möglich]:** Laufzyklus mit Gegenschwung von Armen und Beinen, die
    Bälge stauchen und strecken sich im Schritt, leichtes Kopfnicken und Körperwiegen; **Antenne federt** nach
    (FlapSpring); im Stand Idle: Atmen (Balg), Blinzeln (Augenlider klappen), gelegentliches Umschauen (Kopf dreht);
    beim Benutzen greift ein Arm nach vorn. Alles mit Federn/Glättung, keine Sprünge, fester Zeitschritt.
  - Name Arbeitstitel „Pip“ **[Vorschlag]**.
- **Lebendige Welt (3–5 Arten):** Funkenregen am Bruch, Dampfwölkchen aus Rohren, schwebende Trümmer-Schnipsel im
  Weltraum, kleine Wartungsdrohnen, die umherschwirren, flackernde Lampen. **[Vorschlag]**
- **Dichte:** Räume voll mit Papier-Requisiten (Kisten, Rohrläufe, Konsolen, Tanks, Kabelrollen, Werkzeugwände), keine
  leeren Flächen; Gruppen aus 4–8 verschiedenen Teilen (Skill-Gesetz 8).

## 6. Spielablauf und Inhalt

### 6.1 Grundriss (aus dem Referenzbild)

```
                  [ HANGAR – Schiffsgerüst ]
                           ║  großes Schott (verschlossen)
  [HÜLLENBRUCH]════════[ NORDKORRIDOR ]═══════════════[ Funkraum/Lager rechts ]
  [REAKTORRAUM]   [Werkstatt-   ║   [Lager-        ]      [ BRÜCKE (Alarm) ]
                  [ nische    ] ║   [ nische rote  ]
                                ║   [ Kisten       ]
       [ROHRGANG WEST]      [ SÜDKORRIDOR ]      [ROHRGANG OST]
                                ║
                          [ START: Andock-/Wartungsbucht ]
```

Der Hangar ist ein **zusätzlicher Raum** hinter dem großen Schott (im Bild nicht sichtbar) **[Vorschlag]**.

### 6.2 Steuerung **[Vorschlag]**

| Taste | Aktion |
|---|---|
| `W A S D` / Pfeiltasten | Laufen |
| `E` oder Linksklick auf Objekt | Interagieren (öffnen, drehen, aufheben, sprechen, einsetzen) |
| `Q` / `R` oder Maus ziehen | Kamera um 90° drehen (links/rechts) |
| `Tab` / `I` | Inventar |
| `Esc` | Pause-Menü (Weiter, Lautstärke Musik/Effekte, Steuerung, Neustart) |

Interagierbare Objekte zeigen in Reichweite einen kleinen Papier-Hinweis („E – Ventil drehen“).

### 6.3 Die fünf Schiffsteile und ihre Rätsel **[Vorschlag – Inhalt änderbar]**

| # | Schiffsteil | Ort | Rätsel | Benötigt vorher |
|---|---|---|---|---|
| 1 | **Antriebsdüse** | Reaktorraum | **Kühlkreislauf:** 4–6 Rohrventile so drehen, dass Kühlmittel vom Tank zum Reaktor fließt (Rohr-Verbindungs-Rätsel auf einer Wandtafel). Reaktor fährt herunter, Halteklammern klappen auf. | – |
| 2 | **Treibstoffzelle** | Lagernische (rote Kisten) | **Kisten schieben:** Kisten auf Bodenraster so verschieben, dass der Weg zum Regal frei wird (Sokoban-light, 1 Raum, ~6 Züge). Schwere Kisten nur mit Helfer **Brumm**. | Brumm repariert |
| 3 | **Hüllenplatte** | Hüllenbruch | **Gefahrenpassage:** Dampf- und Funkenstöße im festen Takt; Roboter muss im richtigen Rhythmus über eine schmale Laufplanke. Platte ist festgeschweißt → Schneidbrenner von Helfer **Funke**. | Schneidbrenner |
| 4 | **Navigationskern** | Brücke | **Konsolen-Code:** 4-Symbol-Code an der Hauptkonsole. Die Symbole stehen verteilt in der Station (Wandtafeln, Kistenaufdruck, Reaktordisplay); Helfer **Echo** verrät die Reihenfolge. Öffnet auch das **Hangar-Schott**. | Hinweis von Echo |
| 5 | **Cockpitkuppel** | Rohrgang Ost (hinter Wartungsklappe) | **Strom umleiten:** 3 Sicherungsschalter in der richtigen Kombination (Lichter über der Klappe zeigen Rückmeldung, Mastermind-artig mit max. 8 Möglichkeiten). | – |

Reihenfolge ist **halb-offen**: 1 und 5 sofort zugänglich, 2/3/4 hängen an Helfern. Jedes gefundene Teil trägt der
Roboter ins Inventar; im Hangar wird es **eingesetzt** und klappt sichtbar als Papierteil an das Schiffsgerüst.
Teile können in beliebiger Reihenfolge eingesetzt werden.

**Hangar-Zugang [Vorschlag, Entscheidung der Entwicklerin nach Builder-Prüfung]:** Das große Schott zum Hangar ist
**von Anfang an begehbar** (öffnet sich beim ersten Annähern mit einer kurzen Klapp-Sequenz und zeigt das leere
Schiffsgerüst – das ist die Motivation des Spielers). Der Konsolen-Code auf der Brücke (Teil 4) öffnet stattdessen den
**Tresor mit dem Navigationskern**. So kann jedes Teil sofort nach dem Fund eingesetzt werden und die Unruhe wächst
gleichmäßig über das ganze Level. Die **Unruhe-Stufe zählt gefundene Teile** (Aufheben), nicht eingesetzte – damit
auch Spieler, die Teile sammeln, den Anstieg spüren.

### 6.4 Helfer-Roboter **[Vorschlag]**

| Name | Wo | Problem / Mini-Rätsel | Belohnung |
|---|---|---|---|
| **Funke** (Schweißroboter) | Werkstattnische | Akku leer. Roboter muss eine **Ersatzbatterie** aus dem Rohrgang West holen (liegt hinter einer Klappe, die sich nur bei abgeschaltetem Dampf öffnet → Ventil in der Nähe). | **Schneidbrenner** (für Teil 3) |
| **Brumm** (Lastenroboter) | Lagernische | Rad blockiert. Roboter findet **Ölkanne** in der Andockbucht und ölt ihn. | Brumm schiebt schwere Kisten (Teil 2) |
| **Echo** (Archivdroide) | Funkraum rechts | Gedächtnis beschädigt; spricht in Bruchstücken. Roboter bringt **2 Speicherchips** (einer im Reaktorraum nach Rätsel 1, einer in einer Kiste im Lager). | **Code-Reihenfolge** (Teil 4) |

Helfer sprechen in kurzen deutschen Dialog-Bubbles im Papier-Stil (keine Sprachausgabe in Level 1). Sie geben auch
**Hinweise**, wenn man sie erneut anspricht (gestuft: vager → konkreter), damit niemand festhängt.

### 6.5 Zeitdruck (Variante C) **[Nutzer]**, Ausgestaltung **[Vorschlag]**

- **Erkunden (kein Timer):** Die Station wird mit jedem eingesetzten Schiffsteil unruhiger: Stufe 0–5. Pro Stufe mehr
  Alarmrot, häufigeres Lampenflackern, Erschütterungen (Kamera ruckt leicht), lose Papierpaneele klappen ab, die
  Musik wird dichter. Es gibt **kein Scheitern** in dieser Phase.
- **Finale (echter Countdown):** Sobald alle 5 Teile eingesetzt sind, startet die Station den Kollaps:
  sichtbarer **90-Sekunden-Countdown** **[Vorschlag]**. Aufgabe: zur Hangar-Konsole laufen, Andockklammern lösen
  (kurzes Rätsel: 3 Hebel in der angezeigten Reihenfolge), zum Schiff laufen, einsteigen. Währenddessen falten sich
  Stationsteile hinter dem Roboter **als Papier flach zusammen**.
- **Scheitern:** Countdown abgelaufen → kurze Kollaps-Sequenz → Neustart **am Beginn des Finales** (Checkpoint), nicht
  am Levelanfang.
- **Ende:** Schiff hebt ab, kurze Kamerafahrt, Planet erscheint als Papierscheibe → „Level 1 geschafft“ + Spielzeit.

### 6.6 Bedienoberfläche (Papier-UI, deutsch)

Titelbild mit „Spiel starten“, Pause-Menü, Inventarleiste (5 Teile-Slots + Werkzeuge), Dialog-Bubbles, Interaktions-
hinweis, Countdown im Finale, Abschlussbildschirm. Gestaltung nach Skill `paper-ui.md`. Kurze Steuerungshilfe beim
ersten Start.

## 7. Ton und Musik

- **Geräusche gut hörbar** **[Nutzer]** – bewusst lauter/präsenter als die Skill-Empfehlung („leise, sparsam“).
  Pro Aktion ein Geräusch: Papierklappen beim Öffnen/Aufrichten, Schritte/Servo-Surren des Roboters, Ventil-Quietschen,
  Kisten-Schaben, Teil-Einsetzen (befriedigender „Klick“ + Musiknote), Alarm (weich, nicht nervig), Funken, Dampf.
- **Musik:** leise, **mystisch**, im Hintergrund **[Nutzer]** – Flächen/Pads, sanfte Glocken, langsame Harmonien;
  wird mit der Unruhe-Stufe dichter, im Finale treibender. Quelle **[Builder]**: prozedural per WebAudio auf Basis von
  `paper-music.js` (angepasst auf mystische Klangfarbe) **oder** als generierte Audiodatei (ElevenLabs), sofern Qualität
  besser. Effekte und Musik getrennt regelbar.

## 8. Technik-Architektur (Rahmen) **[Vorschlag]**

```
robo-heimkehr/
  index.html
  src/
    main.js              Einstieg, Szenen-Setup, Game-Loop (fester Zeitschritt)
    vendor/papercraft/   kopierte Skill-Bibliotheken + harness (MIT)
    world/               Station: Räume, Requisiten, Prints, Weltraum-Hintergrund
    actors/              Spielfigur Pip, Helfer-Roboter
    game/                Zustand (state machine), Inventar, Rätsel-Logik, Unruhe-Stufen, Countdown
    ui/                  Papier-UI (DOM/CSS): Menüs, Inventar, Dialoge, Hinweise
    audio/               Geräusche, Musik
    content/texte.de.js  alle deutschen Texte an einer Stelle
  tests/
    unit/                Vitest: Rätsel, Inventar, Zustände, Countdown
    e2e/                 Playwright: Laden ohne Fehler, Steuerung, kompletter Durchlauf per Debug-API
  refs/                  Referenzbild + Konzeptbilder (nicht im Build)
  .claude/skills/papercraft/
```

- **Spiellogik getrennt von Darstellung**: Rätsel und Fortschritt sind reine Logik-Module, testbar ohne Browser.
- **Debug-API** `window.__game` (nur mit `?debug`): Zustand lesen, Teleport, Teile geben – für Tests und Aufnahmen.
- **Deterministische Aufnahmen** nach Skill: fester Zeitschritt, `restart(); step(T)`, `capture.py`/`measure.py`
  für Look-Prüfungen.
- **Tests vor Push** (`pre-push`-Hook): `npm test` (Unit) + `npm run e2e` (Browser, `--trace off`). In CI zusätzlich
  Build-Prüfung.

## 9. Umsetzungsreihenfolge **[Vorschlag]**

1. Repo + Arbeitsregeln einrichten (Branch-Schutz, Hook, CI, Render-Static-Site an `main`).
2. Konzeptbilder erzeugen → Nutzer wählt Look-Ziel.
3. Paper-Spec ausschreiben, **Testkarte** (Material, Licht, Linse, Weltraum-Hintergrund) beweisen.
4. Grundriss + begehbare Station (Wände, Korridore, `WalkField`) + Pip mit Steuerung und Kamera → **erster Meilenstein
   zum Ansehen**.
5. Räume ausstatten, Interaktions-System, Inventar, UI.
6. Rätsel 1–5 + Helfer, Hangar mit Schiffsaufbau.
7. Unruhe-Stufen, Finale mit Countdown, Ende.
8. Ton und Musik.
9. Look-Prüfrunden (measure, Vergleich mit Look-Ziel), Feinschliff, Spieltest auf 15–20 min.

Nach Schritt 4 und Schritt 6 wird jeweils ein Meilenstein per Pull Request nach `main` übernommen und ist dann auf
Render spielbar. Bei der Wahl des Konzeptbildes (Schritt 2) wird auf den Nutzer gewartet; nach den Meilensteinen wird
weitergearbeitet, sofern der Nutzer kein Veto einlegt.

## 10. Dem Builder überlassen

- Exakte Paper-Spec-Zahlen (Palette-Hexwerte, Lichtwinkel, Linse) innerhalb der Vorgaben in Abschnitt 5.
- Konkrete Rätsel-Layouts (welches Ventil wo, genaue Kistenpositionen), solange Schwierigkeit „leicht bis mittel“
  und Lösbarkeit ohne Raten gegeben sind.
- Musikquelle (prozedural vs. Datei), Interne Code-Struktur unterhalb von Abschnitt 8.
- Requisiten-Liste der Räume (15–25 Arten von Papierteilen), abgeleitet aus Referenz und Konzeptbild.

## 11. Offene Punkte

Keine offenen Punkte nach Builder-Prüfung. Ob das Repo aus dieser Sitzung heraus angelegt werden kann, wird beim
Einrichten geprüft; sonst legt der Nutzer ein leeres Repo `robo-heimkehr` an.
