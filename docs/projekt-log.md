# Projekt-Log Robo-Heimkehr

Format je Eintrag: gebaut / Annahmen / gemessen / Schwächen / offene Punkte.

## 2026-12-02 – Fundament (Plan 1, Task 1)
- **Gebaut:** Repo https://github.com/slazed1979/robo-heimkehr (Bootstrap auf `main`), Vite + three 0.187.0,
  Skill-Bibliotheken in `src/vendor/papercraft/`, Skill in `.claude/skills/papercraft/`, Vitest, Playwright,
  `pre-push`-Hook (`npm run verify`), GitHub Actions Job `verify`.
- **Annahmen:** Diese Sitzung darf nur **private** Repos anlegen → Repo ist vorerst privat.
- **Offene Punkte (Nutzer):** Repo auf öffentlich stellen; danach Branch-Schutz für `main` setzen
  (PR Pflicht, Check `verify` Pflicht) – aus dieser Sitzung per API nicht erlaubt.
- **Render:** siehe nächster Eintrag.

## 2026-12-02 – Render (Plan 1, Task 1)
- **Gebaut:** Render Static Site `robo-heimkehr` (srv-dc7vdot9el5s739buhqg), Branch `main`, Auto-Deploy an,
  PR-Previews aus, Build `npm ci && npm run build`, Publish `dist`. URL: https://robo-heimkehr.onrender.com
- **Gemessen:** erster Deploy (Commit 61b1be4) Status `live`. Aus dem Container nicht abrufbar (Proxy) → Status als Nachweis.

## 2026-12-02 – Konzeptbilder Runde 1 (Plan 1, Task 2)
- **Credits:** vorher 24.337 verbraucht, nachher 36.389 → **12.052 Credits** für 4 Bilder. Budget-Obergrenze ≈ 53.000,
  verbleibend fürs Projekt ≈ 41.000.
- **Modell:** gemini-3-pro-image (16:9, 1K), Flow `YO9b0VJZCLvdYSc3c8mE`.
- **Inputs:** Stil = Skill-Galerie `range/space-station.jpg`, `range/material-close.jpg`, `snow-hamlet-night.jpg`.
  Layout nur als Text (Referenzbild konnte nicht hochgeladen werden: Upload-Werkzeug nicht verfügbar, Repo privat).
- **Prompt:** Stilsatz nach Skill §2 + Grundriss-Beschreibung (Kreuzkorridor, Schott oben, Reaktor links, Bruch oben
  links, Brücke rechts rot, Nischen, Rohrgänge), Pip senfgelb, Weltraum nachtblau mit Papiersternen.
- **Urteil:** alle 4 klar Papier/Karton, keine Filz-/CG-Drift. Gemeinsame Schwäche gegenüber Skill: zu wenig dicht
  (Skill will 100–250 Teile), Tilt-Shift-Unschärfe schwach. Unterschiede:
  1. kompakt, 3 große Räume, ruhig – am wenigsten Inhalt.
  2. am nächsten am Referenz-Grundriss (Bruch im Nordgang, Nischen, Rohre), breit.
  3. stärkstes Papiergefühl und Licht (dünne Wände, Papierschnipsel), aber Station zerstückelt.
  4. dichteste Details, bedruckte Deckplatten mit Nieten, klarer Kreuzgang.
