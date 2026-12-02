// Unruhe in der Welt: abklappende Wandpaneele, flackernde Lampen, Alarmrot, kurze Erschütterungen, Meldung bei Anstieg.
import { effekte } from './unruhe.js';

export function setupUnruhe(H, G, { walls, life }) {
  const reduziert = matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  // 10 lose Paneele, über die Station verteilt (jedes 7. Wandstück), Reihenfolge fest
  const lose = walls.filter((w, i) => i % 7 === 3).slice(0, 10);
  let stufe = 0, fx = effekte(0, { reduziert }), stoss = 0, naechster = 6, t = 0;
  const basis = new Map();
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
      const b = basis.get(P), n = Math.sin(t * 23 + P.id * 1.7) * Math.sin(t * 7.1 + P.id);
      P.intensity = fx.flackern > 0 && n > 1 - fx.flackern * 0.9 ? b * 0.25 : b;
    }
    if (fx.ruckeln > 0) {                                        // kurze Erschütterung alle 5–9 s
      naechster -= dt; if (naechster <= 0) { stoss = 0.45; naechster = 9 - stufe; }
      if (stoss > 0) { stoss -= dt; const a = fx.ruckeln * (stoss / 0.45); H.camera.position.x += Math.sin(t * 61) * a; H.camera.position.y += Math.cos(t * 53) * a; }
    }
  });
  return { stufe: () => stufe, effekte: () => fx, abgeklappt: () => lose.filter((w) => w._ab).length };
}
