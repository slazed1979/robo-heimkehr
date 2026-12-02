import { describe, it, expect } from 'vitest';
import { effekte } from '../../src/game/unruhe.js';
import { aufholen } from '../../src/audio/ton.js';
import { T } from '../../src/content/texte.de.js';

describe('Review Plan 3', () => {
  it('kein Flackern bei reduzierter Bewegung', () => { expect(effekte(5, { reduziert: true }).flackern).toBe(0); });
  it('Musik-Termine holen nach einer Pause nicht nach', () => { expect(aufholen(10, 25)).toBe(25); expect(aufholen(30, 25)).toBe(30); });
  it('Spielzeit nie „60 s“', () => { expect(T.finale.zeit(119.6)).toBe('Spielzeit: 1 min 59 s'); });
});
