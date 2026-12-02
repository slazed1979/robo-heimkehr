// Spielzustand – reine Logik, ohne three.js. Inventar, Schiffsteile, Flags, gelöste Rätsel, Ereignisse.
export const PARTS = ['antrieb', 'treibstoff', 'huelle', 'navkern', 'kuppel'];
export const ITEMS = ['oelkanne', 'batterie', 'brenner', 'chip1', 'chip2'];

export function createState() {
  const inv = new Set(), found = new Set(), installed = new Set(), flags = new Set(), solved = new Set();
  const handlers = new Map();
  const emit = (ev, data) => { for (const fn of handlers.get(ev) || []) fn(data); };
  const S = {
    on(ev, fn) { if (!handlers.has(ev)) handlers.set(ev, []); handlers.get(ev).push(fn); return S; },
    has: (id) => inv.has(id),
    inventory: () => [...inv],
    /** Ins Inventar legen. false, wenn schon da oder (bei Teilen) schon eingesetzt. */
    give(id) {
      if (inv.has(id) || installed.has(id)) return false;
      inv.add(id); if (PARTS.includes(id)) found.add(id);
      emit('erhalten', id); return true;
    },
    take(id) { if (!inv.has(id)) return false; inv.delete(id); emit('abgegeben', id); return true; },
    found: () => new Set(found),
    installed: () => new Set(installed),
    install(part) {
      if (!PARTS.includes(part) || !inv.has(part) || installed.has(part)) return false;
      inv.delete(part); installed.add(part); emit('eingesetzt', part); return true;
    },
    flag: (name) => flags.has(name),
    setFlag(name) { if (flags.has(name)) return false; flags.add(name); emit('flag', name); return true; },
    solved: (id) => solved.has(id),
    solve(id) { if (solved.has(id)) return false; solved.add(id); emit('geloest', id); return true; },
    unrest: () => found.size,
    ready: () => PARTS.every((p) => installed.has(p)),
    /** Schlüssel des aktuellen Ziels für das HUD (Texte in texte.de.js). */
    goal() {
      if (S.ready()) return flags.has('klammern_los') ? 'ziel.einsteigen' : flags.has('finale') ? 'ziel.hebel' : 'ziel.bereit';
      if (PARTS.some((p) => inv.has(p))) return 'ziel.einsetzen';
      if (!flags.has('hangar_gesehen')) return 'ziel.start';
      return 'ziel.teile';
    },
  };
  return S;
}
