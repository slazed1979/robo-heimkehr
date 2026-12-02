import { describe, it, expect } from 'vitest';
import { createCode, SYMBOLE, LOESUNG } from '../../src/game/puzzles/code.js';

describe('Tresorcode', () => {
  it('vier Symbole, Lösung Stern-Welle-Zahnrad-Dreieck', () => {
    expect(SYMBOLE).toEqual(['stern', 'welle', 'zahnrad', 'dreieck']); expect(LOESUNG).toEqual(['stern', 'welle', 'zahnrad', 'dreieck']);
  });
  it('richtige Folge löst', () => { const K = createCode(); for (const s of LOESUNG) K.press(s); expect(K.solved()).toBe(true); });
  it('falsche Folge setzt nach vier Eingaben zurück', () => {
    const K = createCode(); for (const s of ['welle', 'stern', 'zahnrad', 'dreieck']) K.press(s);
    expect(K.solved()).toBe(false); expect(K.eingabe()).toEqual([]);
  });
  it('nach der Lösung ändert eine Eingabe nichts', () => {
    const K = createCode(); for (const s of LOESUNG) K.press(s); K.press('welle'); expect(K.solved()).toBe(true);
  });
});
