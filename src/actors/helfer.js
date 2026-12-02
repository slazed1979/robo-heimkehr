// Helfer-Roboter als Papiermodelle: Brumm (Lastenroboter), Funke (Schweißroboter), Echo (schwebender Archivdroide).
// Eigene Silhouette und Leitfarbe je Helfer, gleiche Papierart wie Pip. Idle-Animation per update(dt).
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { C } from '../world/palette.js';
import { LAYER } from '../world/prints.js';

const { shade } = P2;
const GAP = 0.04;
const plain = (c, riv = false) => (P) => { P.gradient(shade(c, 0.08), shade(c, -0.1), 0.5); P.felt(0.8); if (riv) P.marks('rivet', { color: shade(c, -0.45), alpha: 0.55, size: 0.05, density: 0.35 }); P.innerShade(shade(c, -0.55), { alpha: 0.3, blurPx: 8 }); };
const face = (c, eyes = 2) => (P) => { const { box } = P; plain(c)(P);
  P.layer((g) => g.fillRect(box.x0 + box.w * 0.12, box.y0 + box.h * 0.25, box.w * 0.76, box.h * 0.55), C.steel4, LAYER);
  P.layer((g) => { for (let i = 0; i < eyes; i++) { const x = box.x0 + box.w * (eyes === 1 ? 0.5 : 0.32 + i * 0.36); g.beginPath(); g.arc(x, box.y0 + box.h * 0.55, box.h * 0.12, 0, 7); g.fill(); } }, '#9fe0d8', LAYER);
  P.glow((g) => { g.fillStyle = '#fff'; for (let i = 0; i < eyes; i++) { const x = box.x0 + box.w * (eyes === 1 ? 0.5 : 0.32 + i * 0.36); g.beginPath(); g.arc(x, box.y0 + box.h * 0.55, box.h * 0.1, 0, 7); g.fill(); } }); };
const rectFp = (w, d) => [[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]];
const ngon = (r, n) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r]);
let seed = 8000, slotN = 0;
function part(parent, fp, { h, x = 0, y = 0, z = 0, wall, roof, paper, name, center = false }) {
  const g = prismFold(fp, { h, roof: 'flat', paper, seed: seed++, center, paints: { wall, roof } });
  const id = `helfer-${slotN++}`; g.traverse((o) => { if (o.isMesh && o.userData.card) o.userData.card.slot = id; o.name = name; });
  g.position.set(x, y, z); parent.add(g); return g;
}

export function createHelfer(paper, art) {
  const root = new THREE.Group(); root.name = `helfer ${art}`;
  const body = new THREE.Group(); root.add(body);
  let t = 0, ok = false; const parts = {};
  if (art === 'brumm') {                                     // breit, rostrot, auf vier Rädern, zwei Gabeln vorn, ein Auge
    const R = '#b0603e';
    for (const [x, z] of [[-0.75, 0.55], [0.75, 0.55], [-0.75, -0.55], [0.75, -0.55]]) { const w = part(body, ngon(0.32, 10), { h: 0.22, x: x + Math.sign(x) * 0.12, y: 0.32, z, paper, center: true, name: 'brumm rad', wall: plain(C.steel4), roof: plain(C.steel3) }); w.rotation.z = Math.PI / 2; }
    parts.rumpf = part(body, rectFp(1.5, 1.6), { h: 1.1, y: 0.45, z: 0.8, paper, name: 'brumm rumpf', wall: [face(R, 1), plain(shade(R, -0.08), true), plain(R, true), plain(shade(R, -0.08), true)], roof: plain(C.amber) });
    for (const s of [-1, 1]) { const f = makeCard(P2.shape.rect(0.16, 0.9), { paper, thickness: 0.06, edgeWidth: 0.04, seed: seed++, folds: [], paint: plain(C.steel2, true) });
      f.rotation.x = -Math.PI / 2; f.position.set(s * 0.45, 0.55, 0.8 + GAP + 0.04); f.name = 'brumm gabel'; body.add(f); }
    parts.lampe = part(body, ngon(0.14, 8), { h: 0.16, y: 1.55 + GAP, paper, center: true, name: 'brumm lampe', wall: plain(C.amber), roof: plain(C.alarm) });
  } else if (art === 'funke') {                              // schmal, türkis, Schweißmaske, langer Arm mit Brenner
    part(body, rectFp(0.7, 0.6), { h: 0.25, y: 0, z: 0.3, paper, name: 'funke fuss', wall: plain(C.steel3), roof: plain(C.steel3) });
    parts.rumpf = part(body, rectFp(0.8, 0.6), { h: 1.2, y: 0.25 + GAP, z: 0.3, paper, name: 'funke rumpf', wall: [plain(C.pipTeal, true), plain(shade(C.pipTeal, -0.1)), plain(C.pipTeal), plain(shade(C.pipTeal, -0.1))], roof: plain(C.amber) });
    parts.kopf = new THREE.Group(); parts.kopf.position.set(0, 1.45 + 2 * GAP, 0); body.add(parts.kopf);
    part(parts.kopf, rectFp(0.75, 0.65), { h: 0.6, z: 0.33, paper, name: 'funke maske', wall: [face(C.steel2, 1), plain(C.steel3), plain(C.steel3), plain(C.steel3)], roof: plain(C.steel2) });
    parts.arm = new THREE.Group(); parts.arm.position.set(0.4 + GAP + 0.08, 1.2, 0); body.add(parts.arm);
    const a = makeCard(P2.shape.rect(0.14, 0.9), { paper, thickness: 0.06, edgeWidth: 0.04, seed: seed++, folds: [], paint: plain(C.steel2, true) }); a.position.set(0.08, -0.9, 0); a.name = 'funke arm'; parts.arm.add(a);
  } else {                                                   // echo: schwebende Kugelkamera (Achteck), zwei Antennen, ein großes Auge
    parts.kugel = new THREE.Group(); parts.kugel.position.y = 1.6; body.add(parts.kugel);
    part(parts.kugel, ngon(0.55, 8), { h: 0.8, y: -0.4, paper, center: true, name: 'echo kugel', wall: [face(C.pipAccent, 1), plain(C.pipAccent, true), plain(shade(C.pipAccent, -0.06)), plain(C.pipAccent, true), plain(shade(C.pipAccent, -0.06)), plain(C.pipAccent), plain(C.pipAccent, true), plain(shade(C.pipAccent, -0.06))], roof: plain(C.amber) });
    for (const s of [-1, 1]) { const an = makeCard(P2.shape.rect(0.05, 0.5), { paper, thickness: 0.04, edgeWidth: 0.03, seed: seed++, folds: [], paint: plain(C.amber) }); an.position.set(s * 0.25, 0.4 + GAP, 0); an.rotation.z = -s * 0.3; an.name = 'echo antenne'; parts.kugel.add(an); }
  }
  root.userData.zustand = (z) => { ok = z === 'ok'; };
  root.userData.update = (dt) => {
    t += dt;
    if (art === 'brumm') { body.rotation.z = ok ? Math.sin(t * 3) * 0.01 : 0.12; body.position.y = ok ? Math.abs(Math.sin(t * 6)) * 0.02 : 0; }
    if (art === 'funke') { parts.kopf.rotation.x = ok ? Math.sin(t * 1.3) * 0.05 : 0.4; parts.arm.rotation.x = ok ? -0.4 + Math.sin(t * 2) * 0.2 : 0.1; }
    if (art === 'echo') { parts.kugel.position.y = (ok ? 1.6 : 1.1) + Math.sin(t * 1.7) * (ok ? 0.12 : 0.03); parts.kugel.rotation.y = Math.sin(t * 0.6) * (ok ? 0.6 : 0.15); }
  };
  return root;
}
