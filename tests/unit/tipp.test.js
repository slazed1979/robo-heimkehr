import { describe, it, expect } from 'vitest';
import { createState } from '../../src/game/state.js';
import { naechsterTipp } from '../../src/game/tipp.js';

describe('nächster Tipp', () => {
  it('schlägt zuerst den Reaktor vor, dann der Reihe nach das nächste Offene', () => {
    const S = createState(); S.setFlag('hangar_gesehen');
    expect(naechsterTipp(S)).toBe('tipp.reaktor');
    S.solve('kuehlung'); expect(naechsterTipp(S)).toBe('tipp.sicherung');
    S.solve('sicherung'); expect(naechsterTipp(S)).toBe('tipp.brumm');
  });
  it('kein Tipp vor dem Hangar und nach dem kompletten Schiff', () => {
    const S = createState(); expect(naechsterTipp(S)).toBe(null);
    for (const p of ['antrieb', 'treibstoff', 'huelle', 'navkern', 'kuppel']) { S.give(p); S.install(p); }
    expect(naechsterTipp(S)).toBe(null);
  });
});
