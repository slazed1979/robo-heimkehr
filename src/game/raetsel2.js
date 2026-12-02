// Rätsel 2 in der Welt: Kistenraster in der Lagernische, Brumm am Eingang, Ölkanne in der Andockbucht.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { prismFold } from 'papercraft/lib/paperkit-3d.js';
import { createKisten, COLS, ROWS, REGAL } from './puzzles/kisten.js';
import { setupHelfer } from './helfer.js';
import { pickup } from '../world/items.js';
import { paintCrateSide, paintCrateLid, paintShelf } from '../world/prints.js';
import { ROOMS } from '../world/layout.js';
import { T } from '../content/texte.de.js';

export const ZELLE = 2.4;
export function setupRaetsel2(H, G) {
  const lager = ROOMS.find((r) => r.id === 'lager'), start = ROOMS.find((r) => r.id === 'start');
  const gx0 = lager.x0 + 1.0, gz0 = lager.z0 + 0.6;
  const mitte = (c, r) => [gx0 + (c + 0.5) * ZELLE, gz0 + (r + 0.5) * ZELLE];
  const zelle = (x, z) => [Math.floor((x - gx0) / ZELLE), Math.floor((z - gz0) / ZELLE)];
  const K = createKisten();
  // Kisten als Papierkästen (schwere dunkler, mit Warnband)
  const nodes = new Map();
  for (const b of K.state()) {
    const s = b.schwer ? 2.0 : 1.7;
    const node = prismFold([[-s / 2, 0], [s / 2, 0], [s / 2, -s], [-s / 2, -s]], { h: s * 0.85, roof: 'flat', paper: H.paper, seed: 6100 + b.id.charCodeAt(0), center: true,
      paints: { wall: paintCrateSide({ base: b.schwer ? '#8a6a4c' : '#b39a78', mark: b.schwer ? '#c8404b' : '#e0a446' }), roof: paintCrateLid({ base: b.schwer ? '#9a7a5a' : '#c2aa86' }) } });
    const [x, z] = mitte(b.c, b.r);
    const h = H.popup(null, null, { node, height: s * 0.85, x, z, yaw: 0 });
    nodes.set(b.id, { h, ziel: new THREE.Vector3(x, 0, z) });
    const entry = { id: `kiste:${b.id}`, x, z, reach: 2.6, label: (S) => (S?.solved('kisten') ? null : 'aktion.benutzen'), use: (S, c) => schieben(b.id, S, c) };
    G.I.add(entry); nodes.get(b.id).entry = entry;
  }
  // Laufsperre: belegte Zellen (Kisten bewegen sich, daher eine Funktion statt fester Hindernisse)
  H.walk.block((x, z) => { const [c, r] = zelle(x, z); if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return false;
    const b = K.at(c, r); if (!b) return false; const [mx, mz] = mitte(c, r); return Math.abs(x - mx) < 1.05 && Math.abs(z - mz) < 1.05; });
  H.onStep((t, dt) => { for (const n of nodes.values()) n.h.group.position.lerp(n.ziel, 1 - Math.exp(-dt * 8)); });
  const sync = () => { for (const b of K.state()) { const n = nodes.get(b.id), [x, z] = mitte(b.c, b.r); n.ziel.set(x, n.h.group.position.y, z); n.entry.x = x; n.entry.z = z; } };
  function schieben(id, S, c) {
    const b = K.state().find((q) => q.id === id), [pc, pr] = zelle(c.x, c.z);
    const dc = b.c - pc, dr = b.r - pr;
    if (Math.abs(dc) + Math.abs(dr) !== 1) return G.U.melde(T['kisten.neben']);
    if (b.schwer && !S.flag('brumm_ok')) return G.U.melde(T['kisten.schwer']);
    if (!K.push(pc, pr, dc, dr, S.flag('brumm_ok'))) return G.U.melde(T['kisten.geht_nicht']);
    sync(); G.ton?.event('kiste');
    if (K.solved() && S.solve('kisten')) { treib.zeigen(); chip2.zeigen(); G.U.melde('Der Weg zum Regal ist frei!'); }
  }
  // Regal mit Treibstoffzelle und Chip B (Chip steckte in einer Kiste)
  const [rx, rz] = mitte(...REGAL);
  H.popup(P2.shape.rect(2.2, 2.0), paintShelf, { x: rx, z: lager.z0 + 0.32, yaw: 0 });
  const treib = pickup(H, G, { id: 'treibstoff', x: rx - 0.5, z: rz, sichtbar: false });
  const chip2 = pickup(H, G, { id: 'chip2', x: rx + 0.6, z: rz + 0.4, sichtbar: false });
  // Zurückstellen (gegen Festfahren)
  const zx = lager.x0 - 1.4, zz = lager.z1 - 1.2;   // in der Kreuzung vor der Lagertür: immer erreichbar, egal wie die Kisten stehen
  G.I.add({ id: 'kisten:zurueck', x: zx, z: zz, reach: 2.2, label: (S) => (S?.solved('kisten') ? null : 'kisten.zurueck'), use: () => { K.reset(); sync(); } });
  // Brumm vor dem Lagereingang, Ölkanne in der Andockbucht
  setupHelfer(H, G, { art: 'brumm', x: lager.x0 - 2.2, z: lager.z0 + 1.6, yaw: Math.PI / 2, braucht: ['oelkanne'] });
  pickup(H, G, { id: 'oelkanne', x: start.x1 - 1.6, z: start.z0 + 1.6 });
  return { K, mitte, zelle };
}
