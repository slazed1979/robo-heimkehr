# Plan 1 – Fundament & Meilenstein 1 (begehbare Station mit Pip) – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ein öffentliches Repo mit erzwungenen Arbeitsregeln und Render-Deployment, ein vom Nutzer gewähltes Look-Ziel,
und als Meilenstein 1 eine begehbare Papier-Raumstation (Grundriss aus dem Referenzbild) mit der Spielfigur Pip,
live auf Render.

**Architecture:** Vite-Projekt; die Papercraft-Skill-Bibliotheken und `harness.js` werden nach
`src/vendor/papercraft/` kopiert und über den Alias `papercraft/` importiert. Unsere Welt ist ein eigenes
`scene`-Modul (`src/main.js` + `src/world/*`, `src/actors/*`), das `createHarness()` nutzt. Grundriss ist reine Daten
(`src/world/layout.js`) und wird unit-getestet; alles Visuelle wird per Playwright geladen, gesteuert und aufgenommen.

**Tech Stack:** Node 22, Vite 6, three@0.187.0, Vitest, @playwright/test 1.63.0 (= vorinstallierte Version),
simple-git-hooks, GitHub Actions, Render Static Site, Python-Skripte des Skills (`capture.py`, `measure.py`),
ElevenLabs (Konzeptbilder).

**Spec:** `docs/superpowers/specs/2026-12-02-level-1-station-design.md`

**Planfolge:** Dies ist Plan 1 von 3. Plan 2 (Interaktion, Inventar, Papier-UI, Rätsel 1–5, Helfer, Hangar-Schiff) und
Plan 3 (Unruhe-Stufen, Finale mit Countdown, Ton & Musik, Look-Feinschliff, Spieltest) werden nach Meilenstein 1
geschrieben, weil das gewählte Look-Ziel und der begehbare Grundriss sie konkret bestimmen.

## Global Constraints

- Alle sichtbaren Texte auf **Deutsch**; zentral in `src/content/texte.de.js`.
- Desktop-Browser, Tastatur + Maus; Ziel 60 fps @1920×1080, Untergrenze 30 fps.
- three.js **0.187.0** exakt (Version der Skill-Bibliotheken).
- Nie direkt auf `main` committen (einzige Ausnahme: der Bootstrap-Commit in Task 1, bevor `main` existiert).
- Vor jedem Push: `npm run verify` (Unit + Build + E2E) per `pre-push`-Hook; in CI dasselbe.
- Nach `main` nur per Pull Request mit grünem Check `verify`.
- Render veröffentlicht **nur** `main`; keine PR-Previews.
- `refs/` (Referenzbild, Konzeptbilder) kommt **nie** ins Build (`dist/`).
- ElevenLabs: Obergrenze **≈ 53.000 Credits** gesamt; jede Generierung mit Kosten in `docs/projekt-log.md`.
- Papier-Look nach Skill `SKILL.md` §1 (12 Gesetze), mit der einen gewollten Abweichung: **Weltraum rund um die
  Station sichtbar** (nachtblauer Papierbogen mit gestanzten Sternen, keine Skybox/kein Foto).
- Skill-Code ist MIT: `src/vendor/papercraft/LICENSE` mitkopieren.
- Playwright-Läufe mit `--trace off`.

## Review Focus

1. **Fenstergröße ändern / kleines Fenster (z. B. 1280×720):** Spiel skaliert, Pip bleibt im Bild und im Schärfeband. → E2E in Task 8.
2. **Pip läuft gegen Wände, Türkanten, Ecken diagonal:** bleibt nie stecken, läuft nie durch. → Unit in Task 5 (Ecken/Diagonale) + E2E in Task 7.
3. **Mehrere Tasten gleichzeitig / Fokusverlust (Alt-Tab mit gedrückter Taste):** Pip läuft nicht endlos weiter. → E2E in Task 8 (`blur` setzt Eingaben zurück).
4. **Langsamer Rechner / Tab im Hintergrund:** nach Rückkehr kein Riesensprung (Zeitschritt auf [0, 0.05] s geklemmt, Skill-Gotcha). → E2E in Task 8.
5. **Erste Ladezeit:** Druck-Kosten der Papierteile; Ladebildschirm statt eingefrorenem Fenster, Build < 8 s auf CI-Chromium. → E2E-Messung in Task 5.

---

### Task 1: Repo-Grundgerüst, Arbeitsregeln, CI, Render

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `.gitignore`, `README.md`, `src/main.js`,
  `src/content/texte.de.js`, `src/vendor/papercraft/{lib/*.js,harness.js,LICENSE}`, `.claude/skills/papercraft/**`,
  `tests/unit/smoke.test.js`, `tests/e2e/smoke.spec.js`, `playwright.config.js`, `.github/workflows/verify.yml`,
  `docs/projekt-log.md`, `refs/station-referenz-chatgpt.webp` (liegt schon da)
- Test: `tests/unit/smoke.test.js`, `tests/e2e/smoke.spec.js`

**Interfaces:**
- Produces: npm-Skripte `dev`, `build`, `preview`, `test` (vitest run), `e2e` (playwright test --trace off),
  `verify` (= test && build && e2e). Vite-Alias `papercraft/` → `src/vendor/papercraft/`. `index.html` mit
  `<div id="hint">` und `<div id="laden">` (Ladeanzeige). `texte.de.js` exportiert `T` (Objekt mit Strings).

- [ ] **Step 1: Bootstrap auf `main`:** `git init -b main` in `/home/user/robo-heimkehr`; nur `README.md`
  (Projektbeschreibung + die 4 Arbeitsregeln), `.gitignore` (`node_modules`, `dist`, `frames`, `test-results`),
  `docs/` und `refs/` committen. Öffentliches Repo `robo-heimkehr` anlegen (`gh repo create --public`; wenn
  verweigert: Nutzer bitten, es leer anzulegen) und `main` pushen.
- [ ] **Step 2: Branch-Schutz** auf `main` per `gh api -X PUT repos/<owner>/robo-heimkehr/branches/main/protection`:
  PR Pflicht (0 Reviews nötig, Nutzer arbeitet allein), Status-Check `verify` Pflicht, kein Force-Push.
  Prüfen: `gh api .../protection --jq .required_status_checks.contexts` → `["verify"]`. Falls die Rechte fehlen:
  Nutzer bitten, es in den Repo-Einstellungen zu setzen, und im Log vermerken.
- [ ] **Step 3: Branch** `feature/fundament` anlegen.
- [ ] **Step 4: Failing Tests schreiben:**
  - `tests/unit/smoke.test.js`: `T.titel === 'Robo-Heimkehr'`.
  - `tests/e2e/smoke.spec.js` „Seite lädt ohne Fehler“: `page.goto('/')`; sammelt `pageerror` und Konsolen-`error`;
    wartet auf `window.__papercraft` (≤ 20 s); erwartet 0 Fehler und ein `<canvas>`.
- [ ] **Step 5:** `npm run test` und `npm run e2e` → FAIL (Modul fehlt / Seite leer).
- [ ] **Step 6: Implementieren:** Vite + `three@0.187.0`; Skill-Dateien kopieren
  (`~/.claude/skills/papercraft/assets/lib/*` → `src/vendor/papercraft/lib/`,
  `assets/templates/popup-3d/harness.js` → `src/vendor/papercraft/harness.js`, Import `./harness.js`-Pfade bleiben
  über den Alias gültig) und den ganzen Skill-Ordner nach `.claude/skills/papercraft/`. `src/main.js` ruft vorerst
  `createHarness({ ground: '#2a3550' })` und `H.start()` auf (leere Seite mit Boden). Playwright-Config: `webServer`
  = `npm run preview -- --port 4173`, nur Chromium. `@playwright/test@1.63.0`.
- [ ] **Step 7:** `npm run verify` → PASS.
- [ ] **Step 8: Hook & CI:** `simple-git-hooks` mit `"pre-push": "npm run verify"`; `.github/workflows/verify.yml`
  Job-Name **`verify`**: checkout, Node 22, `npm ci`, `npx playwright install --with-deps chromium`, `npm run verify`.
- [ ] **Step 9: Commit, push, PR** „Fundament: Vite, Skill, Tests, CI“. CI grün abwarten, mergen (squash).
- [ ] **Step 10: Render Static Site** im Workspace `My Workspace` (`tea-dbo8ps3m8hqs73fsgb10`): Repo
  `robo-heimkehr`, Branch `main`, Build `npm ci && npm run build`, Publish `dist`, Auto-Deploy an,
  PR-Previews aus, Name `robo-heimkehr`. Prüfen: Deploy-Status `live`, `curl -sI <url>` → `200`.
- [ ] **Step 11:** `docs/projekt-log.md` anlegen (Format laut Skill `process.md` §0: gebaut / Annahmen / gemessen /
  Schwächen / offene Punkte) mit Repo-URL, Render-URL, Branch-Schutz-Status. Commit auf neuem Branch, mit nächster PR.

### Task 2: Konzeptbilder (ElevenLabs) – **Haltepunkt: Nutzer wählt**

**Files:**
- Create: `refs/konzept/runde-1/*.png`, Einträge in `docs/projekt-log.md`

**Interfaces:**
- Produces: `refs/konzept/look-ziel.png` (das gewählte Bild) – Zielbild für `measure.py --target` in Task 4 und 9.

- [ ] **Step 1:** Credits vorher lesen (`account_get_usage`), im Log notieren.
- [ ] **Step 2:** Skill `references/image-gen.md` lesen; Modell-Guide des gewählten Bildmodells lesen
  (`creative_get_model_guide`). Flow anlegen (`creative_create_flow`).
- [ ] **Step 3: Inputs anhängen:** Stil = 2–3 Galerie-Bilder per direkter URL
  (`https://raw.githubusercontent.com/xikhar/papercraft/main/skills/papercraft/assets/gallery/range/space-station.jpg`,
  `.../range/material-close.jpg`, `.../range/night-country.jpg`) mit `creative_attach_reference_file`;
  Layout = `refs/station-referenz-chatgpt.webp` per Asset-Upload.
- [ ] **Step 4: 4 Bilder 16:9 generieren** (ein Aufruf, Standard-Anzahl). Prompt nach Skill §2: ein Stilsatz
  (matte card, crisp cut edges lit on one side, layered printed pieces, soft shadows tinted by the world, tilt-shift
  macro lens looking down at ~47°), Subjekt: die Station aus dem Layout-Bild als Pop-up-Papierdiorama, im Weltall
  schwebend auf nachtblauem Papier mit gestanzten Sternen, Brücke rot, Hüllenbruch glühend, kleiner senfgelber
  Papierroboter im Zentralkorridor; Verbote: glossy, CG render, felt, table, hands, text.
  Rollen der Inputs im Prompt benennen (Stil = nur Handwerk, Layout = Grundriss).
- [ ] **Step 5:** Status pollen bis fertig; Bilder nach `refs/konzept/runde-1/` speichern; jedes ansehen, Drifts laut
  Skill verwerfen; Credits nachher lesen, Kosten + Prompt + Urteil ins Log.
- [ ] **Step 6: Haltepunkt.** Bilder dem Nutzer schicken (`SendUserFile`), um Wahl bitten. Optional **eine**
  Nachbesserungsrunde (4 Bilder) auf Wunsch. Gewähltes Bild als `refs/konzept/look-ziel.png` speichern.
  Nicht weiter mit Task 4, bevor gewählt ist (Task 3 darf parallel laufen).

### Task 3: Grundriss als Daten + Begehbarkeit

**Files:**
- Create: `src/world/layout.js`
- Test: `tests/unit/layout.test.js`

**Interfaces:**
- Produces:
  - `ROOMS: Array<{ id: string, name: string, x0, x1, z0, z1 }>` in Welt-Einheiten.
  - `DOORS: Array<{ id, between: [roomId, roomId], x, z, w, axis: 'x'|'z' }>`.
  - `START: { x, z }` (Andockbucht).
  - `pxToWorld(px, py) -> { x, z }` mit `x = (px - 836) * 0.1`, `z = (py - 470) * 0.1` (Pixel des Referenzbilds
    1672×941; Pip = 3.6 Einheiten hoch).
  - `isWalkable(x, z, radius = 0.6) -> boolean` (innerhalb eines Raums oder einer Tür, mit Abstand `radius` zu Wänden).
  - `roomAt(x, z) -> roomId | null`.

Räume (Pixel-Rechtecke im Referenzbild → `pxToWorld`; Feinjustierung gegen das Bild ist Builder-Sache, IDs fest):

| id | name | px-Rechteck x0–x1 × y0–y1 |
|---|---|---|
| `start` | Andockbucht | 800–985 × 800–925 |
| `sued` | Südkorridor | 800–985 × 470–800 |
| `kreuz` | Kreuzung | 800–985 × 300–470 |
| `nord` | Nordkorridor | 430–1540 × 140–300 |
| `schott` | Schottvorraum | 800–985 × 60–140 |
| `hangar` | Hangar | 640–1140 × −300–60 |
| `bruch` | Hüllenbruch | 60–430 × 60–300 |
| `reaktor` | Reaktorraum | 160–800 × 470–660 und 160–490 × 300–470 (zwei Rechtecke, gleiche id) |
| `werkstatt` | Werkstattnische | 520–800 × 300–470 |
| `lager` | Lagernische | 985–1260 × 300–470 |
| `bruecke` | Brücke | 985–1640 × 470–660 und 1260–1640 × 300–470 |
| `funk` | Funkraum | 1540–1640 × 140–300 |
| `rohr_west` | Rohrgang West | 360–800 × 690–800 |
| `rohr_ost` | Rohrgang Ost | 985–1420 × 690–800 |

Türen: start–sued, sued–kreuz (offen), kreuz–nord (offen), nord–schott, schott–hangar, nord–bruch, kreuz–werkstatt,
kreuz–lager, werkstatt–reaktor, lager–bruecke, nord–funk, sued–rohr_west, sued–rohr_ost, sued–reaktor, sued–bruecke.

- [ ] **Step 1: Failing Tests** in `tests/unit/layout.test.js`:
  - `isWalkable(START.x, START.z) === true`
  - jede Raum-id aus der Tabelle existiert und jede Tür verbindet zwei existierende Räume
  - **Erreichbarkeit:** Flood-Fill auf 0.5-Einheiten-Raster ab `START` erreicht einen Punkt in **jedem** Raum
  - Punkt mitten in einer Wand zwischen `werkstatt` und `lager` (z. B. Kreuzungswand bei `pxToWorld(990, 380)` minus
    1 Einheit nach außen) → `false`
  - Diagonale Ecke: Punkt 0.3 Einheiten vor einer Raumecke mit `radius 0.6` → `false`
  - `roomAt(...START) === 'start'`
- [ ] **Step 2:** `npx vitest run tests/unit/layout.test.js` → FAIL.
- [ ] **Step 3:** `layout.js` implementieren.
- [ ] **Step 4:** Tests → PASS.
- [ ] **Step 5:** Commit `feat: Grundriss der Station als Daten`.

### Task 4: Paper-Spec + Testkarte (Material, Licht, Linse, Weltraum)

**Files:**
- Create: `docs/paper-spec.md`, `src/world/palette.js`, `src/world/space.js`, `src/world/testcard.js`
- Modify: `src/main.js`
- Test: `tests/e2e/testcard.spec.js`

**Interfaces:**
- Consumes: `createHarness`, `H.flags.TEST`, `makeCard`, `layeredCard` (Skill).
- Produces: `C` (Palette, Rollen: `ground`, `groundDark`, `steel1..steel4`, `amber`, `alarm`, `ember`, `smoke`,
  `space`, `star`, `ink`, `shadow`, `pip`, `pipAccent`); `buildSpace(H, C, { rect })` → Gruppe mit nachtblauem
  Bogen um die Station + 150–300 Sternstanzungen + 6–10 Trümmer-Schnipsel-Karten; `buildTestCard(H, C)`.

- [ ] **Step 1:** Paper-Spec nach Skill `SKILL.md` §3 vollständig mit Zahlen in `docs/paper-spec.md` schreiben,
  abgeleitet aus `look-ziel.png` und Referenzbild (Skill `palettes.md` §3; keine Hexwerte aus Beispielen/Galerie).
  `measure.py refs/konzept/look-ziel.png` laufen lassen, Werte in die Spec.
- [ ] **Step 2: Failing E2E** `testcard.spec.js`: `/?test&capture` lädt ohne Fehler; `window.__papercraft.cards()`
  ≥ 3; Screenshot `frames/testcard.png` wird geschrieben.
- [ ] **Step 3:** → FAIL.
- [ ] **Step 4:** Implementieren: unter `H.flags.TEST` eine gedruckte Stahl-Karte (Wandpaneel mit Nieten +
  Warnstreifen), eine Kiste (`boxFold`), ein Stück Deckboden und der Weltraum-Rand im Bild.
- [ ] **Step 5:** E2E → PASS. Dann `python .claude/skills/papercraft/scripts/measure.py frames/testcard.png
  --target refs/konzept/look-ziel.png --profile night` und Testkarte bei 100 % und 3× ansehen gegen
  Skill-Checkliste §8 (matt, farbiger Kontaktschatten, Schnittkante dunkel + Lichtkante, kein Halo). Bis zu 3
  Korrekturrunden; Ergebnis + Bild ins Log.
- [ ] **Step 6:** Commit `feat: Paper-Spec und Testkarte`.

### Task 5: Station bauen (Boden, Wände, Räume grob ausgestattet, Weltraum)

**Files:**
- Create: `src/world/station.js`, `src/world/props.js`
- Modify: `src/main.js`, `src/world/layout.js` (neu: `wallSegments()`)
- Test: `tests/e2e/station.spec.js`, `tests/unit/layout.test.js` (Ergänzung)

**Interfaces:**
- Consumes: `ROOMS`, `DOORS`, `isWalkable`, `C`, `buildSpace`, Harness (`H.popup`, `walk`/`WalkField`).
- Produces: `buildStation(H, C) -> { walls: Group, floor: Group, doors: Map<doorId, Object3D> }`; Türen als
  Scharnier-Klappteile (`hinge`), vorerst alle offen; WalkField-Blocker aus den Wänden, **dieselbe Geometrie wie
  `isWalkable`** (eine Quelle: `layout.js` liefert `wallSegments()` → `Array<{x0,z0,x1,z1}>`, beide nutzen sie).
  `props.js`: pro Raum eine Funktion `dressRoom(H, C, roomId)`, Grob-Ausstattung aus 15–25 Arten (Konsolen, Kisten,
  Rohrläufe, Tanks, Kabelrollen, Lampen, Reaktor-Zylinder als `prismFold`) – Feinausstattung folgt in Plan 2.

- [ ] **Step 1: Failing Tests:**
  - Unit: `wallSegments()` nicht leer; kein Segment schneidet eine Tür-Öffnung.
  - E2E `station.spec.js`: `/` lädt ohne Fehler; `__papercraft.cards()` zwischen 100 und 600;
    `__papercraft.printStats().buildMs < 8000`; Overview-Screenshot `frames/overview.png`.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3:** Implementieren: gedruckter Deckboden mit Plattenfugen und cremefarbenen Leitlinien wie im
  Referenzbild; Wände als gefaltete Volumen (`boxFold`) mit Nieten-/Panel-Prints und Lampen; Hüllenbruch als
  zerrissene Papierkante mit Glut-Print; Brücke mit rotem Licht (`H.lamp`); Weltraum außen herum; Ladeanzeige
  `#laden` bis `H.start()`.
- [ ] **Step 4:** Tests → PASS; `capture.py . overview` + `measure.py` (Profil `night`), Bild ins Log.
- [ ] **Step 5:** Commit `feat: begehbare Station aus Papier`.

### Task 6: Pip, die Spielfigur

**Files:**
- Create: `src/actors/pip.js`
- Modify: `src/main.js`
- Test: `tests/e2e/pip.spec.js`

**Interfaces:**
- Consumes: Harness `H.setHero(handle, { stride, turn: 'yaw', steps: true, surface: () => 'wood' })`, `makeCard`,
  `boxFold`, Skill `mechanisms.md` §12 und `motion.md` §8.
- Produces: `createPip(H, C) -> handle` (das vom Harness erwartete Hero-Objekt mit `pivot`); 10–20 Karten:
  Kastenkörper, Sichtschirm-Gesicht mit zwei Augen, Antenne, zwei Arme, zwei Räder/Beine; Farbe `C.pip` +
  `C.pipAccent`; Höhe 3.6.

- [ ] **Step 1: Failing E2E** `pip.spec.js`: nach Laden `__papercraft.clips()` meldet keine Überschneidung
  (stehend); Pip-Position = `START` ± 0.5.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3:** Implementieren; Startposition `START`.
- [ ] **Step 4:** → PASS; `capture.py . walk=...` (Route Start → Kreuzung) muss „hero: no card cuts into another“
  ausgeben; Nahaufnahme ins Log.
- [ ] **Step 5:** Commit `feat: Spielfigur Pip`.

### Task 7: Laufen, Wände, Kamera folgt

**Files:**
- Modify: `src/main.js`, `src/world/station.js`
- Test: `tests/e2e/laufen.spec.js`

**Interfaces:**
- Consumes: Harness-Walk (WASD/Pfeile eingebaut), `wallSegments()`.
- Produces: Kamera-Follow: `walkArea` = Stations-Rechteck, `camBox` so, dass Pip immer im Schärfeband bleibt.

- [ ] **Step 1: Failing E2E:**
  - `W` 1 s halten → Pip-z kleiner als vorher (läuft nach Norden).
  - Pip per Debug an eine Wand stellen, 2 s gegen die Wand laufen → Position bleibt `isWalkable` (nie in der Wand).
  - Diagonal (`W`+`D`) 3 s in die Ecke der Andockbucht → nicht hängengeblieben: danach `S` 1 s → Position ändert sich.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3:** Implementieren.
- [ ] **Step 4:** → PASS. Commit `feat: Laufen mit Kollision und Kamera-Follow`.

### Task 8: Kamera drehen, Debug-API, Robustheit

**Files:**
- Create: `src/game/debug.js`, `src/game/input.js`
- Modify: `src/main.js`, `src/content/texte.de.js`, `index.html`
- Test: `tests/e2e/kamera.spec.js`, `tests/e2e/robust.spec.js`

**Interfaces:**
- Produces:
  - `Q` / `R` drehen die Kamera um −90° / +90° (`H.view.tyaw`), weich animiert; Laufrichtung bleibt
    bildschirmbezogen (W = auf dem Bildschirm nach oben).
  - `window.__game` (nur mit `?debug`): `pos() -> {x,z,room}`, `teleport(roomId)`, `yaw() -> number`.
  - `input.js`: `resetInputs()` bei `window.blur` und `visibilitychange`.
  - Steuerungshinweis unten im Bild (deutsch, aus `T.steuerung`): „WASD laufen · E benutzen · Q/R Kamera drehen“.

- [ ] **Step 1: Failing E2E:**
  - `kamera.spec.js`: `Q` → `yaw()` nach 1 s um 90 (±1) geändert; danach `W` 1 s → Pip bewegt sich bildschirm-oben
    (Projektion der Pip-Position: y-Bildschirmkoordinate sinkt).
  - `kamera.spec.js`: für jede Raum-id `teleport(id)` → `pos().room === id`.
  - `robust.spec.js`: `W` drücken, `window.dispatchEvent(new Event('blur'))`, 1 s warten → Position stabil.
  - `robust.spec.js`: Viewport 1280×720 → Pip im Bild (Projektion innerhalb Canvas) und keine Fehler.
  - `robust.spec.js`: Seite 3 s per `page.clock`/`visibilitychange` „im Hintergrund“, dann zurück → Pip-Position
    springt < 1 Einheit.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3:** Implementieren.
- [ ] **Step 4:** `npm run verify` → PASS. Commit `feat: Kamera drehen, Debug-API, robuste Eingaben`.

### Task 9: Meilenstein 1 – Look-Prüfung und Veröffentlichung

**Files:**
- Modify: nach Befund; `docs/projekt-log.md`

- [ ] **Step 1:** Review-Set aufnehmen (`capture.py . overview midrise key walk=...`, 1600×900): Übersicht, Pip in
  der Kreuzung, Reaktorraum, Brücke, Hüllenbruch.
- [ ] **Step 2:** `measure.py` je Bild mit `--target refs/konzept/look-ziel.png`; `ab_sheet.py` gegen das
  Look-Ziel; Skill-Checkliste §8 und `look.md` §12 durchgehen.
- [ ] **Step 3:** Die drei größten Mängel beheben; max. 3 Runden; jede Runde ins Log (Bild + Zahlen).
- [ ] **Step 4:** `npm run verify` → PASS; push; PR „Meilenstein 1: begehbare Station mit Pip“ mit Bildern;
  CI grün → mergen.
- [ ] **Step 5:** Render-Deploy prüfen (Status `live`, URL `200`, im Browser per Playwright laden: keine Fehler).
- [ ] **Step 6:** Nutzer: Link + 3 Bilder + ehrlicher Bericht (was geprüft, was nicht). Danach Plan 2 schreiben,
  sofern kein Veto.
