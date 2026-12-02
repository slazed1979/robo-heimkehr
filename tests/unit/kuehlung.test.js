import { describe, it, expect } from 'vitest';
import { createKuehlung, LOESUNG } from '../../src/game/puzzles/kuehlung.js';

describe('Kühlkreislauf', () => {
  it('Startlayout ist ungelöst', () => { expect(createKuehlung().solved()).toBe(false); });
  it('die bekannte Lösungsfolge (≤ 6 Drehungen) löst es', () => {
    const K = createKuehlung(); expect(LOESUNG.length).toBeLessThanOrEqual(6);
    for (const i of LOESUNG) K.rotate(i);
    expect(K.solved()).toBe(true);
  });
  it('Fluss beginnt am Tank und zeigt Fortschritt', () => {
    const K = createKuehlung(); expect(K.flows()[0]).toBe(true);
    for (const i of LOESUNG) K.rotate(i);
    expect(K.flows()[8]).toBe(true);
  });
  it('vier Drehungen bringen ein Stück zurück', () => {
    const K = createKuehlung(), vor = JSON.stringify(K.tiles()); for (let k = 0; k < 4; k++) K.rotate(4); expect(JSON.stringify(K.tiles())).toBe(vor);
  });
  it('reset stellt den Start her', () => { const K = createKuehlung(); for (const i of LOESUNG) K.rotate(i); K.reset(); expect(K.solved()).toBe(false); });
});
