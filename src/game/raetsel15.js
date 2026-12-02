// Rätsel 1 (Reaktor → Antriebsdüse + Chip A) und Rätsel 5 (Sicherungen → Cockpitkuppel) in der Welt.
import { createKuehlung } from './puzzles/kuehlung.js';
import { createSicherung } from './puzzles/sicherung.js';
import { kuehlungBogen, sicherungBogen } from '../ui/raetsel.js';
import { pickup } from '../world/items.js';
import { ROOMS } from '../world/layout.js';

export function setupRaetsel15(H, G, M) {
  const r = (id, i = 0) => ROOMS.filter((q) => q.id === id)[i];
  const re2 = r('reaktor', 1), re = r('reaktor', 0), ro = r('rohr_ost');
  const K = createKuehlung(), Z = createSicherung();
  // Kühlung: Tafel an der Konsole im oberen Reaktorraum; Teile erscheinen am Reaktor
  const tafel = { x: re2.x0 + (re2.x1 - re2.x0) * 0.5, z: re2.z0 + (re2.z1 - re2.z0) * 0.35 + 1.2 };
  const antrieb = pickup(H, G, { id: 'antrieb', x: re.x0 + (re.x1 - re.x0) * 0.3 + 4.2, z: re.z0 + (re.z1 - re.z0) * 0.45 + 1.5, sichtbar: false });
  const chip1 = pickup(H, G, { id: 'chip1', x: re.x0 + (re.x1 - re.x0) * 0.3 + 4.2, z: re.z0 + (re.z1 - re.z0) * 0.45 - 1.5, sichtbar: false });
  const loeseK = () => { if (G.S.solve('kuehlung')) { antrieb.zeigen(); chip1.zeigen(); G.U.melde('Der Reaktor fährt herunter – die Halteklammern geben die Antriebsdüse frei.'); } };
  G.I.add({ id: 'tafel:kuehlung', ...tafel, label: (S) => (S?.solved('kuehlung') ? null : 'aktion.benutzen'), use: () => kuehlungBogen(G.U, K, loeseK) });
  // Sicherungen: Kasten an der Klappe im Rohrgang Ost; die Kuppel liegt hinter der Klappe
  const kasten = { x: M.klappeOst.x, z: M.klappeOst.z + 1.4 };
  const kuppel = pickup(H, G, { id: 'kuppel', x: M.klappeOst.x + 1.8, z: ro.z0 + 2.2, sichtbar: false });
  const loeseZ = () => { if (G.S.solve('sicherung')) { M.klappeOst.open(); kuppel.zeigen(); G.U.melde('Klack – die Wartungsklappe springt auf.'); } };
  G.I.add({ id: 'kasten:sicherung', ...kasten, label: (S) => (S?.solved('sicherung') ? null : 'aktion.benutzen'), use: () => sicherungBogen(G.U, Z, loeseZ) });
  return { K, Z, loeseK, loeseZ, tafel, kasten };
}
