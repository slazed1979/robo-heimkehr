// Finale: Countdown (90 s), drei Andockhebel in fester Reihenfolge, Einsteigen. Ablauf → Kollaps → Checkpoint.
export const REIHENFOLGE = [2, 0, 1];
export function createFinale({ dauer = 90 } = {}) {
  let phase = 'warten', rest = dauer, gez = [];
  const hd = new Map(); const emit = (e, d) => (hd.get(e) || []).forEach((f) => f(d));
  const F = {
    on(e, f) { if (!hd.has(e)) hd.set(e, []); hd.get(e).push(f); return F; },
    phase: () => phase, restzeit: () => rest, gezogen: () => gez.slice(), dauer,
    start() { if (phase !== 'warten') return false; phase = 'countdown'; rest = dauer; emit('start'); return true; },
    tick(dt, pausiert = false) {
      if (phase !== 'countdown' || pausiert) return;
      rest = Math.max(0, rest - dt);
      if (rest === 0) { phase = 'kollaps'; emit('kollaps'); }
    },
    /** Hebel i ziehen. Richtig → bleibt unten; falsch → alle springen zurück. Rückgabe: 'ok' | 'falsch' | 'geloest' | null */
    hebel(i) {
      if (phase !== 'countdown') return null;
      if (REIHENFOLGE[gez.length] !== i) { gez = []; emit('falsch'); return 'falsch'; }
      gez.push(i); emit('hebel', i);
      if (gez.length === REIHENFOLGE.length) { phase = 'geloest'; emit('geloest'); return 'geloest'; }
      return 'ok';
    },
    checkpoint() { phase = 'countdown'; rest = dauer; gez = []; emit('checkpoint'); },
    einsteigen() { if (phase !== 'geloest') return false; phase = 'gestartet'; emit('sieg'); return true; },
  };
  return F;
}
