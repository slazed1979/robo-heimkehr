// Grobe Ausstattung der Räume (Plan 1). Feinausstattung und interaktive Objekte folgen in Plan 2.
import { prismFold } from 'papercraft/lib/paperkit-3d.js';
import { ROOMS } from './layout.js';
import { C } from './palette.js';
import { paintCrateSide, paintCrateLid, paintConsole, paintTank, paintLid } from './prints.js';

const rectFp = (w, d) => [[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]];
const ngon = (r, n) => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + Math.PI / n; return [Math.cos(a) * r, Math.sin(a) * r]; });
let seed = 100;

function put(H, node, h, x, z, yaw = 0, solid = 0) { return H.popup(null, null, { node, height: h, x, z, yaw, solid }); }
export function crate(H, x, z, s = 1.6, yaw = 0) {
  return put(H, prismFold(rectFp(s, s), { h: s, roof: 'flat', paper: H.paper, seed: seed++, paints: { wall: paintCrateSide(), roof: paintCrateLid() } }), s, x, z, yaw, s * 0.55);
}
export function console_(H, x, z, { w = 2.6, h = 1.8, yaw = 0, screen } = {}) {
  return put(H, prismFold(rectFp(w, 1.1), { h, roof: 'flat', paper: H.paper, seed: seed++, paints: { wall: [paintConsole({ screen }), paintTank({ band: C.steel3 }), paintTank({ band: C.steel3 }), paintTank({ band: C.steel3 })], roof: paintLid(C.steel3) } }), h, x, z, yaw, w * 0.4);
}
export function tank(H, x, z, { r = 0.9, h = 2.2, band = C.amber } = {}) {
  return put(H, prismFold(ngon(r, 10), { h, roof: 'flat', paper: H.paper, seed: seed++, center: true, paints: { wall: paintTank({ band }), roof: paintLid() } }), h, x, z, 0, r);
}

const room = (id, i = 0) => ROOMS.filter((r) => r.id === id)[i];
const at = (r, u, v) => [r.x0 + (r.x1 - r.x0) * u, r.z0 + (r.z1 - r.z0) * v];

export function dressRooms(H) {
  // Reaktorraum: großer Reaktorzylinder, Tanks, Konsole
  const re = room('reaktor', 0), re2 = room('reaktor', 1);
  { const [x, z] = at(re, 0.3, 0.45); tank(H, x, z, { r: 3.2, h: 4.2, band: C.amber }); }
  for (const [u, v] of [[0.62, 0.3], [0.7, 0.3], [0.08, 0.85]]) { const [x, z] = at(re, u, v); tank(H, x, z, { r: 0.8, h: 2 }); }
  { const [x, z] = at(re2, 0.5, 0.35); console_(H, x, z, { screen: '#f0b860' }); }
  // Werkstatt: Werkbank-Konsole, Kisten
  { const w = room('werkstatt'); const [x, z] = at(w, 0.4, 0.3); console_(H, x, z, { w: 3.4, h: 1.5, screen: '#9fd6c8' });
    for (const [u, v, s] of [[0.8, 0.75, 1.5], [0.15, 0.7, 1.2]]) { const [cx, cz] = at(w, u, v); crate(H, cx, cz, s, u * 2); } }
  // Lager: Kistenstapel
  { const l = room('lager'); for (const [u, v, s, y] of [[0.2, 0.3, 1.8, 0.2], [0.32, 0.55, 1.4, -0.3], [0.75, 0.35, 1.8, 0.1], [0.85, 0.7, 1.3, 0.5], [0.55, 0.25, 1.2, 0]]) { const [x, z] = at(l, u, v); crate(H, x, z, s, y); } }
  // Brücke: Konsolenbogen mit roten Bildschirmen
  { const b = room('bruecke', 0), b2 = room('bruecke', 1);
    for (const [u, v, yaw] of [[0.55, 0.85, Math.PI], [0.72, 0.85, Math.PI], [0.9, 0.6, -Math.PI / 2], [0.9, 0.35, -Math.PI / 2]]) { const [x, z] = at(b, u, v); console_(H, x, z, { yaw, screen: '#ff6b6b' }); }
    { const [x, z] = at(b2, 0.5, 0.25); console_(H, x, z, { w: 3.6, screen: '#ff7a6b' }); } }
  // Funkraum: Konsole; Hüllenbruch: Trümmerkisten; Rohrgänge: Tanks; Andockbucht: Kisten; Hangar: Kisten am Rand
  { const f = room('funk'); const [x, z] = at(f, 0.5, 0.3); console_(H, x, z, { w: 2.4, screen: '#9fd6c8' }); }
  { const b = room('bruch'); for (const [u, v] of [[0.6, 0.6], [0.75, 0.7]]) { const [x, z] = at(b, u, v); crate(H, x, z, 1.2, u * 3); } }
  for (const id of ['rohr_west', 'rohr_ost']) { const r = room(id); for (const u of [0.2, 0.5, 0.8]) { const [x, z] = at(r, u, 0.35); tank(H, x, z, { r: 0.6, h: 1.6, band: C.steel4 }); } }
  { const s = room('start'); for (const [u, v] of [[0.12, 0.16], [0.88, 0.16]]) { const [x, z] = at(s, u, v); crate(H, x, z, 1.1, u); } }   // hinten in die Ecken: Startpunkt und Wege frei
  { const h = room('hangar'); for (const [u, v] of [[0.1, 0.2], [0.9, 0.25], [0.12, 0.8], [0.88, 0.8]]) { const [x, z] = at(h, u, v); crate(H, x, z, 1.8, v); } }
  // Kreuzung/Korridore: ein paar Kisten an den Wänden
  { const k = room('nord'); for (const [u, v] of [[0.22, 0.25], [0.24, 0.3], [0.7, 0.25], [0.9, 0.7]]) { const [x, z] = at(k, u, v); crate(H, x, z, 1.2, u * 4); } }
}
