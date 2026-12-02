# Paper-Spec – Robo-Heimkehr, Level 1 „Die sterbende Station“

Nach Skill `papercraft` SKILL.md §3. Ziel: `refs/konzept/look-ziel.png`; Figur: `refs/pip-referenz.webp`.

```text
BRIEF      Gestrandeter Papier-Roboter auf zerfallender Raumstation; Erkunden + Rätsel; mystisch, leicht dringlich.
           Referenzen: Nutzerbild (Konzept: Grundriss, Räume), look-ziel.png (Papier-Diorama: Look, Licht, Dichte),
           pip-referenz.webp (Figur, exakt wiedererkennbar). Muss: Weltraum rund um die Station sichtbar (Ausnahme Gesetz 6).
SUBJECT    Station als Pop-up-Diorama, kreuzförmiger Korridor; Blick zuerst auf Pip im Kreuz, dann Brücke (rot) und Bruch (Glut).
STOCK      Karton (Wände, Möbel), Kraft-Rückseiten, Boden: glatter Bogen mit leiser Faser; Weltraum: Tonpapier.
PALETTE    Weltraum #171f38 / #10162a, Sterne #efe2cc, Deck #a3abb8 / Fugen #838d9e, Leitlinien #e8dcc6,
           Stahl #c9cfdb #9fa8bb #717c93 #465069, Amber #e0a446, Alarm #c8404b, Glut #f8a64a, Rauch #9a98a8,
           Tinte #2b2633, Schatten #3b3f6e; Pip #d6a63c / #4f8a88 / #e6dbc1 / #c9584a (src/world/palette.js).
LIGHT      Mood „station“: Key #e4e8ff 2.4 aus links-oben-vorn (dir -0.8, 0.85, 0.55), Fill #8fa0d8 0.8 (~1/3),
           Leak #2e3a86, Lampen 4.5; Praktisch: Wandlampen kühl-weiß, Amber-Pools, Brücke rot, Bruch Glut.
LENS       Harness-Defaults: fov 26, pitch 47, Tilt-Shift-Band ~40 %, max. Blur 18 px@1080; unten unscharfe Wandkanten.
FORMAT     16:9, 1920×1080 Desktop (Fenster beliebig), 60 fps Ziel.
GROUND     Bedruckte Deckplatten 4×4 Einheiten mit Fugen, 4 Nieten je Kreuzung, Abnutzungsflecken, Creme-Leitlinien,
           Amber-Warnstreifen; außen Weltraum mit gestanzten Sternen (Kreis + Fünfzack).
LAYOUT     Grundriss aus src/world/layout.js (14 Bereiche); Leitlinie = Südkorridor → Kreuz → Nordkorridor → Schott.
MOTION     Harness-Scharniere: Aufrichten mit Überschwingen; Türen klappen; Idle-Schwanken nur bei Kabeln/Antenne.
LIFE       Funken + Dampfwölkchen am Bruch, Papierschnipsel im All, flackernde Lampen, Wartungsdrohnen (Plan 2/3).
TYPES      Wände: Karten (Panels) bzw. boxFold-Volumen; Kisten/Konsolen: prismFold flat; Reaktor: prismFold n-Eck;
           Rohre: geschichtete Karten; Pip: 3D-Modell aus ~30–45 Karten.
SOUND      Plan 3: Papierklappen + Schritte gut hörbar, mystische Pads.
BANNED     look.md §12; dazu: warme braune Schatten (Skill-Default) → immer LAYER-Farben aus prints.js; Glanz; Grau/Schwarz.
QA         Testkarte (?test), Übersicht, Pip im Kreuz, Reaktor, Brücke, Bruch – je measure.py --profile night --target.
```

## Messungen

| Datum | Bild | satMean | chromaP95 | Anmerkung |
|---|---|---|---|---|
| 2026-12-02 | look-ziel.png | 0.448 | 26.7 | Ziel |
| 2026-12-02 | testcard.png (Runde 1) | 0.509 | 42.2 | Boden zu blau |
| 2026-12-02 | testcard.png (Runde 2) | 0.334 | 30.6 | Boden gedämpft, Sättigung post 0.9 |
