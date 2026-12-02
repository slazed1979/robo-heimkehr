import { describe, it, expect } from 'vitest';
import { createSicherung } from '../../src/game/puzzles/sicherung.js';

describe('Sicherungsschalter', () => {
  it('Lichter zählen richtige Schalter für alle 8 Kombinationen', () => {
    const geheim = [true, false, true];
    for (let m = 0; m < 8; m++) {
      const K = createSicherung(), combo = [0, 1, 2].map((i) => !!(m & (1 << i)));
      combo.forEach((on, i) => K.set(i, on));
      expect(K.lights()).toBe(combo.filter((on, i) => on === geheim[i]).length);
      expect(K.solved()).toBe(K.lights() === 3);
    }
  });
});
