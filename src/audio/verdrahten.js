// Verbindet den Ton mit Harness (Papierklappen, Schritte), Spielzustand, Unruhe und Finale.
import { createTon } from './ton.js';
import { effekte } from '../game/unruhe.js';

export function setupTon(H, G) {
  const T = createTon(); G.ton = T;
  const freischalten = () => T.unlock();
  addEventListener('keydown', freischalten, true); addEventListener('pointerdown', freischalten, true);
  const rf = H.recordFlap, rs = H.recordStep;
  // gespiegelte Klappgeräusche gedrosselt: höchstens eines je 120 ms (Kollaps/Rücksetzpunkt falten Hunderte Karten)
  let letzteKlappe = -1;
  H.recordFlap = (ev = {}) => { rf?.(ev); const t = performance.now(); if (t - letzteKlappe < 120) return; letzteKlappe = t; T.flap({ size: Math.min(0.7, ev.size ?? 0.4), up: ev.up !== false }); };
  H.recordStep = (ev = {}) => { rs?.(ev); T.step(ev); };
  const S = G.S;
  S.on('erhalten', () => { T.event('aufheben'); T.musik.setDichte(effekte(S.unrest()).musikDichte); });
  S.on('eingesetzt', () => T.event('einsetzen'));
  S.on('geloest', () => T.event('geloest'));
  S.on('flag', (f) => { if (f === 'dampf_aus') T.event('ventil'); if (f.endsWith('_ok')) T.event('geloest'); });
  const F = G.R.finale?.F;
  if (F) {
    F.on('start', () => { T.event('alarm'); T.musik.setFinale(true); });
    F.on('hebel', () => T.event('hebel')); F.on('falsch', () => T.event('falsch'));
    F.on('kollaps', () => T.event('kollaps')); F.on('sieg', () => { T.musik.setFinale(false); T.event('sieg'); });
  }
  return T;
}
