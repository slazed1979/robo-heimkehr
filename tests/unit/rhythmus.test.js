import { describe, it, expect } from 'vitest';
import { createRhythmus, TAKT } from '../../src/game/puzzles/rhythmus.js';

describe('Rhythmus-Passage', () => {
  const R = createRhythmus({ x0: -22, x1: -34 });
  it('vier Abschnitte, jeder hat pro Takt ein sicheres Fenster ≥ 1 s', () => {
    for (let s = 0; s < 4; s++) {
      let sicher = 0, best = 0;
      for (let t = 0; t < TAKT * 2; t += 0.01) { if (!R.gefahr(s, t)) { sicher += 0.01; best = Math.max(best, sicher); } else sicher = 0; }
      expect(best).toBeGreaterThanOrEqual(1);
    }
  });
  it('vor jedem Stoß kommt eine Vorwarnung von 0,6 s', () => {
    for (let s = 0; s < 4; s++) for (let t = 0.7; t < TAKT * 2; t += 0.01)
      if (R.gefahr(s, t) && !R.gefahr(s, t - 0.02)) expect(R.warnung(s, t - 0.3)).toBe(true);
  });
  it('Abschnitt aus der x-Position', () => {
    expect(R.abschnittBei(-22.5)).toBe(0); expect(R.abschnittBei(-33.5)).toBe(3); expect(R.abschnittBei(-10)).toBe(-1);
  });
});
