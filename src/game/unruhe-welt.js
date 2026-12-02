// Unruhe in der Welt: abklappende Wandpaneele, flackernde Lampen, Alarmrot, kurze Erschütterungen, Meldung bei Anstieg.
import { effekte } from './unruhe.js';

export function setupUnruhe(H, G, { walls, life }) {
  const reduziert = matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  // 10 lose Paneele, über die Station verteilt (jedes 7. Wandstück), Reihenfolge fest
  const lose = walls.filter((w, i) => i % 7 === 3).slice(0, 10);
  let stufe = 0, fx = effekte(0, { reduziert }), stoss = 0, naechster = 6, t = 0;
  const basis = new Map();
  // Erschütterung: Versatz nur während des Renderns (der Harness setzt die Kamera jedes Bild neu)
  const versatz = H.camera.position.clone().set(0, 0, 0), render = H.renderer.render.bind(H.renderer);
  H.renderer.render = (sc, cam) => { if (cam === H.camera && versatz.lengthSq() > 0) { cam.position.add(versatz); render(sc, cam); cam.position.sub(versatz); } else render(sc, cam); };
  const anwenden = () => {
    fx = effekte(stufe, { reduziert });
    lose.forEach((w, i) => { if (i < fx.paneele && !w._ab) { w._ab = true; H.fold(w, false, i * 0.15); } });
    if (life) life.alarmStaerke = 0.4 + fx.alarm;
  };
  G.S.on('erhalten', () => {
    const neu = G.S.unrest(); if (neu === stufe) return;
    stufe = neu; anwenden(); if (stufe > 0) G.U.melde(['', 'Die Station ächzt …', 'Irgendwo reißt Metall.', 'Die Lichter flackern bedrohlich.', 'Der Boden bebt!', 'Die Station hält nicht mehr lange!'][stufe]);
  });
  H.onStep((tt, dt) => {
    t += dt;
    for (const P of H.lampLights || []) {                      // Lampen flackern (zufällig, aber gesät durch die Zeit)
      if (!basis.has(P)) basis.set(P, P.intensity);
      const b = basis.get(P), n = Math.sin(t * 5.3 + P.id * 1.7) * Math.sin(t * 1.9 + P.id);   // langsam (< 3 Hz)
      P.intensity = fx.flackern > 0 && n > 1 - fx.flackern * 0.9 ? b * 0.25 : b;
    }
    if (fx.ruckeln > 0) {                                        // kurze Erschütterung alle 5–9 s
      naechster -= dt; if (naechster <= 0) { stoss = 0.45; naechster = 9 - stufe; }
      if (stoss > 0) { stoss -= dt; const a = fx.ruckeln * Math.max(0, stoss / 0.45) * 4; versatz.set(Math.sin(t * 61) * a, Math.cos(t * 53) * a, 0); } else versatz.set(0, 0, 0);
    } else versatz.set(0, 0, 0);
  });
  return { schuettle: () => { stoss = 0.45; }, stufe: () => stufe, effekte: () => fx, abgeklappt: () => lose.filter((w) => w._ab).length };
}
