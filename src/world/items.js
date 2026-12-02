// Aufhebbare Dinge: kleines Papiermodell in der Welt + Eintrag im Interaktionsregister. Verschwinden beim Aufheben.
import { prismFold } from 'papercraft/lib/paperkit-3d.js';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { paintTank, paintLid } from './prints.js';
import { C } from './palette.js';

const FARBE = { antrieb: C.steel2, treibstoff: C.pipTeal, huelle: C.steel1, navkern: C.alarm, kuppel: '#8fc6cf', oelkanne: C.amber,
  batterie: C.pipTeal, brenner: C.alarm, chip1: C.amber, chip2: C.amber };
const GROESSE = { antrieb: [1.0, 0.8], treibstoff: [0.6, 1.0], huelle: [1.2, 0.25], navkern: [0.6, 0.6], kuppel: [0.9, 0.6], oelkanne: [0.45, 0.6], batterie: [0.5, 0.6], brenner: [0.4, 0.8], chip1: [0.4, 0.12], chip2: [0.4, 0.12] };
let seed = 5000;

export function pickup(H, G, { id, x, z, sichtbar = true }) {
  const [w, h] = GROESSE[id] ?? [0.5, 0.5], col = FARBE[id] ?? C.amber;
  const fp = id === 'kuppel' || id === 'navkern' ? Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * w / 2, Math.sin(i * Math.PI / 4) * w / 2]) : [[-w / 2, 0], [w / 2, 0], [w / 2, -w], [-w / 2, -w]];
  const node = prismFold(fp, { h, roof: 'flat', paper: H.paper, seed: seed++, center: true, paints: { wall: paintTank({ base: col, band: C.lamp }), roof: paintLid(P2.shade(col, 0.15)) } });
  const handle = H.popup(null, null, { node, height: h, x, z });
  handle.group.visible = sichtbar;
  const entry = { id: `ding:${id}`, x, z, reach: 2.2, label: () => (handle.group.visible ? 'aktion.nehmen' : null),
    use: (S) => { if (S.give(id)) { handle.group.visible = false; G.I.remove(entry.id); } } };
  G.I.add(entry);
  return { handle, zeigen() { handle.group.visible = true; }, entry };
}
