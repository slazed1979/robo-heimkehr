// Register benutzbarer Objekte. Pip benutzt mit E das Objekt in Reichweite, das am ehesten vor ihm liegt.
// heading: Pips Drehung um y (0 = schaut nach +z, π = nach -z), wie im Harness.

export function createInteractions() {
  const items = new Map();
  const I = {
    add(e) { items.set(e.id, { reach: 2.4, ...e }); return e; },
    remove(id) { items.delete(id); },
    get: (id) => items.get(id),
    all: () => [...items.values()],
    /** Bestes Objekt: in Reichweite und benutzbar; bevorzugt vor Pip (Winkel < 70°), dann das nähere. */
    nearest(px, pz, heading, S = null) {
      const fx = Math.sin(heading), fz = Math.cos(heading);
      let best = null, bestScore = Infinity;
      for (const e of items.values()) {
        const dx = e.x - px, dz = e.z - pz, d = Math.hypot(dx, dz);
        if (d > e.reach) continue;
        if (!e.label(S)) continue;
        const cos = d < 1e-6 ? 1 : (dx * fx + dz * fz) / d;
        const front = cos > Math.cos((70 * Math.PI) / 180);
        const score = (front ? 0 : 100) + d;
        if (score < bestScore) { best = e; bestScore = score; }
      }
      return best;
    },
    useNearest(S, ctx) { const e = I.nearest(ctx.x, ctx.z, ctx.heading, S); if (e) e.use(S, ctx); return e; },
  };
  return I;
}
