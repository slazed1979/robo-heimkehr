// Rätsel 3 in der Welt: Dampfventil + Klappe (Rohrgang West) → Batterie → Funke (Werkstatt) → Schneidbrenner;
// Laufplanke über dem Hüllenbruch mit Dampfstößen im Takt → festgeschweißte Hüllenplatte.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { createRhythmus } from './puzzles/rhythmus.js';
import { setupHelfer } from './helfer.js';
import { pickup } from '../world/items.js';
import { paintSteelPanel, paintPipes, LAYER } from '../world/prints.js';
import { C } from '../world/palette.js';
import { ROOMS } from '../world/layout.js';

export function setupRaetsel3(H, G, M) {
  const r = (id, i = 0) => ROOMS.filter((q) => q.id === id)[i];
  const bruch = r('bruch'), rw = r('rohr_west'), ws = r('werkstatt');
  // --- Ventil und Klappe im Rohrgang West
  const ventil = { x: M.klappeWest.x - 3, z: rw.z0 + 1.2 };
  H.popup(P2.shape.rect(1.4, 1.0), paintPipes, { x: ventil.x, z: rw.z0 + 0.35, yaw: 0 });
  const batterie = pickup(H, G, { id: 'batterie', x: M.klappeWest.x, z: rw.z0 + 1.7, sichtbar: false });
  G.I.add({ id: 'ventil:dampf', ...ventil, label: (S) => (S?.flag('dampf_aus') ? null : 'aktion.drehen'), use: (S) => { S.setFlag('dampf_aus'); G.U.melde('Zisch… der Dampf versiegt.'); } });
  G.I.add({ id: 'klappe:west', x: M.klappeWest.x, z: M.klappeWest.z + 1.3, label: () => (M.klappeWest.isOpen() ? null : 'aktion.oeffnen'),
    use: (S) => { if (!S.flag('dampf_aus')) return G.U.melde('Zu heiß – dahinter zischt Dampf. Irgendwo muss ein Ventil sein.'); M.klappeWest.open(); batterie.zeigen(); } });
  // --- Funke in der Werkstatt
  setupHelfer(H, G, { art: 'funke', x: ws.x0 + (ws.x1 - ws.x0) * 0.18, z: ws.z0 + (ws.z1 - ws.z0) * 0.72, yaw: 0.4, braucht: ['batterie'], onOk: (S) => S.give('brenner') });
  // --- Laufplanke über dem Bruch: von der Tür (Ost) nach Westen zur Hüllenplatte
  const zP = -12.5, x0 = bruch.x1 - 1.2, x1 = bruch.x0 + 3.2;
  const R = createRhythmus({ x0, x1 });
  H.walk.block((x, z) => x > bruch.x0 && x < bruch.x1 && z > bruch.z0 && z < bruch.z1 && Math.abs(z - zP) > 1.3 && x < x0 - 0.2);   // neben der Planke: Loch in der Hülle
  // gedruckte Planke (Holzbohlen) als flache Karten am Boden
  for (let s = 0; s < 4; s++) { const card = makeCard(P2.shape.rect(Math.abs(x1 - x0) / 4 - 0.1, 2.4), { paper: H.paper, thickness: 0.05, edgeWidth: 0.04, seed: 6400 + s, folds: [],
    paint: (P) => { P.fill('#a8794c'); P.felt(0.7); P.layer((g) => { for (let k = 0; k < 4; k++) g.fillRect(P.box.x0, P.box.y0 + P.box.h * (0.06 + k * 0.24), P.box.w, P.box.h * 0.18); }, '#c2915c', LAYER); } });
    card.rotation.x = -Math.PI / 2; card.position.set(R.mitte(s), 0.03, zP + 1.2); H.scene.add(card); }
  // Dampfdüsen: je Abschnitt eine Wolkenkarte, die bei einem Stoß hochklappt, und eine Warnlampe
  const duesen = [0, 1, 2, 3].map((s) => {
    const pivot = new THREE.Group(); pivot.position.set(R.mitte(s), 0, zP + 1.6); H.scene.add(pivot);
    const wolke = makeCard([[-1, 0], [1, 0], [1.2, 0.9], [0.6, 1.6], [0, 1.3], [-0.6, 1.7], [-1.2, 0.9]], { paper: H.paper, thickness: 0.05, edgeWidth: 0.04, seed: 6500 + s, folds: ['bottom'],
      paint: (P) => { P.fill('#d6d3e0'); P.felt(0.5); P.layer((g) => { for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(-0.5 + k * 0.5, 0.8 + (k % 2) * 0.3, 0.35, 0, 7); g.fill(); } }, '#eeebf4', LAYER); } });
    pivot.add(wolke);
    const lampe = makeCard(P2.shape.rect(0.35, 0.35), { paper: H.paper, thickness: 0.05, edgeWidth: 0.03, seed: 6600 + s, folds: [], paint: (P) => { P.fill(C.alarm); P.glow((g) => { g.fillStyle = '#fff'; g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h); }); } });
    lampe.position.set(R.mitte(s), 1.4, bruch.z0 + 0.4); H.scene.add(lampe);
    return { pivot, lampe, auf: 0 };
  });
  // Hüllenplatte: festgeschweißt am Westende
  const platte = makeCard(P2.shape.rect(1.6, 1.4), { paper: H.paper, thickness: 0.08, edgeWidth: 0.06, seed: 6700, folds: ['bottom'], paint: paintSteelPanel({ base: C.steel1, panels: 1, stripe: true }) });
  platte.position.set(x1 - 0.6, 0, zP); platte.rotation.y = Math.PI / 2; H.scene.add(platte);
  G.I.add({ id: 'platte:huelle', x: x1 - 0.6, z: zP, reach: 2.4, label: () => (platte.visible ? 'aktion.benutzen' : null), use: (S) => {
    if (!S.has('brenner')) return G.U.melde('Die Platte ist festgeschweißt. Mit einem Schneidbrenner ginge es.');
    platte.visible = false; S.give('huelle');
  } });
  // Takt: Düsen bewegen, Treffer schiebt zurück
  H.onStep((t, dt) => {
    const time = window.__papercraft?.time ?? t;
    for (const [s, d] of duesen.entries()) {
      const ziel = R.gefahr(s, time) ? 1 : 0; if (ziel && d.auf < 0.05 && Math.hypot((window.__papercraft?.heroPos.x ?? 99) - R.mitte(s), (window.__papercraft?.heroPos.z ?? 99) - zP) < 14) G.ton?.event('dampf'); d.auf += (ziel - d.auf) * (1 - Math.exp(-dt * 14));
      d.pivot.rotation.x = -Math.PI / 2 * (1 - d.auf);                 // flach → aufrecht (Papier klappt am Falz)
      d.lampe.visible = R.warnung(s, time) || R.gefahr(s, time);
    }
    const p = window.__papercraft?.heroPos; if (!p) return;
    const s = R.abschnittBei(p.x);
    if (s >= 0 && Math.abs(p.z - zP) < 1.4 && R.gefahr(s, time) && !G.S.has('huelle')) {
      window.__papercraft.place(x0 + 0.8, zP); G.U.melde('Pff! Der Dampf schubst dich zurück. Achte auf die Warnlampen.');
    }
  });
  return { R, zP, x0, x1 };
}
