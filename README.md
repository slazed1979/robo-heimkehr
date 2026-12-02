# Robo-Heimkehr

Ein 3D-Erkundungs- und Rätselspiel im Pop-up-Papier-Stil (three.js, Browser, Desktop).
Ein kleiner Roboter muss auf einer zerfallenden Raumstation Teile finden, ein Schiff bauen und nach Hause fliegen.

- Design: `docs/superpowers/specs/2026-12-02-level-1-station-design.md`
- Pläne: `docs/superpowers/plans/`
- Look: Skill [`xikhar/papercraft`](https://github.com/xikhar/papercraft) (MIT), Kopie in `.claude/skills/papercraft/`

## Arbeitsregeln

1. Gearbeitet wird nur auf eigenen Branches, nie direkt auf `main`.
2. Vor jedem Push laufen alle Tests (`npm run verify`, per `pre-push`-Hook).
3. Änderungen kommen nur per Pull Request mit grünem Check `verify` nach `main`.
4. Render veröffentlicht ausschließlich `main`.

## Entwickeln

```bash
npm install
npm run dev
```
