// Lebendige Station (Skill-Gesetz 12): Dampf aus Rohren, Glutfunken am Bruch, treibende Papiertrümmer im All,
// eine kleine Wartungsdrohne, flackernde Lampen und pulsierendes Alarmrot auf der Brücke.
import * as THREE from 'three';
import { createLife } from 'papercraft/lib/paper-life.js';
import { ROOMS } from './layout.js';
import { C } from './palette.js';

export function buildLife(H) {
  const r = (id, i = 0) => ROOMS.filter((q) => q.id === id)[i];
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 77, wind: [0.3, -0.2], box: { w: 60, d: 50, h: 9 } });
  const re = r('reaktor'), br = r('bruch'), rw = r('rohr_west'), ro = r('rohr_ost');
  life.puffs({ at: [[re.x0 + 12, 1.0, re.z0 + 1], [rw.x0 + 6, 0.8, rw.z0 + 1], [ro.x0 + 8, 0.8, ro.z0 + 1], [br.x0 + 6, 0.6, br.z0 + 3], [br.x0 + 10, 0.4, br.z0 + 5]],
    perEmitter: 3, life: 4, rise: 0.35, size: [0.12, 0.3], colors: ['#c9c6d4', '#b7b4c6'], day: 1, night: 1 });
  life.motes({ count: 26, colors: [C.ember, '#ffcf7a'], size: [0.03, 0.05], speed: [0.3, 0.6], height: [0.2, 1.6], rise: 0.25, glow: 1.6, near: 7, day: 1, night: 1 });   // Glutfunken
  life.fallers({ count: 18, cut: 'leaf', colors: [C.steel1, C.steel2, '#d8d2c4'], size: [0.18, 0.3], fall: [0.05, 0.12], sway: 0.3, tumble: 0.6, land: 999, day: 1, night: 1 });   // treibende Trümmer
  life.flyers({ count: 2, colors: [C.pipTeal, C.steel1], size: 0.32, roam: 3, height: [0.9, 1.3], flap: 18, anchors: [[r('nord').x0 + 14, r('nord').z0 + 4], [r('lager').x0 + 6, r('lager').z0 + 4]], day: 1, night: 1 });   // Wartungsdrohnen
  life.setNight(0); life.reset(H.target);
  // Pulsierendes Alarmrot über der Brücke (praktisches Licht, kein Filter)
  const b = r('bruecke'), alarm = new THREE.PointLight(C.alarmGlow, 0, 26, 1.6);
  alarm.position.set((b.x0 + b.x1) / 2, 4.5, (b.z0 + b.z1) / 2); H.scene.add(alarm);
  let tt = 0;
  life.alarmStaerke = 0.4;                         // wächst mit der Unruhe (src/game/unruhe-welt.js)
  H.onStep((t, dt) => { life.update(dt, H.target); tt += dt; const k = life.alarmStaerke; alarm.intensity = (14 + 12 * Math.max(0, Math.sin(tt * (2.2 + k)))) * (0.5 + k); });
  H.onRestart(() => life.reset(H.target));
  return life;
}
