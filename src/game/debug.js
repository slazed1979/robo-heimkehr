// window.__game – nur mit ?debug: für Tests und Aufnahmen.
import * as THREE from 'three';
import { ROOMS, roomAt } from '../world/layout.js';

export function installDebug(H, G) {
  const Q = new URLSearchParams(location.search);
  if (!Q.has('debug')) return;
  if (Q.has('testding')) {                       // Test-Objekt direkt vor Pips Startplatz (nur für Tests)
    const p = window.__papercraft.heroPos;
    G.I.add({ id: 'testding', x: p.x, z: p.z + 1.4, label: () => 'aktion.nehmen', use: (S) => S.give('testding') });
  }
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
    S: G.S,
    near: () => G.near()?.id ?? null,
    tick: () => G.U.tick(),
    /** Vor ein Objekt des Interaktionsregisters stellen (auf freien Boden daneben) und benutzen. */
    benutze(id) { const e = G.I.get(id); if (!e) return 'fehlt'; for (const [dx, dz] of [[0, 1.2], [0, -1.2], [1.2, 0], [-1.2, 0], [0.9, 0.9], [-0.9, 0.9]]) { if (pc().place(e.x + dx, e.z + dz)) break; }
      pc().step(0.1); const c = G.ctx(); if (Math.hypot(c.x - e.x, c.z - e.z) > e.reach) return 'zu weit'; e.use(G.S, c); return 'ok'; },
    /** Rätselbögen per Klick auf ihre Knöpfe lösen (wie ein Spieler). */
    klick: (sel) => { const b = document.querySelector(sel); if (!b) return false; b.click(); return true; },
    bogen: (titel) => G.U.bogen.open({ titel, render: (b) => { b.textContent = 'Testbogen'; } }),
    use: () => G.use()?.id ?? null,
    pos: () => { const p = pc().heroPos; return { x: p.x, z: p.z, room: roomAt(p.x, p.z) }; },
    teleport: (id) => { const [x, z] = freeIn(id); pc().place(x, z); pc().step(0.05); return window.__game.pos(); },
    yaw: () => H.view.yaw,
    /** Pips Kopfmitte in Bildschirmkoordinaten (-1..1). */
    screen: () => { const p = pc().heroPos; v.set(p.x, 2.2, p.z).project(pc().camera); return { x: v.x, y: v.y }; },
    /** Liegt Pip im scharfen Band der Tilt-Shift-Linse? */
    scharf: () => { const p = pc().heroPos; return !!H.sharpAt(p.x, p.z); },
  };
}
