// window.__game – nur mit ?debug: für Tests und Aufnahmen.
import * as THREE from 'three';
import { ROOMS, roomAt } from '../world/layout.js';

export function installDebug(H) {
  if (!new URLSearchParams(location.search).has('debug')) return;
  const pc = () => window.__papercraft;
  /** Nächster begehbarer Punkt nahe der Raummitte (spiralförmige Suche), damit Teleport nie in einer Kiste landet. */
  const freeIn = (id) => {
    const r = ROOMS.find((q) => q.id === id), cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    for (let rad = 0; rad < 12; rad += 0.5) for (let a = 0; a < 16; a++) {
      const x = cx + Math.cos(a / 16 * Math.PI * 2) * rad, z = cz + Math.sin(a / 16 * Math.PI * 2) * rad;
      if (roomAt(x, z) === id && H.walk.surface(x, z) && H.walk._feet(x, z, 0)) return [x, z];
    }
    return [cx, cz];
  };
  const v = new THREE.Vector3();
  window.__game = {
    pos: () => { const p = pc().heroPos; return { x: p.x, z: p.z, room: roomAt(p.x, p.z) }; },
    teleport: (id) => { const [x, z] = freeIn(id); pc().place(x, z); pc().step(0.05); return window.__game.pos(); },
    yaw: () => H.view.yaw,
    /** Pips Kopfmitte in Bildschirmkoordinaten (-1..1). */
    screen: () => { const p = pc().heroPos; v.set(p.x, 2.2, p.z).project(pc().camera); return { x: v.x, y: v.y }; },
    /** Ein Echtzeit-Rahmen mit Dauer `sek`, so wie die Schleife ihn bekäme (Klemmung wie im Harness: max 0.05 s). */
    frame: (sek) => pc().step(Math.min(0.05, Math.max(0, sek))),
  };
}
