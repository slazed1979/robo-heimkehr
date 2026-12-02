// Rätsel 3 „Gefahrenpassage“: Laufplanke über dem Hüllenbruch in vier Abschnitten. Dampfstöße im Takt, je Abschnitt
// versetzt. Vor jedem Stoß 0,6 s Vorwarnung. Kein Scheitern: ein Treffer schiebt Pip sanft an den Anfang zurück.
export const TAKT = 2.4, STOSS = 0.8, VORWARN = 0.6, VERSATZ = 0.6;
const mod = (a, n) => ((a % n) + n) % n;

/** x0: Anfang der Planke (Ost), x1: Ende (West, an der Hüllenplatte). */
export function createRhythmus({ x0, x1 }) {
  const len = (x1 - x0) / 4;
  return {
    x0, x1,
    phase: (s, t) => mod(t - s * VERSATZ, TAKT),
    gefahr(s, t) { return this.phase(s, t) < STOSS; },
    warnung(s, t) { const p = this.phase(s, t); return p >= TAKT - VORWARN; },
    abschnittBei(x) { const u = (x - x0) / len; return u < 0 || u >= 4 ? -1 : Math.floor(u); },
    mitte: (s) => x0 + (s + 0.5) * len,
  };
}
