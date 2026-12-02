# Plan 3 – Unruhe, Finale, Ton & Musik, Feinschliff – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Level 1 wird vollständig: wachsende Unruhe der Station, Finale mit 90-s-Countdown und zusammenfaltender
Station, Abflug zum Heimatplaneten, Titelbild, gut hörbare Papiergeräusche und mystische Musik, Look-Feinschliff.

**Architecture:** Wie Plan 2. Neue reine Logik: `src/game/unruhe.js` (Stufe → Effektparameter), `src/game/finale.js`
(Zustandsautomat Finale: bereit → countdown → (geschafft | kollaps → checkpoint)). Ton in `src/audio/` (WebAudio:
Papiergeräusche aus `lib/paper-sound.js`, prozedurale Musik). Darstellung hängt an Zustandsereignissen.

**Spec:** `docs/superpowers/specs/2026-12-02-level-1-station-design.md` §6.5, §6.6, §7; Rest aus Plan 2 (Deferred).

## Global Constraints
- Wie Plan 1/2 (Deutsch, Tests vor Push, PR nach main, keine Karte schneidet eine andere, ?debug-Gate).
- Erkunden ohne Scheitern; echter Countdown **nur im Finale (90 s)**; Scheitern → Neustart **am Beginn des Finales**.
- Geräusche **gut hörbar** (Nutzer, bewusst über Skill-Empfehlung), Musik **leise, mystisch**, dichter mit Unruhe,
  treibend im Finale; Musik und Effekte getrennt regelbar (Pause-Menü); Ton startet erst nach erster Eingabe.
- Papierbewegung: nur Drehen um Falze, Überschwingen, nichts skaliert/blendet ein (Skill-Gesetz 10).

## Review Focus
1. **Countdown läuft ab, während ein Bogen/Pause offen ist:** Pause hält den Countdown an, Bogen nicht (Finale-Hebel ohne Bogen). → Unit Task 2.
2. **Neustart am Checkpoint:** Schiff bleibt komplett, Inventar bleibt, Hebel zurückgesetzt, Station wieder aufgeklappt. → E2E Task 3.
3. **Audio blockiert/fehlt (kein AudioContext, stumm geschaltet):** Spiel läuft ohne Fehler. → E2E Task 4.
4. **Unruhe-Effekte machen das Spiel unbedienbar** (Kamera-Ruckeln, Flackern): begrenzt, `prefers-reduced-motion` schaltet Ruckeln ab. → Unit/E2E Task 1.
5. **Erneutes Betreten des Schiffs nach Start / doppelter Sieg:** Ende-Bildschirm genau einmal. → Unit Task 2.

---
### Task 1: Unruhe-Stufen 0–5
`src/game/unruhe.js`: `effekte(stufe) -> { flackern, alarm, ruckeln, paneele, musikDichte }` (monoton steigend, ruckeln ≤ 0.08,
0 bei reduced motion). Welt: Lampen flackern (Lampenkarten-Glow / Licht), Alarmrot-Intensität, Kamera-Ruckeln (kurze
Stöße alle n s), lose Wandpaneele klappen pro Stufe ab (2 je Stufe, vorher markiert, nie auf Wegen), Ereignis bei Anstieg
(Meldung „Die Station ächzt …“). Tests: Unit Monotonie/Grenzen; E2E Stufe 3 → 6 Paneele abgeklappt, keine Fehler.

### Task 2: Finale-Logik
`src/game/finale.js`: `createFinale({ dauer: 90 }) -> { start(), tick(dt, pausiert), hebel(i), reihenfolge, restzeit,
phase: 'warten'|'countdown'|'geloest'|'gestartet'|'kollaps', checkpoint(), einsteigen() }`. Hebel-Reihenfolge fest
(z. B. 2-0-1), falsch → Hebel springen zurück (kein Zeitabzug). `einsteigen()` nur nach gelösten Hebeln; Sieg genau einmal.
Unit: Countdown stoppt bei Pause; Ablauf → 'kollaps'; checkpoint → 'countdown' mit 90 s und Hebeln zurück; doppeltes Einsteigen.

### Task 3: Finale in der Welt
Start: Sobald `S.ready()` → Meldung + Sirene + Countdown-Anzeige (Papierzettel oben Mitte, Ziffern in Tinte).
Hangar-Konsole mit 3 Hebelkarten (Scharnier), Lampen zeigen Reihenfolge. Kollaps-Fortschritt: alle Hebel-Scharniere der
Station falten mit fortschreitender Zeit von Süden nach Norden flach (`H.fold`), Hangar und Pips Weg zuletzt; Bereiche, die
geflacht sind, bleiben begehbar (Boden). Ablauf → Kollaps-Sequenz (alles fällt, 2 s) → Checkpoint (Pip am Hangar-Eingang,
Station steht wieder). Einsteigen (E am Cockpit) → Abflug-Sequenz: Schiff hebt ab (Hinge + Steigen), Kamera fährt zurück,
Planet als geschichtete Papierscheibe erscheint per Aufklappen, Ende-Bogen „Level 1 geschafft“ + Spielzeit + „Nochmal“.
E2E: Durchlauf bis Sieg; Ablauf → Checkpoint mit vollem Schiff; Ende-Bogen genau einmal.

### Task 4: Ton und Musik
`src/audio/ton.js`: `createTon() -> { unlock(), flap(size), step(), event(name), musik.setDichte(k), musik.setFinale(an),
setLautstaerke({ musik, effekte }) }`. Geräusche aus `paper-sound.js` (`synthFlap`, `synthStep`) plus eigene kurze Synthesen:
Aufheben (Papier + Glöckchen), Einsetzen (Klick + Musiknote), Ventil (Quietschen-Rauschen), Kiste (Schaben), Dampf (Zischen),
Alarm (weicher Zweiton), Sieg (Akkord). Musik: prozedural (Drone-Pads + sanfte Glocken in einer modalen Leiter, Hall),
Dichte = Unruhe, Finale schneller Puls. Pause-Menü: zwei Regler. Ohne AudioContext: stumm, keine Fehler.
Tests: E2E Ton-Graph existiert nach Taste; Ereignisse lösen Töne aus (Zähler); ohne AudioContext keine Fehler; Regler wirken.

### Task 5: Titelbild und Look-Feinschliff
Titel-Bogen „Robo-Heimkehr“ mit „Spiel starten“ (startet Ton, blendet Steuerung ein); Hüllenbruch: zerrissene Wandkarte mit
Glutkante; Schiff: Flossen sichtbar (seitlich stehend), Hangar ausgestattet (Werkbank, Kabel, Landemarkierung gedruckt);
Rätselbögen mit „Zurücksetzen“; HUD-Ziel konkreter (nächster sinnvoller Hinweis je Fortschritt).
Tests: Titel → Start; Bögen-Reset; Look-Prüfung (measure, Bilder).

### Task 6: Meilenstein 3
Review-Set, Ganz-Branch-Review, Fix-Pass, verify, PR, CI, Merge, Render, Artifact, Bericht.
