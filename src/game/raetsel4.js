// Rätsel 4 in der Welt: Symbole an vier Orten, Echo im Funkraum (Chips A+B → Reihenfolge), Konsole auf der Brücke → Tresor → Navigationskern.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createCode, SYMBOLE } from './puzzles/code.js';
import { setupHelfer } from './helfer.js';
import { pickup } from '../world/items.js';
import { codeBogen } from '../ui/raetsel.js';
import { C } from '../world/palette.js';
import { LAYER } from '../world/prints.js';
import { ROOMS } from '../world/layout.js';

// Symboltafeln: gedruckte Karten an Wänden (gleiche Formen wie im Bogen)
const SYMBOL_PAINT = {
  stern: (P, b) => P.layer((g) => { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? b.h * 0.15 : b.h * 0.34; g.lineTo((b.x0 + b.x1) / 2 + Math.cos(a) * rr, (b.y0 + b.y1) / 2 - Math.sin(a) * rr); } g.closePath(); g.fill(); }, C.amber, LAYER),
  welle: (P, b) => P.layer((g) => { const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(cx - b.w * 0.3 + k * b.w * 0.075, cy + Math.sin(k * 0.9) * b.h * 0.12, b.h * 0.07, 0, 7); g.fill(); } }, C.pipTeal, LAYER),
  zahnrad: (P, b) => P.layer((g) => { const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, rr = k % 2 ? b.h * 0.25 : b.h * 0.34; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); }, C.steel2, LAYER),
  dreieck: (P, b) => P.layer((g) => { const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; g.beginPath(); g.moveTo(cx, cy + b.h * 0.33); g.lineTo(cx + b.h * 0.33, cy - b.h * 0.28); g.lineTo(cx - b.h * 0.33, cy - b.h * 0.28); g.closePath(); g.fill(); }, C.alarm, LAYER),
};
const tafel = (sym) => (P) => { P.gradient(C.steel4, P2.shade(C.steel4, -0.15), 0.5); P.felt(0.6); P.layer((g) => g.fillRect(P.box.x0 + 0.1, P.box.y0 + 0.1, P.box.w - 0.2, P.box.h - 0.2), C.pipAccent, LAYER); SYMBOL_PAINT[sym](P, P.box); };

export function setupRaetsel4(H, G, M) {
  const r = (id, i = 0) => ROOMS.filter((q) => q.id === id)[i];
  // Symbole verteilt: Reaktor, Lager, Nordkorridor, Rohrgang Ost (an der Nordwand des Raums)
  for (const [sym, id, u] of [['stern', 'reaktor', 0.15], ['welle', 'lager', 0.35], ['zahnrad', 'nord', 0.45], ['dreieck', 'rohr_ost', 0.85]]) {
    const q = r(id); H.popup(P2.shape.rect(1.1, 1.1), tafel(sym), { x: q.x0 + (q.x1 - q.x0) * u, z: q.z0 + 0.36, yaw: 0 });
  }
  const f = r('funk');
  setupHelfer(H, G, { art: 'echo', x: f.x0 + (f.x1 - f.x0) * 0.68, z: f.z0 + (f.z1 - f.z0) * 0.52, yaw: -Math.PI / 2, braucht: ['chip1', 'chip2'], solid: 0 });
  const K = createCode();
  const nav = pickup(H, G, { id: 'navkern', x: M.tresor.x, z: M.tresor.z + 1.4, sichtbar: false });
  const loese = () => { if (G.S.solve('code')) { M.tresor.open(); nav.zeigen(); } };
  G.I.add({ id: 'konsole:code', x: M.tresor.x + 2.6, z: M.tresor.z + 0.6, reach: 2.4, label: (S) => (S?.solved('code') ? null : 'aktion.benutzen'), use: () => codeBogen(G.U, K, SYMBOLE.slice().sort(), loese) });
  return { K };
}
