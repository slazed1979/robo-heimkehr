// Rätsel 1 „Kühlkreislauf“: 3×3 Rohrstücke drehen, bis Kühlmittel vom Tank (links oben, von Westen) zum Reaktor
// (rechts unten, nach Osten) fließt. Öffnungen als Bitmaske: N=1, O=2, S=4, W=8. Drehen = 90° im Uhrzeigersinn.
const N = 1, O = 2, S = 4, W = 8;
const START = [W | O, N | S, N | O, N | O | S | W, N | O, O | W, N | S, O | S, W | N];   // Index = Zeile*3 + Spalte
export const LOESUNG = [1, 2, 2, 5, 8];                                                 // 5 Drehungen
const rot = (m) => ((m << 1) | (m >> 3)) & 15;
const DIRS = [[N, -1, 0, S], [O, 0, 1, W], [S, 1, 0, N], [W, 0, -1, O]];

export function createKuehlung() {
  let t = START.slice();
  const flows = () => {
    const f = Array(9).fill(false);
    if (!(t[0] & W)) return f;
    const q = [0]; f[0] = true;
    while (q.length) {
      const i = q.shift(), r = Math.floor(i / 3), c = i % 3;
      for (const [d, dr, dc, opp] of DIRS) {
        const nr = r + dr, nc = c + dc; if (nr < 0 || nr > 2 || nc < 0 || nc > 2) continue;
        const j = nr * 3 + nc; if (f[j] || !(t[i] & d) || !(t[j] & opp)) continue;
        f[j] = true; q.push(j);
      }
    }
    return f;
  };
  return {
    tiles: () => t.slice(),
    rotate(i) { t[i] = rot(t[i]); },
    flows,
    solved: () => flows()[8] && !!(t[8] & O),
    reset() { t = START.slice(); },
  };
}
export const BITS = { N, O, S, W };
