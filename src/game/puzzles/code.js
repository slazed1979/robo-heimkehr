// Rätsel 4 „Tresorcode“: vier Symbole in der richtigen Reihenfolge (Echo verrät sie). Falsch → sanft zurücksetzen.
export const SYMBOLE = ['stern', 'welle', 'zahnrad', 'dreieck'];
export const LOESUNG = ['stern', 'welle', 'zahnrad', 'dreieck'];
export function createCode(loesung = LOESUNG) {
  let ein = [], geloest = false;
  return {
    press(sym) {
      if (geloest) return 'geloest';
      ein.push(sym);
      if (ein.length < loesung.length) return 'weiter';
      if (ein.every((s, i) => s === loesung[i])) { geloest = true; return 'geloest'; }
      ein = []; return 'falsch';
    },
    eingabe: () => ein.slice(),
    solved: () => geloest,
    reset() { ein = []; },
  };
}
