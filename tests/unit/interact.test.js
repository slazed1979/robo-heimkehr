import { describe, it, expect } from 'vitest';
import { createInteractions } from '../../src/game/interact.js';
import { createState } from '../../src/game/state.js';

describe('Interaktion', () => {
  const mk = () => {
    const I = createInteractions(), S = createState(), used = [];
    I.add({ id: 'vorn', x: 0, z: -1.5, label: () => 'aktion.nehmen', use: () => used.push('vorn') });
    I.add({ id: 'hinten', x: 0, z: 1.2, label: () => 'aktion.nehmen', use: () => used.push('hinten') });
    return { I, S, used };
  };
  it('wählt bei zwei Objekten das vor Pip (Blickrichtung -z), auch wenn das andere näher ist', () => {
    const { I } = mk();
    expect(I.nearest(0, 0, Math.PI).id).toBe('vorn');        // heading π: Pip schaut nach -z
  });
  it('wählt das nähere, wenn beide vor Pip liegen', () => {
    const { I } = mk(); I.add({ id: 'nah', x: 0.3, z: -0.8, label: () => 'x', use: () => {} });
    expect(I.nearest(0, 0, Math.PI).id).toBe('nah');
  });
  it('null, wenn nichts in Reichweite', () => {
    const { I } = mk(); expect(I.nearest(20, 20, 0)).toBe(null);
  });
  it('Objekte ohne Label sind nicht benutzbar', () => {
    const I = createInteractions(); I.add({ id: 'aus', x: 0, z: -1, label: () => null, use: () => {} });
    expect(I.nearest(0, 0, Math.PI)).toBe(null);
  });
  it('useNearest benutzt genau eins', () => {
    const { I, S, used } = mk(); I.useNearest(S, { x: 0, z: 0, heading: Math.PI }); expect(used).toEqual(['vorn']);
  });
  it('remove entfernt', () => { const { I } = mk(); I.remove('vorn'); I.remove('hinten'); expect(I.nearest(0, 0, 0)).toBe(null); });
});
