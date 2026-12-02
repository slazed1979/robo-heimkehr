import { createHarness, MOODS } from 'papercraft/harness.js';
import { T } from './content/texte.de.js';
import { buildTestCard } from './world/testcard.js';
import { C } from './world/palette.js';
import { buildStation } from './world/station.js';
import { START, onFloor, roomAt } from './world/layout.js';
import { createPip } from './actors/pip.js';
import { installInput } from './game/input.js';
import { installDebug } from './game/debug.js';
import { createGame } from './game/game.js';
import { createUI } from './ui/ui.js';
import { blastDoor, hatch, safe, updateMechanics } from './world/mechanics.js';
import { cardClips } from 'papercraft/lib/paperkit-3d.js';
import { DOORS, ROOMS } from './world/layout.js';
import { setupRaetsel15 } from './game/raetsel15.js';
import { setupRaetsel2 } from './game/raetsel2.js';
import { setupRaetsel3 } from './game/raetsel3.js';
import { setupRaetsel4 } from './game/raetsel4.js';
import { setupHangar } from './game/hangar.js';
import { setupUnruhe } from './game/unruhe-welt.js';
import { setupFinale } from './game/finale-welt.js';
import { setupTon } from './audio/verdrahten.js';

document.getElementById('laden').textContent = T.laden;
document.getElementById('hint').textContent = T.steuerung;

// Licht der Station: kühles Stationslicht als Hauptlicht von der Seite, Nacht-Navy als Schattenfarbe.
const station = { key: '#e4e8ff', ki: 2.4, dir: [-0.8, 0.85, 0.55], fill: '#8fa0d8', fi: 0.8, sky: '#5a6cb0', skyG: '#252a44', si: 0.6,
  leak: '#2e3a86', wrap: 0.35, glow: 1.4, lamp: 4.5,
  post: { exposure: 0.86, tint: [0.99, 0.98, 1.03], saturation: 1.02, haze: '#101a40', hazeStart: 30, hazeEnd: 90, hazeAmount: 0.3, vignette: 0.12,
    vignetteColor: '#0a0c24', shadowTint: '#1a2050', shadowLift: 0.04 } };

// Erst den Ladebildschirm malen lassen (zwei Bilder), dann synchron bauen.
await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

const H = createHarness({ play: true, ground: C.space, stock: '#eef0f6', mood: 'station', moods: { ...MOODS, station },
  bounds: { x0: -52, x1: 52, z0: -50, z1: 34 }, view: { pitch: 47, dist: 66, target: [START.x, 1.5, START.z - 5] } });
const DEBUG = new URLSearchParams(location.search).has('debug');
const ROBO = { H };   // nur mit ?debug als window.__robo sichtbar (Tests, Aufnahmen)
if (DEBUG) window.__robo = ROBO;
if (H.flags.TEST) { buildTestCard(H); ROBO.testkarte = true; }
else { ROBO.welt = buildStation(H); ROBO.station = true; }
// Pip, die Spielfigur (Vorlage refs/pip-referenz.webp)
const pip = createPip(H.paper);
const pipHandle = H.popup(null, null, { node: pip, height: 3.6, x: START.x, z: START.z, yaw: 0 });
H.setHero(pipHandle, { stride: pip.userData.stride, step: 1.25, surface: () => 'wood' });
H.onStep((t, dt) => pip.userData.update(dt));
Object.assign(ROBO, { START, onFloor, roomAt, pip: { karten: pip.userData.karten, node: pip } });
H.start();
installInput(H);
const G = createGame(H, pip);
ROBO.G = G;
const U = createUI(G); G.U = U; ROBO.U = U;
let uiT = 0;
H.onStep((t, dt) => { uiT += dt; if (uiT > 0.1) { uiT = 0; U.tick(); } U.place(); });
U.tick();
setTimeout(() => { const h = document.getElementById('hint'); if (h) { h.style.transition = 'opacity 1.2s'; h.style.opacity = 0; } }, 12000);   // Steuerungshinweis blendet aus
// Bewegliche Mechanik (Plan 2, Task 5)
const roomR = (id, k = 0) => ROOMS.filter((r) => r.id === id)[k];
const sd = DOORS.find((d) => d.id === 'schott-hangar');
const M = {
  schott: blastDoor(H, { x: sd.x, z: sd.z, w: sd.w, onOpen: () => G.S.setFlag('hangar_gesehen') }),
  klappeWest: hatch(H, { x: roomR('rohr_west').x0 + 6, z: roomR('rohr_west').z0 + 0.35, name: 'klappe west' }),
  klappeOst: hatch(H, { x: roomR('rohr_ost').x1 - 6, z: roomR('rohr_ost').z0 + 0.35, name: 'klappe ost' }),
  tresor: safe(H, { x: roomR('bruecke', 1).x0 + 4, z: roomR('bruecke', 1).z0 + 2.2 }),
};
H.onStep((t, dt) => {
  updateMechanics(dt);
  const p = window.__papercraft?.heroPos;
  if (p && !M.schott.isOpen() && Math.hypot(p.x - M.schott.x, p.z - M.schott.z) < 6) M.schott.open();
});
G.R = { r15: setupRaetsel15(H, G, M), r2: setupRaetsel2(H, G), r3: setupRaetsel3(H, G, M), r4: setupRaetsel4(H, G, M), hangar: setupHangar(H, G) };
if (ROBO.welt) G.R.unruhe = setupUnruhe(H, G, ROBO.welt);
G.R.finale = setupFinale(H, G, G.R.hangar);
setupTon(H, G);
// Titelbild (nicht in Aufnahmen/Tests mit ?capture)
if (!new URLSearchParams(location.search).has('capture')) {
  U.bogen.open({ titel: T.titel, render(el) {
    el.innerHTML = `<p style="font-style:italic">${T.titelbild.untertitel}</p><p style="font-size:14px">${T.steuerung}</p>`;
    const b = document.createElement('button'); b.className = 'start'; b.textContent = T.titelbild.start; b.onclick = () => { G.ton.unlock(); U.bogen.close(); }; el.appendChild(b); setTimeout(() => b.focus(), 50);
  } });
}
Object.assign(ROBO, { M, cardClips });
installDebug(H, G);
document.getElementById('laden').classList.add('weg');
