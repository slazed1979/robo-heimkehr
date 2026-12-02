// Feinausstattung (Plan 2, Task 5b): weitere Requisitenarten und Gruppen je Raum, gesät variiert.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { prismFold } from 'papercraft/lib/paperkit-3d.js';
import { ROOMS } from './layout.js';
import { C } from './palette.js';
import { paintToolWall, paintSign, paintVent, paintShelf, paintPipes, paintTank, paintLid, paintConsole, paintCrateSide, paintCrateLid } from './prints.js';
import { crate, tank, console_ } from './props.js';

const rnd = P2.rng(4242);
const rectFp = (w, d) => [[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]];
const room = (id, i = 0) => ROOMS.filter((r) => r.id === id)[i];
const at = (r, u, v) => [r.x0 + (r.x1 - r.x0) * u, r.z0 + (r.z1 - r.z0) * v];
let seed = 3000;
const box = (H, x, z, { w, d, h, wall, roof, yaw = 0, solid = 0 }) =>
  H.popup(null, null, { node: prismFold(rectFp(w, d), { h, roof: 'flat', paper: H.paper, seed: seed++, paints: { wall, roof } }), height: h, x, z, yaw, solid });
const flat = (H, x, z, w, h, paint, yaw = 0) => H.popup(P2.shape.rect(w, h), paint, { x, z, yaw });

const K = {
  werkzeugwand: (H, x, z, yaw = 0) => flat(H, x, z, 2.2 + rnd() * 0.4, 1.6, paintToolWall({ base: [C.steel1, C.steel2][Math.floor(rnd() * 2)] }), yaw),
  schild: (H, x, z, yaw = 0) => flat(H, x, z, 0.9, 0.8, paintSign, yaw),
  gitter: (H, x, z, yaw = 0) => flat(H, x, z, 1.2, 0.8, paintVent, yaw),
  regal: (H, x, z, yaw = 0) => box(H, x, z, { w: 2.2, d: 0.6, h: 2.2, wall: [paintShelf, paintLid(C.steel3), paintLid(C.steel3), paintLid(C.steel3)], roof: paintLid(C.steel3), yaw, solid: 1.0 }),
  rohre: (H, x, z, yaw = 0) => flat(H, x, z, 3 + rnd(), 0.9, paintPipes, yaw),
  werkbank: (H, x, z, yaw = 0) => box(H, x, z, { w: 2.6, d: 1.0, h: 1.0, wall: paintTank({ band: C.amber }), roof: paintLid(C.steel1), yaw, solid: 1.1 }),
  kabelrolle: (H, x, z) => tank(H, x, z, { r: 0.5, h: 0.5, band: C.alarm }),
  fass: (H, x, z) => tank(H, x, z, { r: 0.45 + rnd() * 0.1, h: 1.1, band: [C.amber, C.pipTeal, C.alarm][Math.floor(rnd() * 3)] }),
  loescher: (H, x, z) => tank(H, x, z, { r: 0.22, h: 0.9, band: C.lamp }),
  saeule: (H, x, z, yaw = 0) => box(H, x, z, { w: 0.9, d: 0.6, h: 2.0, wall: [paintConsole({ screen: '#9fd6c8' }), paintLid(C.steel3), paintLid(C.steel3), paintLid(C.steel3)], roof: paintLid(C.steel3), yaw, solid: 0.6 }),
  kiste: (H, x, z) => crate(H, x, z, 0.9 + rnd() * 0.6, rnd() * 3),
  truemmer: (H, x, z) => H.popup([[-0.8, 0], [0.9, 0], [0.6, 0.7], [-0.2, 1.1], [-0.7, 0.5]], (P) => { paintPipes(P); }, { x, z, yaw: rnd() * 3 }),
};
export const ARTEN = Object.keys(K).length;

/** Gruppen aus verschiedenen Teilen, an Wänden entlang (Wege frei, keine Taschen). */
export function dressRooms2(H) {
  const R = (id, i, list) => { const r = room(id, i); for (const [kind, u, v, yaw] of list) { const [x, z] = at(r, u, v); K[kind](H, x, z, yaw ?? 0); } };
  R('reaktor', 0, [['rohre', 0.55, 0.06], ['schild', 0.75, 0.06], ['fass', 0.9, 0.2], ['loescher', 0.95, 0.3], ['gitter', 0.4, 0.06], ['kabelrolle', 0.62, 0.85]]);
  R('reaktor', 1, [['regal', 0.3, 0.12], ['fass', 0.75, 0.2], ['schild', 0.88, 0.07]]);
  R('werkstatt', 0, [['werkzeugwand', 0.75, 0.07], ['werkbank', 0.72, 0.35], ['kabelrolle', 0.12, 0.25], ['loescher', 0.08, 0.1]]);
  R('lager', 0, [['regal', 0.8, 0.1], ['fass', 0.95, 0.5], ['schild', 0.5, 0.07], ['kabelrolle', 0.05, 0.85]]);
  R('bruecke', 0, [['saeule', 0.15, 0.5], ['loescher', 0.05, 0.9], ['gitter', 0.35, 0.94, Math.PI], ['schild', 0.25, 0.94, Math.PI]]);
  R('bruecke', 1, [['saeule', 0.85, 0.3], ['rohre', 0.5, 0.06]]);
  R('nord', 0, [['rohre', 0.08, 0.08], ['gitter', 0.3, 0.08], ['schild', 0.62, 0.08], ['fass', 0.75, 0.2], ['loescher', 0.97, 0.2]]);
  R('bruch', 0, [['truemmer', 0.3, 0.3], ['truemmer', 0.5, 0.45], ['truemmer', 0.2, 0.7], ['schild', 0.85, 0.07], ['fass', 0.9, 0.8]]);
  R('funk', 0, [['saeule', 0.5, 0.75], ['kabelrolle', 0.2, 0.85]]);
  R('rohr_west', 0, [['rohre', 0.35, 0.1], ['gitter', 0.7, 0.1]]);
  R('rohr_ost', 0, [['rohre', 0.35, 0.1], ['schild', 0.6, 0.1]]);
  R('hangar', 0, [['regal', 0.08, 0.5, Math.PI / 2], ['werkbank', 0.92, 0.5, -Math.PI / 2], ['fass', 0.1, 0.08], ['fass', 0.15, 0.1], ['kabelrolle', 0.85, 0.1], ['loescher', 0.95, 0.9], ['schild', 0.5, 0.04]]);
  R('start', 0, [['schild', 0.5, 0.06], ['loescher', 0.95, 0.5]]);
}
