# Plan 2 – Pip-Feinschliff, Interaktion, Rätsel, Helfer, Schiff – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aus der begehbaren Station wird ein durchspielbares Rätsel-Level: Pip nach allen vier Nutzer-Ansichten,
Benutzen mit E, Inventar und Papier-UI, die fünf Schiffsteil-Rätsel, die drei Helfer und das Schiff im Hangar, das
sich Teil für Teil zusammenbaut. Endet mit Meilenstein 2 (alle 5 Teile einsetzbar; Finale/Countdown folgt in Plan 3).

**Architecture:** Spiellogik als reine Module ohne three.js (`src/game/state.js`, `src/game/puzzles/*.js`), unit-getestet.
Darstellung hängt sich an Zustandsereignisse (`S.on(event, fn)`). Interaktion über ein Register von Objekten mit
Position, Reichweite und Aktion (`src/game/interact.js`). UI als DOM/CSS-Papierbögen (`src/ui/*`), gestaltet nach Skill
`paper-ui.md`. Rätsel mit Wandtafel (Ventile, Schalter, Code) öffnen einen Papierbogen; Kisten und Rhythmus-Passage
spielen in der Welt.

**Tech Stack:** wie Plan 1 (Vite, three 0.187.0, Papercraft-Harness, Vitest, Playwright 1.63.0).

**Spec:** `docs/superpowers/specs/2026-12-02-level-1-station-design.md` (§5 Pip, §6.2–6.4, §6.6)
**Vorgänger:** `docs/superpowers/plans/2026-12-02-plan-1-fundament.md` (Rulings dort gelten weiter).

## Global Constraints

- Alle Texte Deutsch, zentral in `src/content/texte.de.js` (keine Strings im Code).
- Keine Karte schneidet eine andere: `__papercraft.clips()` für Pip leer; neue Mechanismen mit `cardClips` prüfen.
- Kisten/Requisiten nie mit Lücke < 1.4 Einheiten zur Wand nahe Wegen (Plan-1-Ruling „Taschenfalle“).
- Q/R schwenken ±12° (Plan-1-Ruling), Laufrichtung weltfest.
- Reihenfolge halb-offen: Teil 1 (Antrieb) und Teil 5 (Kuppel) sofort lösbar; 2/3/4 brauchen Helfer.
- Hangar-Schott von Anfang an offen; Code auf der Brücke öffnet den Tresor mit dem Navigationskern.
- Kein Scheitern in dieser Phase; jedes Rätsel jederzeit zurücksetzbar.
- Helfer geben gestufte Hinweise (3 Stufen: vage → konkret → Lösung).
- Tests vor Push (`npm run verify`), Änderungen nur per PR nach `main`.

## Review Focus

1. **E gedrückt, während zwei Objekte in Reichweite sind:** das nächste, auf das Pip schaut, wird benutzt – nie beide. → Unit in Task 3.
2. **Rätsel-Bogen offen und Spieler drückt WASD/Esc:** Pip läuft nicht los, Esc schließt den Bogen ohne Fortschrittsverlust. → E2E in Task 4.
3. **Teil doppelt aufheben / Helfer zweimal ansprechen / Tresor nach Lösung erneut benutzen:** keine Duplikate, kein Rücksetzen gelöster Zustände. → Unit in Task 2.
4. **Kiste in Ecke geschoben, Rätsel unlösbar:** „Zurücksetzen“ am Kistenrätsel stellt den Startzustand her. → Unit in Task 7.
5. **Spieler verliert die Orientierung:** jeder Helfer gibt auf drittes Ansprechen die Lösung; Ziel-Hinweis im HUD. → E2E Durchspielen in Task 11.

---

### Task 1: Pip-Feinschliff nach den neuen Ansichten

**Files:** Modify `src/actors/pip.js`; Test `tests/e2e/pip.spec.js`
**Referenzen:** `refs/pip-referenz.webp`, `-vorne.webp`, `-seite.webp`, `-oben.webp`

**Interfaces:** unverändert (`createPip(paper)`, `userData.stride`, `userData.update`, `userData.karten`); neu:
`userData.greifen(t)` (0..1: rechter Arm streckt sich nach vorn – für Benutzen, Task 3).

- [ ] **Step 1:** Test erweitern: `karten >= 45`; `clips` leer; Screenshot `frames/pip-vorne.png` über `close.mjs`-Weg.
- [ ] **Step 2:** → FAIL (karten < 45).
- [ ] **Step 3:** Umsetzen laut Ansichten: Kopfseiten türkis mit runder Ohrscheibe (Senfgelb, Creme-Mitte);
  **Antenne auf der rechten Ohrscheibe** (Knick nach oben, rote Kugel); Kopfoberseite Senfgelb mit Creme-Streifen,
  Nieten; Augen mit Creme-Ring und zwei Lichtpunkten; **Rucksack** groß und flach: Creme-Deckel mit 4 Nieten,
  türkise Seitentaschen mit Knopf, Riemen; **Platten-Rock** (3–4 Creme-Karten) unter der Brust;
  türkise **Knöchelmanschetten**; Stiefel: senfgelbe **Kappe vorn**, türkiser Schaft, **runde Scheibe** an der Seite,
  Creme-Profilsohle; **Hände** mit gegliederten Fingern (zwei Glieder je Finger, leicht gekrümmt); Schulterbälge
  unter den Polstern sichtbar.
- [ ] **Step 4:** → PASS; Nahaufnahmen vorn/seitlich/oben gegen die Ansichten vergleichen; ins Log.
- [ ] **Step 5:** Commit.

### Task 2: Spielzustand (reine Logik)

**Files:** Create `src/game/state.js`; Test `tests/unit/state.test.js`

**Interfaces – Produces:**
- `PARTS = ['antrieb','treibstoff','huelle','navkern','kuppel']`, `ITEMS = ['oelkanne','batterie','brenner','chip1','chip2']`
- `createState() -> S` mit: `has(id)`, `give(id)` (Item/Teil ins Inventar; idempotent, Event `'erhalten'`),
  `take(id)`, `found()` (Set gefundener Teile), `installed()` (Set eingesetzter Teile), `install(partId)` (nur wenn im
  Inventar; Event `'eingesetzt'`), `flag(name)`, `setFlag(name)` (Event `'flag'`), `solve(puzzleId)` / `solved(id)`
  (Event `'geloest'`, idempotent), `unrest()` (= Anzahl gefundener Teile 0..5), `ready()` (alle 5 eingesetzt),
  `on(event, fn)`, `goal()` (nächstes Ziel als Text-Schlüssel für das HUD).
- [ ] Tests: idempotentes `give`/`solve` (Review Focus 3); `install` ohne Teil → false; `unrest` zählt Aufheben,
  nicht Einsetzen; `ready` erst bei 5; `goal()` wechselt sinnvoll (z. B. `'ziel.start'` → `'ziel.teile'` → `'ziel.hangar'`).
- [ ] RED → Implementieren → GREEN → Commit.

### Task 3: Interaktion (E) und Greifen

**Files:** Create `src/game/interact.js`; Modify `src/main.js`, `src/game/input.js`, `src/actors/pip.js`;
Test `tests/unit/interact.test.js`, `tests/e2e/interact.spec.js`

**Interfaces – Produces:**
- `createInteractions() -> I` mit `add({ id, x, z, reach = 2.2, label: (S) => textKey | null, use: (S, ctx) => void })`,
  `remove(id)`, `nearest(px, pz, heading) -> entry | null` (in Reichweite, bevorzugt vor Pip: Winkel zur Blickrichtung
  < 70°, bei Gleichstand der nähere), `useNearest(S, ctx)`.
- `E` (und Linksklick auf Canvas) ruft `useNearest`; Pip spielt `greifen` (0.35 s).
- Debug: `__game.use()` und `__game.near()` (id).
- [ ] Unit: zwei Objekte in Reichweite → das vor Pip (Review Focus 1); keins in Reichweite → null; `label` null →
  nicht benutzbar.
- [ ] E2E: Teleport vor die Ölkanne (Task 8 setzt sie; hier ein Test-Objekt `test-kiste` nur mit `?debug`) →
  `__game.near()` = id; `E` → Inventar enthält es.
- [ ] RED → GREEN → Commit.

### Task 4: Papier-UI (Hinweis, Inventar, Dialog, Ziel, Bogen, Pause)

**Files:** Create `src/ui/ui.css`, `src/ui/hud.js`, `src/ui/bogen.js`, `src/ui/dialog.js`, `src/ui/pause.js`;
Modify `index.html`, `src/content/texte.de.js`; Test `tests/e2e/ui.spec.js`

**Interfaces – Produces:**
- `hud.update(S, nearEntry)`: unten Mitte „E – <Aktion>“ (nur in Reichweite), oben links Ziel (`T[S.goal()]`), unten
  rechts Inventarleiste (5 Teile-Slots als Scherenschnitt-Icons, gefundene farbig, eingesetzte mit Häkchen; Items daneben).
- `bogen.open({ titel, render(el), onClose })` / `bogen.close()` / `bogen.isOpen()`: Papierbogen gleitet ein (Skill
  paper-ui §3: Karton, Neatline, Schatten voraus); solange offen, sind Lauftasten gesperrt (Harness: `__papercraft.steer(null)`
  + Keys ignorieren über `input.js`).
- `dialog.say(sprecherKey, textKey)`: Sprechblase über dem Helfer (DOM, projiziert), verschwindet nach 4 s oder bei E.
- `pause` mit Esc (wenn kein Bogen offen): Weiter, Steuerung, Neustart.
- Stil: Creme `#efe2cc`, Tinte `#2b2633`, Serifen-Kapitälchen, handgezeichnete Linien (SVG), keine Glows, kein Schwarz.
- [ ] E2E: Bogen offen + `W` 1 s → Pip bewegt sich nicht; `Escape` → Bogen zu (Review Focus 2); Pause öffnet/schließt;
  Hinweis erscheint nur in Reichweite.
- [ ] RED → GREEN → Commit.

### Task 5: Bewegliche Objekte (Türen, Klappen, Tresor, Konsolenbildschirme)

**Files:** Create `src/world/mechanics.js`; Modify `src/world/station.js`, `src/world/props.js`; Test `tests/e2e/mechanik.spec.js`

**Interfaces – Produces:** `door(H, doorEntry, { closedBlocks: true })` → `{ open(), close(), isOpen }` (Papierflügel klappen
an Scharnieren, `H.fold`-Feder); geschlossen blockiert per `H.walk.solid`-Segment; `hatch(H, x, z, yaw)` (Wartungsklappe),
`safe(H, x, z)` (Tresor mit Klappdeckel), `flip(group)` (Bildschirm klappt um). Schott Nord–Hangar öffnet beim ersten
Annähern (Spec). Alle Türen zwischen Räumen sind Schiebeflügel, die beim Annähern auf- und hinter Pip zuklappen
(nur Optik, blockieren offen nie).
- [ ] E2E: Schott ist beim Start zu, öffnet sich bei Annäherung < 6; Klappe `rohr_west` blockiert geschlossen, offen nicht;
  keine `cardClips` in Tür/Klappe/Tresor (offen, halb, zu).
- [ ] RED → GREEN → Commit.

### Task 5b: Feinausstattung und lebendige Welt (Skill-Gesetze 8 und 12)

**Files:** Modify `src/world/props.js`, `src/world/prints.js`; Create `src/world/life.js`; Test `tests/e2e/station.spec.js`

- Requisiten auf **15–25 Arten** erweitern, je Raum `dressRoom(H, roomId)`, in Gruppen aus 4–8 **verschiedenen** Teilen,
  4–6 gesäte Varianten je Art, höchstens 3 gleiche im Bild: Rohrläufe, Kabelrollen, Werkzeugwand, Fässer, Werkbank,
  Ersatzteilregal, Leiter, Lüftungsgitter, Warnschilder, Feuerlöscher, Sitz, Monitorsäule, Trümmerplatten am Bruch,
  Kabelbündel, Notlampe, Laderoboter-Dock … (alle als Papier-Strukturtypen laut `structures.md`).
- Leben (`lib/paper-life.js`, 3–5 Arten): Dampfwölkchen aus Rohren, Funkenschnipsel am Bruch, langsam treibende
  Papiertrümmer im All, kleine Wartungsdrohne(n), flackernde Lampen.
- Pulsierendes Alarmrot auf der Brücke (Spec §5).
- [ ] Test: `cards()` im Startbild ≥ 150; `measure.py` barePct ≤ 55 im Kreuzungsbild; keine Taschenfallen
  (Laufen-Tests bleiben grün). Commit.

### Task 6: Rätsel 1 Kühlkreislauf (Antriebsdüse) und Rätsel 5 Sicherungen (Cockpitkuppel)

**Files:** Create `src/game/puzzles/kuehlung.js`, `src/game/puzzles/sicherung.js`, `src/ui/raetsel-kuehlung.js`,
`src/ui/raetsel-sicherung.js`; Modify `src/world/props.js`; Tests `tests/unit/kuehlung.test.js`, `tests/unit/sicherung.test.js`, `tests/e2e/raetsel15.spec.js`

**Interfaces – Produces:**
- `kuehlung`: 3×3-Raster aus Rohrstücken (`'gerade'|'kurve'|'kreuz'`), Start links oben (Tank) → Ziel rechts unten
  (Reaktor); `createKuehlung() -> { tiles, rotate(i), flows(): boolean[], solved(): boolean, reset() }`. Festes
  Startlayout mit genau einer Lösung in ≤ 6 Drehungen; Fluss wird live gezeigt.
- `sicherung`: Geheimkombination `[true,false,true]`; `createSicherung() -> { set(i, on), lights(): number /*richtige Positionen*/, solved() }`.
- Welt: Wandtafel im Reaktorraum (E → Bogen Kühlung); gelöst → Reaktor fährt herunter (Lampen dimmen), Halteklammern
  klappen, **Antriebsdüse** + **chip1** liegen bereit (E nimmt). Klappe im Rohrgang Ost mit 3 Schaltern + 3 Lampen
  darüber (Lampen zeigen Anzahl richtiger Schalter); gelöst → Klappe öffnet, **Kuppel** aufheben.
- [ ] Unit: Startlayout ungelöst; bekannte Lösungsfolge löst; `reset`; Sicherung: `lights` korrekt für alle 8 Kombinationen.
- [ ] E2E: per Debug lösen und Teile aufheben → `S.has('antrieb')`, `S.has('kuppel')`, `S.has('chip1')`.
- [ ] RED → GREEN → Commit.

### Task 7: Helfer Brumm + Rätsel 2 Kisten schieben (Treibstoffzelle)

**Files:** Create `src/actors/helfer.js` (gemeinsamer Bau: Papierfiguren aus Kästen, eigene Silhouette je Helfer,
Idle-Animation), `src/game/puzzles/kisten.js`; Modify `src/world/props.js`; Tests `tests/unit/kisten.test.js`, `tests/e2e/brumm.spec.js`

**Interfaces – Produces:**
- `createHelfer(paper, art: 'brumm'|'funke'|'echo') -> group` mit `userData.update(dt)`, `userData.zustand('kaputt'|'ok')`.
  Brumm: breiter Lastenroboter auf Rädern, Gabeln; Funke: schmaler Schweißroboter mit Arm und Maske; Echo: schwebende
  Kugel-Kamera mit Antennen. Farben aus Pips Palette, aber eigene Leitfarbe (Brumm Rost, Funke Türkis, Echo Creme).
- Dialoge: `T.helfer.brumm.{bitte,danke,hinweis1..3}` usw.
- `kisten`: 5×4-Raster der Lagernische, Pip-Position, leichte und schwere Kisten, Regal-Ziel;
  `createKisten() -> { push(dir), canPush(dir, brummHilft), solved(), reset(), state() }`; Lösung ≤ 6 Züge.
  In der Welt: Pip schiebt Kisten durch Laufen gegen sie (Raster-Schritt mit Papierrutschen-Animation); schwere
  Kisten nur, wenn Brumm repariert ist (er folgt dann und hilft).
- Ölkanne liegt in der Andockbucht (E nimmt); E an Brumm mit Ölkanne → `S.setFlag('brumm_ok')`.
- [ ] Unit: unlösbar gestellt → `reset` (Review Focus 4); schwere Kiste ohne Brumm → `canPush` false; Lösungsfolge löst.
- [ ] E2E: Ölkanne → Brumm → Kisten per Debug-Züge → **Treibstoffzelle** + **chip2** (in einer Kiste) aufheben.
- [ ] RED → GREEN → Commit.

### Task 8: Helfer Funke + Rhythmus-Passage (Hüllenplatte)

**Files:** Create `src/game/puzzles/rhythmus.js`; Modify `src/world/props.js`, `src/world/station.js`;
Tests `tests/unit/rhythmus.test.js`, `tests/e2e/funke.spec.js`

**Interfaces – Produces:**
- Rohrgang West: Dampfventil (E dreht, Dampf aus) → Klappe öffnet → **batterie**. E an Funke mit Batterie →
  `funke_ok`, Funke gibt **brenner**.
- `rhythmus`: Laufplanke am Hüllenbruch, 4 Abschnitte, Dampf-/Funkenstöße im Takt 2.4 s versetzt;
  `createRhythmus() -> { gefahr(abschnitt, t): boolean, abschnittBei(x, z) }`. Trifft ein Stoß Pip, wird er sanft an den
  Planken-Anfang zurückgeschoben (kein Scheitern). Am Ende: festgeschweißte **Hüllenplatte**; E mit Brenner → aufheben.
- Sichtbar: Dampfwolken aus Papier (`paper-life` puffs), Funken als Papierschnipsel, 0.6 s Vorwarnung (Ventil zischt,
  Lämpchen blinkt).
- [ ] Unit: jeder Abschnitt hat ein sicheres Fenster ≥ 1 s pro Takt; Vorwarnung vor jedem Stoß.
- [ ] E2E: Batterie → Funke → Brenner; Passage per Debug-Zeitsteuerung durchlaufen; Platte aufheben.
- [ ] RED → GREEN → Commit.

### Task 9: Helfer Echo + Rätsel 4 Code (Navigationskern)

**Files:** Create `src/game/puzzles/code.js`, `src/ui/raetsel-code.js`; Modify `src/world/props.js`; Tests `tests/unit/code.test.js`, `tests/e2e/echo.spec.js`

**Interfaces – Produces:**
- Symbole `['stern','welle','zahnrad','dreieck']`, gedruckt an 4 Orten (Reaktordisplay, Kistenaufdruck Lager,
  Wandtafel Nordkorridor, Rohrgang Ost). Echo (Funkraum) mit chip1+chip2 → `echo_ok`, nennt die **Reihenfolge**
  („Zuerst das, was leuchtet wie ein Stern …“ – Texte in `texte.de.js`).
- `code`: `createCode(loesung) -> { press(sym), eingabe(), solved(), reset() }`; falsche Eingabe nach 4 Symbolen →
  sanftes Zurücksetzen.
- Brückenkonsole: E → Bogen mit 4 Symbol-Tasten; gelöst → Tresor klappt auf → **navkern**.
- [ ] Unit: richtige Folge löst; falsche setzt zurück; Eingabe nach Lösung ändert nichts.
- [ ] E2E: Chips → Echo → Code per Debug → navkern.
- [ ] RED → GREEN → Commit.

### Task 10: Hangar und Schiff

**Files:** Create `src/world/schiff.js`; Modify `src/world/props.js`; Test `tests/e2e/schiff.spec.js`

**Interfaces – Produces:** `buildSchiff(H, S) -> { slots: Map<partId, {x,z}>, einsetzen(partId) }`: Schiffsgerüst
in Hangarmitte (Rumpf aus gefalteten Kästen, Spanten als Karten), 5 leere Halterungen mit Umriss-Druck. E an einer
Halterung mit passendem Teil → Teil klappt an (FlapSpring, Papiergeräusch-Ereignis), `S.install`. Alle 5 →
`S.ready()`; Cockpit-Lämpchen leuchtet, HUD-Ziel „Bereit zum Start“ (Finale Plan 3).
- [ ] E2E: alle Teile per Debug geben, nacheinander einsetzen → `ready()`; `cardClips` am Schiff leer.
- [ ] RED → GREEN → Commit.

### Task 11: Hinweise, Zielführung und kompletter Durchlauf

**Files:** Modify `src/game/state.js` (`goal()`), `src/content/texte.de.js`; Test `tests/e2e/durchspielen.spec.js`

- [ ] Helfer: 1./2./3. erneutes Ansprechen → `hinweis1..3` (3 = Lösung) je offenem Ziel.
- [ ] E2E „Durchspielen“: nur über `__game.teleport`, `__game.use` und Rätsel-Debugzüge (keine Zustands-Abkürzungen)
  alle 5 Teile holen und einsetzen → `ready()`. Laufzeit protokollieren.
- [ ] Commit.

### Task 12: Meilenstein 2 – Look, Review, Veröffentlichung

- [ ] Review-Set (Reaktor mit Tafel, Lager mit Kisten und Brumm, Bruch mit Dampf, Brücke mit Tresor, Hangar mit
  halbem Schiff, Pip nah von vorn/seitlich) aufnehmen, `measure.py --target refs/konzept/look-ziel.png`, Top-3-Fixes.
- [ ] Ganz-Branch-Review (frischer Reviewer), Fix-Pass, `npm run verify`, PR, CI grün, Merge, Render live,
  Artifact neu veröffentlichen, Bericht an den Nutzer mit Bildern.
