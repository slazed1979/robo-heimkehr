// Hangar: Schiff, Einsetzen der Teile, Bereit-Zustand (Finale folgt in Plan 3).
import { buildSchiff } from '../world/schiff.js';
import { ROOMS } from '../world/layout.js';
import { PARTS } from './state.js';
import { T } from '../content/texte.de.js';

export function setupHangar(H, G) {
  const h = ROOMS.find((r) => r.id === 'hangar');
  const schiff = buildSchiff(H, { x: (h.x0 + h.x1) / 2, z: (h.z0 + h.z1) / 2 - 1 });
  H.onStep((t, dt) => schiff.update(dt));
  for (const p of PARTS) {
    const [sx, sz] = schiff.standort(p);
    G.I.add({ id: `halter:${p}`, x: sx, z: sz, reach: 2.4, label: (S) => (S?.has(p) ? 'aktion.einsetzen' : null),
      use: (S) => { if (S.install(p)) { schiff.einsetzen(p); G.U.melde(`${T.teile[p]} eingesetzt (${S.installed().size}/5)`); if (S.ready()) G.U.melde(T['ziel.bereit']); } } });
  }
  return { schiff };
}
