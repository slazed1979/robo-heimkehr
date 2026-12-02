import { describe, it, expect } from 'vitest';
import { effekte } from '../../src/game/unruhe.js';

describe('Unruhe', () => {
  it('Stufe 0 ist ruhig', () => { expect(effekte(0)).toEqual({ flackern: 0, alarm: 0, ruckeln: 0, paneele: 0, musikDichte: 0 }); });
  it('alle Effekte steigen monoton mit der Stufe', () => {
    for (let s = 1; s <= 5; s++) for (const k of ['flackern', 'alarm', 'ruckeln', 'paneele', 'musikDichte']) expect(effekte(s)[k]).toBeGreaterThanOrEqual(effekte(s - 1)[k]);
  });
  it('Ruckeln bleibt klein und entfällt bei reduzierter Bewegung', () => {
    expect(effekte(5).ruckeln).toBeLessThanOrEqual(0.08); expect(effekte(5, { reduziert: true }).ruckeln).toBe(0);
  });
  it('zwei Paneele je Stufe, Werte außerhalb 0..5 werden begrenzt', () => {
    expect(effekte(3).paneele).toBe(6); expect(effekte(9)).toEqual(effekte(5)); expect(effekte(-1)).toEqual(effekte(0));
  });
});
