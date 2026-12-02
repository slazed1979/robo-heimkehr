// Die Station: Deckplatten auf dem Weltraumbogen, Wände aus bedruckten Stahlkarten, Lampen. Grundriss aus layout.js.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { ROOMS, DOORS, wallSegments, onFloor } from './layout.js';
import { printSpaceAndDeck } from './space.js';
import { paintSteelPanel, LAYER } from './prints.js';
import { dressRooms } from './props.js';
import { dressRooms2 } from './props2.js';
import { buildLife } from './life.js';
import { C } from './palette.js';

export const WALL_H = 2.8;          // etwas unter Pips Höhe (3.6): Räume bleiben von oben einsehbar
const MAX_LEN = 5;                   // lange Wände in Paneele teilen (Druckauflösung, Abwechslung)

export function buildStation(H) {
  const br = ROOMS.filter((r) => r.id === 'bruecke'), bruch = ROOMS.find((r) => r.id === 'bruch');
  printSpaceAndDeck(H, { deck: ROOMS, guides: guideLines(),
    glows: [...br.map((r) => ({ ...r, color: C.alarm, alpha: 0.5 })), { ...bruch, color: C.ember, alpha: 0.45 }] });
  const walls = [];
  let n = 0;
  for (const s of wallSegments()) {
    const horiz = s.z0 === s.z1, len = horiz ? s.x1 - s.x0 : s.z1 - s.z0;
    const parts = Math.max(1, Math.ceil(len / MAX_LEN)), pl = len / parts;
    for (let i = 0; i < parts; i++) {
      const c = (horiz ? s.x0 : s.z0) + pl * (i + 0.5);
      const x = horiz ? c : s.x0, z = horiz ? s.z0 : c;
      if (inBreach(x, z)) continue;                                  // der Hüllenbruch: dort fehlt die Wand
      const lamp = n % 3 === 1 && pl > 3;
      const base = [C.steel2, C.steel1, C.steel2, C.steel3][n % 4];
      walls.push(H.popup(P2.shape.rect(pl + 0.02, WALL_H), paintSteelPanel({ base, lamp, panels: Math.max(1, Math.round(pl / 2.4)), stripe: n % 2 === 0 }),
        { x, z, yaw: horiz ? 0 : Math.PI / 2 }));
      if (lamp) H.lamp(x, WALL_H * 0.7, z, 0.6);
      n++;
    }
  }
  // Laufen: nur auf Boden (Räume + Türöffnungen); die Wände selbst liegen in den Lücken dazwischen.
  H.walk.block((x, z) => !onFloor(x, z));
  // Hüllenbruch: zerrissene Wandreste mit glühender Kante entlang der aufgerissenen Außenwand
  for (let k = 0; k < 5; k++) {
    const x = BREACH.x0 + 1.2 + k * ((BREACH.x1 - BREACH.x0 - 2.4) / 4), h = [1.6, 0.7, 2.1, 0.9, 1.4][k], w = 2.2;
    const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.6], [w * 0.2, h], [0, h * 0.55], [-w * 0.25, h * 0.9], [-w / 2, h * 0.4]];
    H.popup(pts, (P) => { paintSteelPanel({ base: C.steel3, panels: 1, stripe: true })(P); const { box } = P;
      P.layer((g) => { g.lineWidth = 0.14; g.strokeStyle = C.ember; g.beginPath(); for (const [i, [px, py]] of pts.slice(2).entries()) (i ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke(); }, C.ember, LAYER);
      P.glow((g) => { g.lineWidth = 0.1; g.strokeStyle = '#fff'; g.beginPath(); for (const [i, [px, py]] of pts.slice(2).entries()) (i ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke(); }); void box; },
      { x, z: (BREACH.z0 + BREACH.z1) / 2, yaw: 0 });
  }
  dressRooms(H);
  dressRooms2(H);
  const life = buildLife(H);
  return { walls, doors: DOORS, life };
}

/** Oberer linker Bereich des Hüllenbruchs (Weltkoordinaten): dort ist die Außenwand aufgerissen. */
export const BREACH = { x0: -38.8, x1: -27.5, z0: -20.6, z1: -20.4 };
const inBreach = (x, z) => x > BREACH.x0 && x < BREACH.x1 && Math.abs(z - (BREACH.z0 + BREACH.z1) / 2) < 0.5;

/** Creme-Leitlinien entlang der Korridore (Weltkoordinaten, je ein Linienzug). */
function guideLines() {
  const r = (id) => ROOMS.find((q) => q.id === id);
  const sued = r('sued'), nord = r('nord');
  const lx = sued.x0 + 3, rx = sued.x1 - 3, nz0 = nord.z0 + 3, nz1 = nord.z1 - 3;
  return [
    [[lx, r('start').z1 - 1], [lx, nz1], [nord.x0 + 2, nz1]],
    [[rx, r('start').z1 - 1], [rx, nz1], [nord.x1 - 2, nz1]],
    [[nord.x0 + 2, nz0], [nord.x1 - 2, nz0]],
  ];
}
