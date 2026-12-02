// Finale in der Welt: Countdown-Zettel, drei Andockhebel im Hangar, die Station faltet sich von Süden her zusammen,
// Kollaps → Rücksetzpunkt, Einsteigen → Abflug, Planet, Ende-Bogen.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, Spring } from 'papercraft/lib/paperkit-3d.js';
import { createFinale, REIHENFOLGE } from './finale.js';
import { paintSteelPanel, LAYER } from '../world/prints.js';
import { C } from '../world/palette.js';
import { ROOMS } from '../world/layout.js';
import { T } from '../content/texte.de.js';

export function setupFinale(H, G, { schiff }) {
  const F = createFinale({ dauer: 90 }), S = G.S, U = G.U;
  const hangar = ROOMS.find((r) => r.id === 'hangar');
  // Countdown-Zettel
  const zettel = document.createElement('div'); zettel.className = 'ui zettel'; zettel.id = 'countdown';
  Object.assign(zettel.style, { top: '14px', left: '50%', transform: 'translateX(-50%) rotate(-.8deg)', fontSize: '28px', fontVariant: 'small-caps', display: 'none', color: '#8a1f2a' });
  document.body.appendChild(zettel);
  // Andockhebel an der Westwand des Hangars, mit Punkte-Tafeln (Reihenfolge)
  const hx = hangar.x0 + 3.0, hz0 = (hangar.z0 + hangar.z1) / 2 - 2.4;
  const hebel = [0, 1, 2].map((i) => {
    const z = hz0 + i * 2.4, pivot = new THREE.Group(); pivot.position.set(hx, 1.0, z); H.scene.add(pivot);   // Hebel zeigt zur Kamera (+z)
    const arm = makeCard(P2.shape.rect(0.3, 1.5), { paper: H.paper, thickness: 0.07, edgeWidth: 0.05, seed: 9500 + i, folds: [], paint: (P) => { P.fill(C.steel2); P.felt(0.6); P.layer((g) => g.fillRect(P.box.x0, P.box.y1 - 0.35, P.box.w, 0.35), C.alarm, LAYER); } });
    arm.name = `hebel ${i}`; pivot.add(arm);
    const punkte = REIHENFOLGE.indexOf(i) + 1;
    const tafel = makeCard(P2.shape.rect(1.0, 0.7), { paper: H.paper, thickness: 0.05, edgeWidth: 0.04, seed: 9510 + i, folds: [],
      paint: (P) => { P.fill(C.steel4); P.felt(0.5); P.layer((g) => { for (let k = 0; k < punkte; k++) { g.beginPath(); g.arc(P.box.x0 + 0.2 + k * 0.3, (P.box.y0 + P.box.y1) / 2, 0.11, 0, 7); g.fill(); } }, C.amber, LAYER); } });
    tafel.position.set(hx + 1.4, 0.04, z + 0.2); tafel.rotation.x = -Math.PI / 2; tafel.name = `hebel tafel ${i}`; H.scene.add(tafel);   // liegt vor dem Hebel am Boden, von oben lesbar
    const sp = new Spring({ hz: 2.2, zeta: 0.4 });
    G.I.add({ id: `hebel:${i}`, x: hx + 1.3, z, reach: 2.0, label: () => (F.phase() === 'countdown' ? 'aktion.ziehen' : null), use: () => {
      const r = F.hebel(i); if (r === 'falsch') U.melde(T.finale.falsch); if (r === 'geloest') { S.setFlag('klammern_los'); U.melde(T.finale.geloest); } } });
    return { pivot, sp };
  });
  H.walk.block((x, z) => Math.abs(x - hx) < 0.5 && z > hz0 - 0.6 && z < hz0 + 5.4);
  // Einsteigen am Cockpit
  const [ex, ez] = schiff.standort('kuppel');
  G.I.add({ id: 'schiff:einsteigen', x: ex, z: ez, reach: 2.6, label: () => (F.phase() === 'geloest' ? 'aktion.einsteigen' : null), use: () => F.einsteigen() });
  // Planet: geschichtete Papierscheibe weit im Norden, zunächst flach
  const planet = H.popup([...Array(24)].map((_, k) => [Math.cos(k / 24 * Math.PI * 2) * 3.2, 3.2 + Math.sin(k / 24 * Math.PI * 2) * 3.2]),
    (P) => { const { box } = P, cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2; P.fill('#5f8f6a'); P.felt(0.6);
      P.layer((g) => { for (const [dx, dy, r] of [[-1, 0.6, 1.2], [1.2, -0.8, 1.0], [0.4, 1.6, 0.7]]) { g.beginPath(); g.arc(cx + dx, cy + dy, r, 0, 7); g.fill(); } }, '#c9a25a', LAYER);
      P.layer((g) => { g.beginPath(); g.arc(cx - 0.8, cy - 1.4, 0.9, 0, 7); g.fill(); }, '#4f8a88', LAYER); },
    { x: (hangar.x0 + hangar.x1) / 2 + 14, z: hangar.z0 - 10, yaw: 0 });
  H.fold(planet, false); planet.group.name = 'planet';                     // der Planet liegt flach, bis Pip abhebt
  // Zeit
  let spielzeit = 0, kollapsT = -1, flugT = -1, ende = false;
  const rang = () => H.hinges.filter((h) => h !== H.hero && h !== planet && h.z > hangar.z1 + 0.5).sort((a, b) => b.z - a.z);
  let faltbar = null, gefaltet = 0;
  S.on('eingesetzt', () => { if (S.ready() && F.phase() === 'warten') { S.setFlag('finale'); F.start(); U.melde(T.finale.start); } });
  F.on('kollaps', () => { kollapsT = 0; U.melde(T.finale.kollaps); H.setOpen(false); });
  F.on('checkpoint', () => { H.setOpen(true); H.fold(planet, false); gefaltet = 0; for (const h of hebel) h.sp.set(0); window.__papercraft?.place(hangar.x0 + 6, hangar.z1 - 3); U.melde(T.finale.checkpoint); });
  F.on('hebel', (i) => hebel[i].sp.set(1));
  F.on('falsch', () => hebel.forEach((h) => h.sp.set(0)));
  F.on('sieg', () => { flugT = 0; G.blockiert = true; G.dauerhaftGesperrt = true; window.dispatchEvent(new Event('blur')); if (H.hero) H.hero.group.visible = false; H.fold(planet, true, 1.2); });
  H.onStep((t, dt) => {
    if (flugT < 0) { planet.group.visible = false; if (planet.open === 1) H.fold(planet, false); }   // der Planet erscheint erst beim Abflug (auch nach Neustart/setOpen)
    else planet.group.visible = true;
    const pause = U.pause.isOpen();
    if (!pause && !ende) spielzeit += dt;
    F.tick(dt, pause);
    for (const h of hebel) { h.sp.step(dt); h.pivot.rotation.x = h.sp.x * 1.1; }
    if (F.phase() === 'countdown' || F.phase() === 'geloest') {
      zettel.style.display = ''; const r = Math.ceil(F.restzeit()); zettel.textContent = F.phase() === 'geloest' ? T.finale.geloest : `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`;
      if (F.phase() === 'countdown') {                         // Station faltet sich von Süden her zusammen
        faltbar ||= rang(); const soll = Math.floor(faltbar.length * Math.min(1, (F.dauer - F.restzeit()) / F.dauer) * 0.85);
        while (gefaltet < soll) { H.fold(faltbar[gefaltet], false); gefaltet++; }
      }
    } else zettel.style.display = 'none';
    if (kollapsT >= 0) { kollapsT += dt; if (kollapsT > 2.5) { kollapsT = -1; faltbar = null; F.checkpoint(); } }
    if (flugT >= 0) {                                          // Abflug: Schiff hebt ab, Kamera fährt zurück
      flugT += dt; const k = Math.min(1, flugT / 5);
      schiff.group.position.y = k * k * 14; schiff.group.rotation.x = -k * 0.25;
      H.view.dist = 66 + k * 50; H.target.lerp(new THREE.Vector3(schiff.group.position.x, 4, schiff.group.position.z - 6), 0.05);
      if (flugT > 5.5 && !ende) { ende = true; endeBogen(); }
    }
  });
  function endeBogen() {
    U.bogen.open({ titel: T.finale.sieg, render(el) {
      el.innerHTML = `<p>${T.finale.heim}</p><p class="zeit">${T.finale.zeit(spielzeit)}</p>`;
      const b = document.createElement('button'); b.textContent = T.finale.nochmal; b.onclick = () => location.reload(); el.appendChild(b);
    } });
    G.siege = (G.siege || 0) + 1;
  }
  return { F, spielzeit: () => spielzeit, hebel };
}
