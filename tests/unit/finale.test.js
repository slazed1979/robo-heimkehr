import { describe, it, expect } from 'vitest';
import { createFinale, REIHENFOLGE } from '../../src/game/finale.js';

describe('Finale', () => {
  it('wartet, bis start(); dann läuft der Countdown von 90 s', () => {
    const F = createFinale(); expect(F.phase()).toBe('warten'); F.tick(5); expect(F.restzeit()).toBe(90);
    F.start(); F.tick(10); expect(F.phase()).toBe('countdown'); expect(F.restzeit()).toBeCloseTo(80);
  });
  it('Pause hält den Countdown an', () => { const F = createFinale(); F.start(); F.tick(10, true); expect(F.restzeit()).toBe(90); });
  it('Hebel in der richtigen Reihenfolge lösen, falsche springen zurück', () => {
    const F = createFinale(); F.start();
    F.hebel(REIHENFOLGE[1]); expect(F.gezogen()).toEqual([]);
    for (const i of REIHENFOLGE) F.hebel(i); expect(F.phase()).toBe('geloest');
  });
  it('Ablauf → Kollaps; Checkpoint stellt 90 s und Hebel wieder her', () => {
    const F = createFinale(); F.start(); F.hebel(REIHENFOLGE[0]); F.tick(91); expect(F.phase()).toBe('kollaps');
    F.checkpoint(); expect(F.phase()).toBe('countdown'); expect(F.restzeit()).toBe(90); expect(F.gezogen()).toEqual([]);
  });
  it('Einsteigen nur nach gelösten Hebeln, Sieg genau einmal', () => {
    const F = createFinale(); let siege = 0; F.on('sieg', () => siege++); F.start();
    expect(F.einsteigen()).toBe(false);
    for (const i of REIHENFOLGE) F.hebel(i);
    expect(F.einsteigen()).toBe(true); expect(F.einsteigen()).toBe(false); expect(siege).toBe(1); expect(F.phase()).toBe('gestartet');
  });
  it('nach dem Lösen läuft der Countdown nicht mehr ab', () => { const F = createFinale(); F.start(); for (const i of REIHENFOLGE) F.hebel(i); F.tick(200); expect(F.phase()).toBe('geloest'); });
});
