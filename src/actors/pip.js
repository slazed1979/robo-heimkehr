// Pip, die Spielfigur – 3D-Papiermodell nach der Vorlage des Nutzers (refs/pip-referenz.webp).
// Aufbau aus gefalteten Kartonkästen (prismFold), geschichteten Karten (Augen, Zahnrad, Schraubenschlüssel) und
// Ziehharmonika-Bälgen aus gestapelten Papierscheiben. Gesicht nach +z. Höhe ~3.6 Einheiten (Harness heroHeight).
// Animation: stride(walked, gait) vom Harness pro Bild (Laufen), update(dt) für Idle (Atmen, Blinzeln, Umschauen,
// federnde Antenne). Alles geglättet, kein Teil schneidet ein anderes (Abstände zwischen allen Teilen).
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold, Spring } from 'papercraft/lib/paperkit-3d.js';
import { C } from '../world/palette.js';
import { LAYER } from '../world/prints.js';

const { shade } = P2;
const D = P2.draw2;
const Y = C.pip, TEAL = C.pipTeal, CREAM = C.pipAccent, RED = C.pipRed, EYE = C.pipEye;
const T = 0.04;                                    // Kartonstärke der Figur
const GAP = 0.03;                                  // Luft zwischen Teilen: nichts schneidet sich

const rectFp = (w, d) => [[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]];
const ngon = (r, n, rot = 0) => Array.from({ length: n }, (_, i) => { const a = rot + (i / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });

// ---- Drucke ---------------------------------------------------------------------------------------------------------
const plain = (c, { rivets = false, wear = 0.5 } = {}) => (P) => {
  P.gradient(shade(c, 0.08), shade(c, -0.1), 0.5); P.felt(0.8);
  P.marks('dot', { color: shade(c, -0.3), alpha: 0.25 * wear, size: 0.03, density: 0.6 });
  if (rivets) P.marks('rivet', { color: shade(c, -0.4), alpha: 0.55, size: 0.05, density: 0.35 });
  P.innerShade(shade(c, -0.55), { alpha: 0.3, blurPx: 8 });
};
/** Zweifarbige Patchwork-Fläche (Senfgelb/Creme oder Türkis/Senfgelb) wie die geflickten Platten der Vorlage. */
const patch = (a, b, split = 0.55, vertical = true) => (P) => {
  const { box } = P;
  P.gradient(shade(a, 0.08), shade(a, -0.1), 0.5); P.felt(0.8);
  P.layer((g) => { if (vertical) g.fillRect(box.x0 + box.w * split, box.y0, box.w * (1 - split), box.h); else g.fillRect(box.x0, box.y0 + box.h * split, box.w, box.h * (1 - split)); }, b, { ...LAYER, rim: 0.4 });
  P.marks('rivet', { color: shade(a, -0.45), alpha: 0.5, size: 0.05, density: 0.3 });
  P.marks('dot', { color: shade(a, -0.3), alpha: 0.15, size: 0.03, density: 0.6 });
  P.innerShade(shade(a, -0.55), { alpha: 0.3, blurPx: 8 });
};
/** Kopf-Front: Creme/Senfgelb geteilt, Mund-Gitter aus drei Schlitzen, Nieten an den Ecken. */
const headFront = (P) => {
  const { box } = P;
  P.gradient(shade(CREAM, 0.06), shade(CREAM, -0.08), 0.5); P.felt(0.8);
  P.layer((g) => { g.beginPath(); g.moveTo(box.x0, box.y1); g.lineTo(box.x0 + box.w * 0.55, box.y1); g.lineTo(box.x0 + box.w * 0.42, box.y0 + box.h * 0.45); g.lineTo(box.x0, box.y0 + box.h * 0.35); g.closePath(); g.fill(); }, Y, { ...LAYER, rim: 0.5 });
  P.draw((g) => { g.fillStyle = shade(EYE, 0.1); const mw = box.w * 0.035, mh = box.h * 0.16, my = box.y0 + box.h * 0.1;
    for (let i = -1; i <= 1; i++) D.rect(g, box.x0 + box.w * 0.5 + i * box.w * 0.075 - mw / 2, my, mw, mh, mw / 2); });
  P.draw((g) => { g.fillStyle = shade(CREAM, -0.45); for (const [u, v] of [[0.06, 0.08], [0.94, 0.08], [0.06, 0.9], [0.94, 0.9]]) D.ell(g, box.x0 + box.w * u, box.y0 + box.h * v, 0.035, 0.035); });
  P.innerShade(shade(CREAM, -0.55), { alpha: 0.28, blurPx: 8 });
};
/** Brustplatte: Türkis mit Creme-Zahnrad, Tasche mit Schraubenschlüssel, roter Anhänger, Hosenträger-Laschen. */
const chestFront = (P) => {
  const { box } = P, cx = (box.x0 + box.x1) / 2;
  P.gradient(shade(CREAM, 0.04), shade(CREAM, -0.08), 0.5); P.felt(0.8);
  P.layer((g) => D.rect(g, box.x0 + box.w * 0.1, box.y0 + box.h * 0.08, box.w * 0.8, box.h * 0.72, 0.06), TEAL, { ...LAYER, rim: 0.5 });
  P.layer((g) => { g.fillRect(box.x0 + box.w * 0.16, box.y0 + box.h * 0.72, box.w * 0.1, box.h * 0.28); g.fillRect(box.x0 + box.w * 0.74, box.y0 + box.h * 0.72, box.w * 0.1, box.h * 0.28); }, Y, LAYER);
  P.layer((g) => {                                                    // Zahnrad
    const gx = box.x0 + box.w * 0.32, gy = box.y0 + box.h * 0.5, r = box.h * 0.15;
    g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, rr = i % 2 ? r : r * 1.3; g.lineTo(gx + Math.cos(a) * rr, gy + Math.sin(a) * rr); } g.closePath(); g.fill();
  }, CREAM, LAYER);
  P.layer((g) => D.ell(g, box.x0 + box.w * 0.32, box.y0 + box.h * 0.5, box.h * 0.055, box.h * 0.055), TEAL, { ...LAYER, depth: 0.5 });
  P.layer((g) => g.fillRect(box.x0 + box.w * 0.6, box.y0 + box.h * 0.58, box.w * 0.18, box.h * 0.12), RED, LAYER);   // Anhänger
  P.layer((g) => {                                                    // Schraubenschlüssel (ragt aus der Tasche)
    const wx = box.x0 + box.w * 0.66, wy = box.y0 + box.h * 0.3;
    g.fillRect(wx - 0.035, wy, 0.07, box.h * 0.26); D.ell(g, wx, wy + box.h * 0.29, 0.1, 0.09);
  }, shade(CREAM, -0.08), LAYER);
  P.layer((g) => D.rect(g, box.x0 + box.w * 0.54, box.y0 + box.h * 0.1, box.w * 0.26, box.h * 0.24, 0.03), Y, { ...LAYER, rim: 0.5 });   // Tasche
  P.marks('rivet', { color: shade(TEAL, -0.4), alpha: 0.5, size: 0.04, density: 0.25 });
  P.innerShade(shade(CREAM, -0.55), { alpha: 0.28, blurPx: 8 });
};
/** Stiefelseite: Senfgelb-Kappe, Türkis-Schaft, Creme-Profilsohle mit Zähnen. */
const bootSide = (P) => {
  const { box } = P;
  P.gradient(shade(TEAL, 0.06), shade(TEAL, -0.1), 0.5); P.felt(0.8);
  P.layer((g) => g.fillRect(box.x0, box.y0 + box.h * 0.25, box.w * 0.55, box.h * 0.55), Y, { ...LAYER, rim: 0.4 });
  P.layer((g) => { g.fillRect(box.x0, box.y0, box.w, box.h * 0.24); }, CREAM, LAYER);
  P.draw((g) => { g.fillStyle = shade(CREAM, -0.35); for (let x = box.x0 + 0.04; x < box.x1; x += 0.11) g.fillRect(x, box.y0 + box.h * 0.02, 0.05, box.h * 0.1); });
  P.layer((g) => D.ell(g, box.x0 + box.w * 0.78, box.y0 + box.h * 0.6, box.h * 0.13, box.h * 0.13), CREAM, LAYER);
  P.innerShade(shade(TEAL, -0.55), { alpha: 0.3, blurPx: 6 });
};

// ---- Bausteine ------------------------------------------------------------------------------------------------------
let seed = 900, karten = 0, PAPER = null, slotN = 0;
/** Ein gefalteter Kasten ist ein Teil: seine Wände treffen sich an Falzen und gelten nicht als Schnitt (cardClips slot). */
function oneSlot(g) { const id = `pip-${slotN++}`; g.traverse((o) => { if (o.isMesh && o.userData.card) o.userData.card.slot = id; }); return g; }
function box(parent, { w, d, h, x = 0, y = 0, z = 0, paints, name }) {
  const g = prismFold(rectFp(w, d), { paper: PAPER, h, roof: 'flat', thickness: T, edgeWidth: 0.03, seed: seed++, paints, print: { pxPerUnit: 96 } });
  g.position.set(x, y, z + d / 2);                   // Kasten mittig um (x, z)
  g.name = name; g.traverse((o) => { if (o.isMesh) o.name = name; });
  karten += 5; parent.add(oneSlot(g)); return g;
}
function card(parent, pts, paint, { x = 0, y = 0, z = 0, ry = 0, name, back = 'kraft' }) {
  const m = makeCard(pts, { paper: PAPER, paint, thickness: T, edgeWidth: 0.025, pxPerUnit: 120, seed: seed++, back, folds: [] });
  m.position.set(x, y, z); m.rotation.y = ry; m.name = name; karten++; parent.add(m); return m;
}
/** Ziehharmonika-Balg: n achteckige Papierscheiben übereinander; userData.setLength(l) verteilt sie neu. */
function bellows(parent, { r = 0.14, n = 5, length = 0.4, name }) {
  const g = new THREE.Group(); g.name = name; parent.add(g);
  const discs = [];
  for (let i = 0; i < n; i++) {
    const rr = i % 2 ? r * 0.82 : r;
    const p = prismFold(ngon(rr, 8, Math.PI / 8), { paper: PAPER, h: 0.035, roof: 'flat', thickness: 0.02, edgeWidth: 0.02, seed: seed++, center: true,
      paints: { wall: plain(i % 2 ? shade(CREAM, -0.1) : CREAM, { wear: 0.3 }), roof: plain(CREAM) }, print: { pxPerUnit: 80 } });
    p.name = `${name} ${i}`; p.traverse((o) => { if (o.isMesh) o.name = `${name} ${i}`; });
    g.add(oneSlot(p)); discs.push(p); karten += 2;
  }
  g.userData.setLength = (l) => discs.forEach((p, i) => { p.position.y = -((i + 0.5) / n) * l; });   // hängt nach unten
  g.userData.setLength(length);
  return g;
}
const eyeParts = (r) => [
  [ngon(r * 1.2, 20), (P) => { P.gradient(shade(CREAM, 0.05), shade(CREAM, -0.12), 0.3); P.felt(0.6); P.innerShade(shade(CREAM, -0.6), { alpha: 0.35, blurPx: 6 }); }],
  [ngon(r, 20), (P) => { P.gradient(shade(EYE, 0.15), shade(EYE, -0.15), 0.6); P.felt(0.4);
    P.layer((g) => D.ell(g, -r * 0.3, r * 0.32, r * 0.24, r * 0.22), '#f4efe6', { ...LAYER, shadow: 0.2 });
    P.layer((g) => D.ell(g, r * 0.25, -r * 0.3, r * 0.1, r * 0.09), '#cfc8c0', { ...LAYER, shadow: 0.1 }); }],
];

// ---- Pip ------------------------------------------------------------------------------------------------------------
/** paper: H.paper (Papiertexturen des Harness). */
export function createPip(paper) {
  seed = 900; karten = 0; PAPER = paper;
  const root = new THREE.Group(); root.name = 'pip';
  const body = new THREE.Group(); body.name = 'pip body'; root.add(body);

  // Beine: Hüftgelenk (Gruppe) → Balg → Stiefel. Hüften seitlich auseinander, damit Stiefel sich nie berühren.
  const HIP_Y = 1.18, HIP_X = 0.3;
  const legs = [-1, 1].map((s, i) => {
    const hip = new THREE.Group(); hip.position.set(s * HIP_X, HIP_Y, 0); hip.name = `hip ${i}`; body.add(hip);
    const b = bellows(hip, { r: 0.15, n: 6, length: 0.56, name: `leg bellows ${i}` });
    const foot = new THREE.Group(); foot.position.y = -0.62; hip.add(foot);
    box(foot, { w: 0.42, d: 0.68, h: 0.4, y: -0.56, z: 0.08, name: `boot ${i}`, paints: { wall: [patch(Y, TEAL, 0.5, false), bootSide, plain(TEAL), bootSide], roof: plain(Y) } });
    box(foot, { w: 0.34, d: 0.34, h: 0.17, y: -0.14, z: -0.02, name: `ankle ${i}`, paints: { wall: patch(TEAL, Y, 0.78), roof: plain(TEAL) } });   // türkise Knöchelmanschette
    box(foot, { w: 0.42, d: 0.2, h: 0.24, y: -0.56, z: 0.42 + 2 * GAP + 0.1, name: `toe cap ${i}`, paints: { wall: [patch(Y, CREAM, 0.18, false), plain(Y), plain(Y), plain(Y)], roof: plain(Y) } });   // senfgelbe Stiefelkappe
    return { hip, bellows: b, foot };
  });

  // Hüfte / Shorts (Creme) und Rumpf
  const torso = new THREE.Group(); torso.name = 'torso'; body.add(torso);
  box(torso, { w: 0.86, d: 0.56, h: 0.3, y: 1.22, name: 'hips', paints: { wall: [patch(CREAM, TEAL, 0.65, false), plain(CREAM), plain(CREAM), plain(CREAM)], roof: plain(CREAM) } });
  const chest = box(torso, { w: 1.0, d: 0.62, h: 0.86, y: 1.56, name: 'chest', paints: { wall: [chestFront, patch(TEAL, Y, 0.6), plain(TEAL, { rivets: true }), patch(TEAL, Y, 0.4)], roof: plain(Y) } });
  // Rucksack (Ansicht oben/seitlich): groß und flach, Creme-Deckel mit 4 Nieten, türkise Seitentaschen, Riemen
  box(torso, { w: 0.86, d: 0.3, h: 0.72, y: 1.58, z: -0.31 - 2.5 * GAP - 0.15, name: 'backpack', paints: { wall: [plain(TEAL), patch(Y, CREAM, 0.5), patch(CREAM, Y, 0.62, false), patch(Y, CREAM, 0.5)], roof: plain(CREAM, { rivets: true }) } });
  for (const [k, s] of [[0, -1], [1, 1]]) box(torso, { w: 0.08, d: 0.24, h: 0.42, x: s * (0.43 + 2.5 * GAP + 0.04), y: 1.66, z: -0.31 - 2.5 * GAP - 0.15, name: `backpack pocket ${k}`, paints: { wall: plain(TEAL, { rivets: true }), roof: plain(Y) } });
  for (const [k, s] of [[0, -1], [1, 1]]) card(torso, P2.shape.rect(0.1, 0.24), plain(Y, { rivets: true }), { x: s * 0.3, y: 2.42 + GAP, z: -0.2, ry: 0, name: `backpack strap ${k}` });
  // Platten-Rock (Ansicht vorne): drei Creme-Platten vor der Hüfte
  for (let k = 0; k < 3; k++) card(torso, [[-0.15, 0], [0.15, 0], [0.13, -0.3], [-0.13, -0.3]].map(([x, y]) => [x, y]), patch(CREAM, shade(CREAM, -0.08), 0.5, false),
    { x: (k - 1) * 0.31, y: 1.54, z: 0.31 + GAP + T, name: `skirt plate ${k}` });

  // Arme: Schulterpolster (fest) + Schultergelenk → Balg → Manschette → Hand
  const arms = [-1, 1].map((s, i) => {
    box(torso, { w: 0.34, d: 0.5, h: 0.26, x: s * 0.78, y: 2.2, name: `shoulder pad ${i}`, paints: { wall: patch(Y, CREAM, 0.7, false), roof: plain(Y) } });
    const sh = new THREE.Group(); sh.position.set(s * 0.78, 2.16, 0); sh.name = `shoulder ${i}`; torso.add(sh);
    const b = bellows(sh, { r: 0.12, n: 5, length: 0.42, name: `arm bellows ${i}` });
    const fore = new THREE.Group(); fore.position.y = -0.48; sh.add(fore);
    box(fore, { w: 0.32, d: 0.32, h: 0.3, y: -0.3, name: `cuff ${i}`, paints: { wall: [patch(TEAL, CREAM, 0.7, false), plain(TEAL, { rivets: true }), plain(TEAL), plain(TEAL)], roof: plain(TEAL) } });
    // Hand: Handteller + drei gegliederte Finger (zwei Glieder, leicht gekrümmt) + Daumen (Ansicht vorne)
    const hand = new THREE.Group(); hand.position.set(0, -0.3 - 2 * GAP, 0.0); hand.rotation.y = s * 0.35; hand.name = `hand ${i}`; fore.add(hand);
    card(hand, P2.shape.rect(0.3, 0.22), plain(CREAM, { rivets: true }), { y: -0.22, name: `palm ${i}`, back: 'mirror' });
    const fingers = [];
    for (let f = 0; f < 3; f++) {
      const fg = new THREE.Group(); fg.position.set(-0.1 + f * 0.1, -0.22 - GAP, 0); hand.add(fg);
      card(fg, P2.shape.rect(0.075, 0.12), plain(shade(CREAM, -0.05)), { y: -0.1, z: T + GAP, name: `finger ${i} ${f}` });
      const tipG = new THREE.Group(); tipG.position.set(0, -0.12 - GAP, 2 * (T + GAP)); tipG.rotation.x = 0.35; fg.add(tipG);
      card(tipG, P2.shape.rect(0.07, 0.1), plain(shade(CREAM, -0.1)), { y: -0.08, name: `finger ${i} ${f} tip` });
      fingers.push({ fg, tipG });
    }
    const thumb = new THREE.Group(); thumb.position.set(-s * 0.17, -0.12, 4 * (T + GAP)); thumb.rotation.z = s * 0.5; hand.add(thumb);
    card(thumb, P2.shape.rect(0.07, 0.12), plain(shade(CREAM, -0.04)), { y: -0.12, name: `thumb ${i}` });
    return { sh, bellows: b, fore, s, fingers };
  });

  // Hals (Balg) und Kopf
  const neck = new THREE.Group(); neck.position.y = 2.66; neck.name = 'neck'; torso.add(neck);
  const neckB = bellows(neck, { r: 0.16, n: 3, length: 0.2, name: 'neck bellows' });
  neckB.position.y = 0.2;
  const head = new THREE.Group(); head.position.y = 0.2; head.name = 'head'; neck.add(head);
  const HW = 1.42, HD = 0.95, HH = 1.02;
  box(head, { w: HW, d: HD, h: HH, y: 0.02, name: 'head', paints: { wall: [headFront, patch(TEAL, Y, 0.35), patch(Y, CREAM, 0.6), patch(TEAL, Y, 0.65)], roof: patch(CREAM, Y, 0.5) } });
  const frontZ = HD / 2 + GAP;
  const eyes = [-1, 1].map((s, i) => {
    const e = new THREE.Group(); e.position.set(s * 0.32, 0.02 + HH * 0.56, frontZ); e.name = `eye ${i}`; head.add(e);
    const [ring, lens] = eyeParts(0.2);
    card(e, ring[0], ring[1], { z: T / 2, name: `eye ring ${i}` });
    card(e, lens[0], lens[1], { z: T * 1.5 + GAP, name: `eye lens ${i}` });
    const lid = card(e, P2.shape.rect(0.52, 0.26), plain(Y), { y: 0.0, z: T * 2.5 + GAP * 2, name: `eye lid ${i}` });   // Lid klappt zum Blinzeln herunter
    lid.geometry.translate(0, 0, 0); lid.position.y = 0.2; lid.userData.open = 0.2; lid.userData.closed = -0.1; lid.visible = false;
    return { e, lid };
  });
  const earMounts = [-1, 1].map((s) => {                              // Ohr-Scheiben: Senfgelb, grauer Ring, Creme-Mitte
    const mount = new THREE.Group(); mount.position.set(s * (HW / 2 + GAP), 0.02 + HH * 0.5, -0.05); mount.name = `ear mount ${i(s)}`; head.add(mount);
    const ear = prismFold(ngon(0.2, 10), { paper: PAPER, h: 0.12, roof: 'flat', thickness: T, edgeWidth: 0.03, seed: seed++, center: true, paints: { wall: plain(Y), roof: patch(Y, '#7a7470', 0.5) } });
    ear.rotation.z = -s * Math.PI / 2; ear.name = `ear ${i(s)}`; mount.add(oneSlot(ear)); karten += 2;
    return mount;
  });
  // Antenne (Ansicht seitlich/vorne): sitzt auf der RECHTEN Ohrscheibe, steigt mit Knick nach oben, rote Kugel
  const ant = new THREE.Group(); ant.position.set(0.12 + 0.08 + 3 * GAP, 0.12, 0); ant.name = 'antenna'; earMounts[1].add(ant);
  box(ant, { w: 0.16, d: 0.16, h: 0.08, name: 'antenna base', paints: { wall: plain(CREAM), roof: plain(CREAM) } });
  const stalk = new THREE.Group(); stalk.position.y = 0.08 + GAP; ant.add(stalk);
  card(stalk, P2.shape.rect(0.06, 0.3), plain(Y), { y: 0, name: 'antenna stalk' });
  const tip = new THREE.Group(); tip.position.set(0, 0.3, T + GAP); tip.rotation.z = -0.5; stalk.add(tip);
  card(tip, P2.shape.rect(0.06, 0.26), plain(Y), { name: 'antenna tip' });
  const ball = prismFold(ngon(0.1, 8), { paper: PAPER, h: 0.16, roof: 'flat', thickness: 0.02, edgeWidth: 0.02, seed: seed++, center: true, paints: { wall: plain(RED, { wear: 0.2 }), roof: plain(shade(RED, 0.1)) } });
  ball.position.y = 0.26; ball.name = 'antenna ball'; tip.add(oneSlot(ball)); karten += 2;

  // ---- Animation -------------------------------------------------------------------------------------------------
  const antSpring = new Spring({ hz: 2.4, zeta: 0.18 });            // weich, schwingt nach
  let t = 0, blinkIn = 2.5, blink = 0, lookIn = 4, lookGoal = 0, look = 0, gaitS = 0, lastBob = 0;
  const legLen = 0.56, stepLen = 1.25;

  /** Vom Harness pro Bild: walked = gelaufene Strecke, gait 0 (steht) .. 1 (läuft). */
  root.userData.stride = (walked, gait) => {
    gaitS = gait;
    const ph = (walked / stepLen) * Math.PI;
    for (const [i, L] of legs.entries()) {
      const p = ph + i * Math.PI, sw = Math.sin(p) * 0.5 * gait;   // Bein schwingt vor/zurück
      L.hip.rotation.x = -sw;
      const lift = Math.max(0, Math.cos(p)) * gait;                // Schwungbein: Balg staucht (Fuß hebt sich)
      L.bellows.userData.setLength(legLen * (1 - 0.28 * lift));
      L.foot.position.y = -0.62 + 0.62 * 0.28 * lift;
      L.foot.rotation.x = sw * 0.35;                                // Stiefel rollt ab
    }
    for (const A of arms) {                                         // Arme gegengleich, leicht nach außen
      const p = ph + (A.s > 0 ? 0 : Math.PI), sw = Math.sin(p) * 0.45 * gait;
      A.sh.rotation.x = sw; A.sh.rotation.z = A.s * (0.08 + 0.04 * gait);
      A.fore.rotation.x = -Math.max(0, sw) * 0.5;                   // Unterarm winkelt beim Vorschwingen an
    }
    const bob = Math.abs(Math.sin(ph)) * 0.06 * gait;                // Körper wippt pro Schritt
    torso.position.y = bob; torso.rotation.z = Math.sin(ph) * 0.03 * gait;
    lastBob = bob;
  };

  /** Idle-Leben, pro Bild (dt in Sekunden, fester Zeitschritt). */
  root.userData.update = (dt) => {
    t += dt;
    // Atmen: Rumpf hebt sich minimal, Halsbalg streckt sich
    const breath = Math.sin(t * 1.6) * 0.012 * (1 - gaitS);
    neckB.userData.setLength(0.2 + breath * 2); head.position.y = 0.2 + breath * 2;
    // Blinzeln alle 2.5–5 s
    blinkIn -= dt; if (blinkIn <= 0) { blink = 0.18; blinkIn = 2.5 + ((t * 7.13) % 2.5); }
    if (blink > 0) blink -= dt;
    const closed = blink > 0;
    for (const E of eyes) { E.lid.visible = closed; E.lid.position.y = closed ? -0.0 : 0.2; }
    // Umschauen im Stand: Kopf dreht sich langsam zu einem Ziel, beim Laufen geradeaus
    lookIn -= dt; if (lookIn <= 0) { lookGoal = gaitS > 0.2 ? 0 : [0, 0.45, -0.4, 0.2, 0][Math.floor(t) % 5]; lookIn = 2 + ((t * 3.7) % 3); }
    if (gaitS > 0.2) lookGoal = 0;
    look += (lookGoal - look) * (1 - Math.exp(-dt * 3));
    head.rotation.y = look;
    head.rotation.x = -lastBob * 0.8;                                // leichtes Nicken im Schritt
    // Antenne federt der Kopfbewegung nach
    antSpring.set(-look * 0.6 - lastBob * 4);
    antSpring.step(dt);
    stalk.rotation.z = antSpring.x * 0.5; stalk.rotation.x = Math.sin(t * 2.1) * 0.05 + lastBob * 1.5;
  };
  // Greifen (Benutzen mit E): rechter Arm streckt sich nach vorn, Finger krümmen sich. t 0..1..0 über 0.35 s.
  let greif = 0, greifT = -1;
  root.userData.greifen = () => { greifT = 0; };
  const updIdle = root.userData.update;
  root.userData.update = (dt) => {
    updIdle(dt);
    if (greifT >= 0) { greifT += dt; greif = Math.sin(Math.min(1, greifT / 0.35) * Math.PI); if (greifT >= 0.35) { greifT = -1; greif = 0; } }
    const A = arms[1];
    if (greif > 0) { A.sh.rotation.x = -1.1 * greif; A.fore.rotation.x = -0.3 * greif; }
    for (const F of A.fingers) F.tipG.rotation.x = 0.35 + 0.6 * greif;
  };
  root.userData.greift = () => greif;
  root.userData.stride(0, 0);
  root.userData.karten = karten;
  return root;
}
function i(s) { return s < 0 ? 0 : 1; }
