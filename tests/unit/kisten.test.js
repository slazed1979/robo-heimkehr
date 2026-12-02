import { describe, it, expect } from 'vitest';
import { createKisten, loese } from '../../src/game/puzzles/kisten.js';

describe('Kisten schieben', () => {
  it('Start ist ungelöst', () => { expect(createKisten().solved()).toBe(false); });
  it('ohne Brumm unlösbar, mit Brumm in 4–6 Zügen', () => {
    expect(loese(false)).toBe(null);
    const z = loese(true); expect(z.length).toBeGreaterThanOrEqual(4); expect(z.length).toBeLessThanOrEqual(6);
  });
  it('die Lösungsfolge löst es', () => {
    const K = createKisten(); for (const [pc, pr, dc, dr] of loese(true)) expect(K.push(pc, pr, dc, dr, true)).toBe(true);
    expect(K.solved()).toBe(true);
  });
  it('schwere Kiste ohne Brumm: canPush false', () => {
    const K = createKisten(); expect(K.canPush(3, 2, 0, -1, false)).toBe(false);
  });
  it('festgefahren → reset stellt den Start her', () => {
    const K = createKisten(); K.push(0, 2, 1, 0, true); K.push(1, 2, 1, 0, true); K.reset();
    expect(K.state()).toEqual(createKisten().state());
  });
  it('nie auf das Regalfeld schieben', () => {
    const K = createKisten([{ id: 'x', c: 3, r: 0, schwer: false }]); expect(K.canPush(2, 0, 1, 0, true)).toBe(false);
  });
});
