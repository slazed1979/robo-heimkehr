// Das Schiff im Hangar: Gerüst aus gefalteten Kästen und Spanten-Karten, fünf Halterungen. Ein eingesetztes Teil
// klappt am Falz an seinen Platz (Feder mit Überschwingen), so wie Papier sich aufrichtet.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold, Spring } from 'papercraft/lib/paperkit-3d.js';
import { paintSteelPanel, paintLid, paintTank, LAYER } from './prints.js';
import { C } from './palette.js';
import { PARTS } from '../game/state.js';

const { shade } = P2;
const rectFp = (w, d) => [[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]];
const ngon = (r, n) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2 + Math.PI / n) * r, Math.sin((i / n) * Math.PI * 2 + Math.PI / n) * r]);
let slotN = 0;
const slot = (g) => { const id = `schiff-${slotN++}`; g.traverse((o) => { if (o.isMesh && o.userData.card) o.userData.card.slot = id; }); return g; };
/** Rumpfseite: senfgelber Streifen, Bullaugen, Nieten – Pips Farben, damit es sein Schiff ist. */
const rumpfSeite = (P) => { const { box } = P; P.gradient(shade(C.steel1, 0.06), shade(C.steel1, -0.1), 0.5); P.felt(0.7);
  P.layer((g) => g.fillRect(box.x0, box.y0 + box.h * 0.38, box.w, box.h * 0.22), C.pip, { ...LAYER, rim: 0.5 });
  P.layer((g) => { for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(box.x0 + box.w * (0.25 + k * 0.25), box.y0 + box.h * 0.75, box.h * 0.1, 0, 7); g.fill(); } }, C.steel4, LAYER);
  P.layer((g) => { for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(box.x0 + box.w * (0.25 + k * 0.25), box.y0 + box.h * 0.75, box.h * 0.065, 0, 7); g.fill(); } }, '#8fc6cf', LAYER);
  P.marks('rivet', { color: shade(C.steel1, -0.45), alpha: 0.55, size: 0.04, density: 0.3 }); P.innerShade(shade(C.steel1, -0.6), { alpha: 0.3, blurPx: 8 }); };
const umriss = (P) => { P.fill(shade(C.steel4, -0.05)); P.felt(0.5); P.layer((g) => { g.setLineDash?.([0.2, 0.15]); g.strokeStyle = C.pipAccent; g.lineWidth = 0.08; g.strokeRect(P.box.x0 + 0.12, P.box.y0 + 0.12, P.box.w - 0.24, P.box.h - 0.24); }, C.pipAccent, LAYER); };

/** Baut das Schiff mit Bug nach Norden (-z) um (x, z). Gibt Halterungen und einsetzen(part) zurück. */
export function buildSchiff(H, { x, z }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.name = 'schiff'; H.scene.add(g);
  const paper = H.paper;
  // Rumpf: langer Kasten, Bug als Prisma, Spanten als Karten, Landebeine
  const rumpf = slot(prismFold(rectFp(3.2, 7), { h: 1.8, roof: 'flat', paper, seed: 9100, paints: { wall: [paintSteelPanel({ base: C.steel1, panels: 2 }), rumpfSeite, paintSteelPanel({ base: C.steel1, panels: 2 }), rumpfSeite], roof: paintLid(C.steel1) } }));
  rumpf.position.set(0, 0.6, 3.5); g.add(rumpf);
  const bug = slot(prismFold([[-1.6, 0], [1.6, 0], [0, -2.2]], { h: 1.6, roof: 'flat', paper, seed: 9101, paints: { wall: paintSteelPanel({ base: C.steel2, panels: 1, stripe: false }), roof: paintLid(C.steel2) } }));
  bug.position.set(0, 0.6, -3.5 - 0.18); g.add(bug);
  for (const [bx, bz] of [[-1.3, 2.6], [1.3, 2.6], [-1.3, -2.4], [1.3, -2.4]]) { const b = slot(prismFold(rectFp(0.3, 0.3), { h: 0.46, roof: 'flat', paper, seed: 9110, paints: { wall: paintTank({ band: C.amber }), roof: paintLid() } })); b.position.set(bx, 0, bz + 0.15); g.add(b); }
  // Flossen (Karten) und Triebwerksdüsen (Achteck-Prismen) am Heck
  for (const sx of [-1, 1]) { const f = makeCard([[0, 0], [1.6, 0], [1.0, 1.6], [0, 1.0]], { paper, thickness: 0.08, edgeWidth: 0.06, seed: 9120 + sx, folds: [],
    paint: (P) => { P.fill(C.pip); P.felt(0.7); P.layer((g) => g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h * 0.25), C.pipTeal, LAYER); } });
    f.rotation.y = sx > 0 ? 0 : Math.PI; f.position.set(sx * (1.6 + 0.12), 0.9, 2.2); f.rotation.y += sx * Math.PI / 2 * 0; f.scale.x = 1; f.name = 'flosse';
    const piv = new THREE.Group(); piv.position.set(sx * (1.6 + 0.12), 0.9, 2.8); piv.rotation.y = sx * -Math.PI / 2; piv.add(f); f.position.set(0, 0, 0); f.rotation.set(0, 0, 0); g.add(piv); }
  for (const sx of [-1.25, 1.25]) { const d = slot(prismFold(ngon(0.3, 8), { h: 0.5, roof: 'flat', paper, seed: 9130, center: true, paints: { wall: paintTank({ base: C.steel3, band: C.alarm }), roof: paintLid(C.steel4) } }));
    d.rotation.x = Math.PI / 2; d.position.set(sx, 0.4, 3.5 + 0.2 + 0.55); g.add(d); }
  // Halterungen: Umriss-Karten am Rumpf, an denen das Teil anklappt
  const POS = {
    antrieb: { at: [0, 1.5, 3.5 + 0.2], rot: [0, 0, 0], w: 2.2, h: 1.4, build: () => prismFold(ngon(0.8, 8), { h: 1.2, roof: 'flat', paper, seed: 9200, center: true, paints: { wall: paintTank({ base: C.steel2, band: C.amber }), roof: paintLid(C.amber) } }), off: [0, -0.7, 0.75] },
    treibstoff: { at: [-1.6 - 0.2, 1.5, 0.6], rot: [0, -Math.PI / 2, 0], w: 1.8, h: 1.2, build: () => prismFold(rectFp(1.4, 0.6), { h: 1.0, roof: 'flat', paper, seed: 9201, paints: { wall: paintTank({ base: C.pipTeal, band: C.lamp }), roof: paintLid(C.pipTeal) } }), off: [0, -0.5, 0.65] },
    huelle: { at: [1.6 + 0.2, 1.5, 0.6], rot: [0, Math.PI / 2, 0], w: 2.0, h: 1.4, build: () => makeCard(P2.shape.rect(1.8, 1.2), { paper, thickness: 0.08, edgeWidth: 0.06, seed: 9202, folds: ['bottom'], paint: paintSteelPanel({ base: C.steel1, panels: 1 }) }), off: [0, -0.6, 0.1] },
    navkern: { oben: true, at: [0, 2.4 + 0.06, -1.2], rot: [0, 0, 0], w: 1.2, h: 1.2, build: () => prismFold(ngon(0.45, 10), { h: 0.5, roof: 'flat', paper, seed: 9203, center: true, paints: { wall: paintTank({ base: C.alarm, band: C.pipAccent }), roof: paintLid(C.alarm) } }), off: [0, 0, 0.05] },
    kuppel: { oben: true, at: [0, 2.4 + 0.06, 1.8], rot: [0, 0, 0], w: 1.8, h: 1.8, build: () => prismFold(ngon(0.75, 10), { h: 0.6, roof: 'flat', paper, seed: 9204, center: true, paints: { wall: paintTank({ base: '#8fc6cf', band: C.steel3 }), roof: paintLid('#b5dde3') } }), off: [0, 0, 0.05] },
  };
  const teile = {};
  for (const p of PARTS) {
    const d = POS[p], halter = new THREE.Group(); halter.position.set(...d.at); halter.rotation.set(...d.rot); g.add(halter);
    const u = makeCard(P2.shape.rect(d.w, d.h), { paper, thickness: 0.04, edgeWidth: 0.03, seed: 9300 + PARTS.indexOf(p), folds: [], paint: umriss });
    u.name = `halter ${p}`; halter.add(u);
    let pivot, node = slot(d.build());
    if (d.oben) {                                               // Dachteil: Umriss liegt flach auf dem Dach, Teil richtet sich auf
      u.rotation.x = -Math.PI / 2; u.position.set(0, 0, d.h / 2);
      pivot = new THREE.Group(); pivot.position.set(0, 0.08, d.h / 2 - 0.05); halter.add(pivot);
      node.position.set(0, 0, -d.h / 2 + 0.05); pivot.add(node);
    } else {                                                    // Seitenteil: Umriss am Rumpf, Teil klappt an der Unterkante an
      u.position.set(0, -d.h / 2, 0);
      pivot = new THREE.Group(); pivot.position.set(0, -d.h / 2, 0.14); halter.add(pivot);
      node.position.set(...d.off); node.position.y += d.h / 2; pivot.add(node);
    }
    node.visible = false; pivot.rotation.x = -Math.PI / 2;
    teile[p] = { node, pivot, sp: new Spring({ hz: 1.6, zeta: 0.35 }) };
  }
  // Rumpf ist fest: Laufsperre als Kreise entlang der Mittellinie
  for (let k = -4; k <= 4; k += 2) H.walk.solid(x, z + k, 2.0);
  const S = {
    group: g, x, z,
    /** Weltposition, von der aus man an Halterung p arbeitet (frei begehbar neben dem Rumpf). */
    standort: (p) => ({ antrieb: [x, z + 7.6], treibstoff: [x - 3.6, z + 0.6], huelle: [x + 3.6, z + 0.6], navkern: [x - 3.4, z - 1.6], kuppel: [x + 3.4, z + 2.2] }[p]),
    einsetzen(p) { const t = teile[p]; t.node.visible = true; t.sp.reset(0); t.sp.set(1); },
    update(dt) { for (const t of Object.values(teile)) if (t.node.visible) { t.sp.step(dt); t.pivot.rotation.x = -Math.PI / 2 * (1 - t.sp.x); } },
  };
  return S;
}
