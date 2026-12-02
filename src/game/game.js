// Verdrahtet Zustand, Interaktion und Eingabe mit der Welt.
import * as THREE from 'three';
import { createState } from './state.js';
import { createInteractions } from './interact.js';

export function createGame(H, pip) {
  const S = createState(), I = createInteractions();
  const dir = new THREE.Vector3();
  const ctx = () => {
    const p = H.walk && window.__papercraft ? window.__papercraft.heroPos : { x: 0, z: 0 };
    pip.getWorldDirection(dir);                        // Pips Gesicht zeigt entlang seiner lokalen +z
    return { x: p.x, z: p.z, heading: Math.atan2(dir.x, dir.z), H, S, I, pip };
  };
  const G = {
    S, I, ctx,
    blockiert: false,                                  // true, solange ein Papierbogen offen ist (Task 4)
    near() { const c = ctx(); return I.nearest(c.x, c.z, c.heading, S); },
    use() {
      if (G.blockiert) return null;
      const c = ctx(), e = I.nearest(c.x, c.z, c.heading, S);
      if (e) { pip.userData.greifen(); e.use(S, c); }
      return e;
    },
  };
  addEventListener('keydown', (e) => { if (e.code === 'KeyE' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) G.use(); });
  // Klick ins Bild = Benutzen. Der Harness würde sonst bei einem Klick die ganze Welt flach klappen (Vorlage):
  // in der Capture-Phase abfangen, bevor er ihn sieht.
  addEventListener('pointerdown', (e) => { if (e.target === H.renderer.domElement) { e.stopPropagation(); if (e.button === 0) G.use(); } }, true);
  return G;
}
