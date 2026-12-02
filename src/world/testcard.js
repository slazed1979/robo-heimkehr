// ?test: ein paar Karten unter Endlicht und Linse, um das Material zu prüfen (Skill-Workflow Schritt 2).
import { prismFold } from 'papercraft/lib/paperkit-3d.js';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { paintSteelPanel, paintCrateSide, paintCrateLid } from './prints.js';
import { printSpaceAndDeck } from './space.js';

export function buildTestCard(H) {
  printSpaceAndDeck(H, { deck: [{ x0: -6, x1: 14, z0: -16, z1: 2 }] });
  H.popup(P2.shape.rect(9, 3.2), paintSteelPanel({ lamp: true }), { x: 3, z: -12, yaw: 0 });
  H.popup(P2.shape.rect(5, 3.2), paintSteelPanel({ panels: 2, stripe: false }), { x: -3.2, z: -9.5, yaw: Math.PI / 2 });
  const crate = (s, seed) => prismFold([[-s / 2, 0], [s / 2, 0], [s / 2, -s], [-s / 2, -s]], { h: s, roof: 'flat', paper: H.paper, seed,
    paints: { wall: paintCrateSide(), roof: paintCrateLid() } });
  H.popup(null, null, { node: crate(1.8, 3), height: 1.8, x: 7, z: -7, yaw: -0.4 });
  H.popup(null, null, { node: crate(1.3, 5), height: 1.3, x: 8.6, z: -6, yaw: 0.3 });
}
