// Rätsel 2 „Kisten schieben“: Raster in der Lagernische. Pip steht neben einer Kiste und schiebt sie mit E eine Zelle
// weiter (weg von sich). Schwere Kisten nur, wenn Brumm hilft. Gelöst, sobald das Regalfeld vom Eingang erreichbar ist.
export const COLS = 5, ROWS = 3;
export const EINGANG = [0, 1], REGAL = [4, 0];
// Startlayout per Löser gesucht: ohne Brumm unlösbar, mit Brumm in 4 Zügen.
export const START = [{ id: 'a', c: 3, r: 1, schwer: true }, { id: 'b', c: 2, r: 0, schwer: false }, { id: 'c', c: 1, r: 2, schwer: false }, { id: 'd', c: 2, r: 1, schwer: false }];
const key = (c, r) => `${c},${r}`;
const inGrid = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS;

export function createKisten(start = START) {
  let k = start.map((x) => ({ ...x }));
  const at = (c, r) => k.find((x) => x.c === c && x.r === r);
  const erreichbar = () => {
    const seen = new Set([key(...EINGANG)]), q = [EINGANG];
    if (at(...EINGANG)) return seen;
    while (q.length) { const [c, r] = q.shift(); for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c + dc, r + dr]; if (!inGrid(...n) || at(...n) || seen.has(key(...n))) continue; seen.add(key(...n)); q.push(n); } }
    return seen;
  };
  const K = {
    state: () => k.map((x) => ({ ...x })),
    at,
    /** Kann Pip von (pc, pr) aus die Kiste in Richtung (dc, dr) schieben? */
    canPush(pc, pr, dc, dr, brumm) {
      const box = at(pc + dc, pr + dr); if (!box) return false;
      if (box.schwer && !brumm) return false;
      const tc = box.c + dc, tr = box.r + dr;
      if (!inGrid(tc, tr) || at(tc, tr) || (tc === REGAL[0] && tr === REGAL[1])) return false;   // aufs Regalfeld nie
      return erreichbar().has(key(pc, pr));
    },
    push(pc, pr, dc, dr, brumm) { if (!K.canPush(pc, pr, dc, dr, brumm)) return false; const b = at(pc + dc, pr + dr); b.c += dc; b.r += dr; return true; },
    erreichbar,
    solved: () => erreichbar().has(key(...REGAL)),
    reset() { k = start.map((x) => ({ ...x })); },
  };
  return K;
}

/** Breitensuche über Kisten-Zustände: kürzeste Zugfolge [[pc,pr,dc,dr], ...] oder null. */
export function loese(brumm, start = START, max = 10) {
  const K0 = createKisten(start), sig = (s) => s.map((b) => key(b.c, b.r)).join('|');
  const q = [[start.map((b) => ({ ...b })), []]], seen = new Set([sig(start)]);
  while (q.length) {
    const [st, path] = q.shift();
    const K = createKisten(st); if (K.solved()) return path;
    if (path.length >= max) continue;
    for (const pos of K.erreichbar()) { const [pc, pr] = pos.split(',').map(Number);
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const K2 = createKisten(st); if (!K2.push(pc, pr, dc, dr, brumm)) continue; const s2 = K2.state(); if (seen.has(sig(s2))) continue; seen.add(sig(s2)); q.push([s2, [...path, [pc, pr, dc, dr]]]); } }
  }
  void K0; return null;
}
