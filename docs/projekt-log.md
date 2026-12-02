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
