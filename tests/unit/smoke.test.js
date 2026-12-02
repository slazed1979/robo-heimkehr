import { describe, it, expect } from 'vitest';
import { T } from '../../src/content/texte.de.js';

describe('Texte', () => {
  it('hat den Spieltitel', () => { expect(T.titel).toBe('Robo-Heimkehr'); });
});
