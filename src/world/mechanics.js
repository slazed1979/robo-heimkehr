// Bewegliche Papier-Mechanik: Schott (zwei Flügel), Wartungsklappen, Tresor. Alles dreht sich um Falze (Spring).
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold, Spring } from 'papercraft/lib/paperkit-3d.js';
import { paintSteelPanel, paintLid, LAYER } from './prints.js';
import { C } from './palette.js';

const { shade } = P2;
const springs = [];
export function updateMechanics(dt) { for (const f of springs) f(dt); }

/** Schott: zwei Stahlflügel an den Seiten angeschlagen; geschlossen blockiert es das Laufen in seinem Spalt. */
export function blastDoor(H, { x, z, w, h = 3.2, onOpen }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.name = 'schott'; H.scene.add(g);
  const leaves = [-1, 1].map((s) => {
    const pivot = new THREE.Group(); pivot.position.set(s * w / 2, 0, 0); g.add(pivot);
    const leafW = w / 2 - 0.04;
    const card = makeCard(P2.shape.rect(leafW, h), { paper: H.paper, thickness: 0.08, edgeWidth: 0.06, seed: 700 + (s > 0 ? 1 : 0), folds: [],
      paint: (P) => { paintSteelPanel({ base: C.steel2, panels: 2, stripe: true })(P); const { box } = P;
        P.layer((gg) => { gg.fillRect(box.x0 + box.w * 0.15, box.y0 + box.h * 0.55, box.w * 0.7, box.h * 0.1); }, C.amber, LAYER); } });
    card.position.set(-s * leafW / 2, 0, 0); card.name = `schott ${s}`; pivot.add(card);
    return pivot;
  });
  const sp = new Spring({ hz: 0.9, zeta: 0.7 });
  let open = false;
  const block = (px, pz) => !open && Math.abs(pz - z) < 0.6 && Math.abs(px - x) < w / 2 + 0.1;
  H.walk.block(block);
  springs.push((dt) => { sp.step(dt); leaves.forEach((p, i) => { p.rotation.y = (i ? 1 : -1) * sp.x * 1.45; }); });
  const D = { group: g, x, z, isOpen: () => open, open() { if (open) return; open = true; sp.set(1); onOpen?.(); }, close() { open = false; sp.set(0); } };
  return D;
}

/** Wartungsklappe in einer Wand: Klappe an der Unterkante angeschlagen, klappt nach vorn herunter. */
export function hatch(H, { x, z, yaw = 0, w = 1.4, h = 1.2, y = 0.5, name = 'klappe', base = C.steel3 }) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; g.name = name; H.scene.add(g);
  const frame = makeCard(P2.shape.rect(w + 0.3, h + 0.3), { paper: H.paper, thickness: 0.06, edgeWidth: 0.05, seed: 760, folds: [],
    paint: (P) => { P.gradient(shade(C.steel4, 0.05), shade(C.steel4, -0.1), 0.5); P.felt(0.6); } });
  frame.position.set(0, -0.15, 0); frame.name = `${name} rahmen`; g.add(frame);
  const pivot = new THREE.Group(); pivot.position.set(0, 0, 0.1); g.add(pivot);
  const lid = makeCard(P2.shape.rect(w, h), { paper: H.paper, thickness: 0.06, edgeWidth: 0.05, seed: 761, folds: [], paint: paintSteelPanel({ base, panels: 1, stripe: true }) });
  lid.name = `${name} deckel`; pivot.add(lid);
  const sp = new Spring({ hz: 1.1, zeta: 0.45 });
  let open = false;
  springs.push((dt) => { sp.step(dt); pivot.rotation.x = sp.x * 1.5; });
  return { group: g, x, z, isOpen: () => open, open() { open = true; sp.set(1); }, close() { open = false; sp.set(0); } };
}

/** Tresor: Kasten mit Deckel, der hinten angeschlagen nach oben aufklappt. */
export function safe(H, { x, z, yaw = 0, s = 1.4 }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; g.name = 'tresor'; H.scene.add(g);
  const body = prismFold([[-s / 2, 0], [s / 2, 0], [s / 2, -s], [-s / 2, -s]], { h: s * 0.8, roof: 'none', paper: H.paper, seed: 780,
    paints: { wall: [paintSteelPanel({ base: C.steel3, panels: 1, stripe: true }), paintLid(C.steel3), paintLid(C.steel3), paintLid(C.steel3)] } });
  body.position.z = s / 2; g.add(body);
  body.traverse((o) => { if (o.isMesh && o.userData.card) o.userData.card.slot = 'tresor-koerper'; });
  const pivot = new THREE.Group(); pivot.position.set(0, s * 0.8 + 0.06, -s / 2); g.add(pivot);
  const lid = makeCard(P2.shape.rect(s + 0.1, s + 0.1), { paper: H.paper, thickness: 0.07, edgeWidth: 0.05, seed: 781, folds: [], paint: paintLid(C.steel2) });
  lid.rotation.x = Math.PI / 2; lid.position.set(0, 0, 0); lid.name = 'tresor deckel'; pivot.add(lid);   // liegt über dem Kasten (Richtung +z)
  const sp = new Spring({ hz: 1.0, zeta: 0.5 });
  let open = false;
  springs.push((dt) => { sp.step(dt); pivot.rotation.x = -sp.x * 1.9; });
  H.walk.solid(x, z, s * 0.75);
  return { group: g, x, z, isOpen: () => open, open() { open = true; sp.set(1); }, close() { open = false; sp.set(0); } };
}
