// Helfer in der Welt: Modell, Sprechen (Bitte → Hinweise gestuft → Lösung), Reparatur mit dem passenden Gegenstand.
import * as THREE from 'three';
import { createHelfer } from '../actors/helfer.js';
import { T } from '../content/texte.de.js';

/** art: 'brumm'|'funke'|'echo'; braucht: Liste von Items; onOk: (S) => void (Belohnung). */
export function setupHelfer(H, G, { art, x, z, yaw = 0, braucht, onOk, solid = 0.9 }) {
  const model = createHelfer(H.paper, art);
  const handle = H.popup(null, null, { node: model, height: 2, x, z, yaw, solid });
  H.onStep((t, dt) => model.userData.update(dt));
  const txt = T.helfer[art], flag = `${art}_ok`;
  let stufe = 0;
  const kopf = new THREE.Vector3(x, 2.8, z);
  const sag = (s) => G.U.say(txt.name, s, kopf);
  G.I.add({ id: `helfer:${art}`, x, z, reach: 2.8, label: () => 'aktion.sprechen', use: (S) => {
    if (S.flag(flag)) return sag(txt.fertig);
    if (braucht.every((i) => S.has(i))) { braucht.forEach((i) => S.take(i)); S.setFlag(flag); model.userData.zustand('ok'); sag(txt.danke); onOk?.(S); return; }
    if (stufe === 0) { stufe = 1; return sag(txt.bitte); }
    sag(txt.hinweis[Math.min(stufe - 1, 2)]); stufe = Math.min(stufe + 1, 3);
  } });
  return { model, handle };
}
