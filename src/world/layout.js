// Grundriss der Station als reine Daten (aus dem Referenzbild refs/station-referenz-chatgpt.webp, 1672x941 px).
// Welt-Einheiten: x nach rechts, z zum Betrachter (Bild nach unten). Pip ist 3.6 Einheiten hoch.

export const PX_SCALE = 0.05;   // 1 px des Referenzbilds = 0.05 Einheiten (Korridor ≈ 9 Einheiten ≈ 2,5 Pip-Breiten)
export const PX_ORIGIN = { x: 836, y: 470 };
export const WALL = 0.3;        // halbe Wandstärke: jeder Raum endet so weit vor seiner Rechteckkante

const r1 = (v) => Math.round(v * 1000) / 1000;
export function pxToWorld(px, py) {
  return { x: r1((px - PX_ORIGIN.x) * PX_SCALE), z: r1((py - PX_ORIGIN.y) * PX_SCALE) };
}
const rect = (x0, x1, y0, y1) => { const a = pxToWorld(x0, y0), b = pxToWorld(x1, y1); return { x0: a.x, x1: b.x, z0: a.z, z1: b.z }; };

const ROOM_PX = [
  ['start', 'Andockbucht', [[800, 985, 800, 925]]],
  ['sued', 'Südkorridor', [[800, 985, 470, 800]]],
  ['kreuz', 'Kreuzung', [[800, 985, 300, 470]]],
  ['nord', 'Nordkorridor', [[430, 1540, 140, 300]]],
  ['schott', 'Schottvorraum', [[800, 985, 60, 140]]],
  ['hangar', 'Hangar', [[640, 1140, -300, 60]]],
  ['bruch', 'Hüllenbruch', [[60, 430, 60, 300]]],
  ['reaktor', 'Reaktorraum', [[160, 800, 470, 660], [160, 490, 300, 470]]],
  ['werkstatt', 'Werkstattnische', [[520, 800, 300, 470]]],
  ['lager', 'Lagernische', [[985, 1260, 300, 470]]],
  ['bruecke', 'Brücke', [[985, 1640, 470, 660], [1260, 1640, 300, 470]]],
  ['funk', 'Funkraum', [[1540, 1640, 140, 300]]],
  ['rohr_west', 'Rohrgang West', [[360, 800, 690, 800]]],
  ['rohr_ost', 'Rohrgang Ost', [[985, 1420, 690, 800]]],
];

/** Ein Eintrag je Rechteck; ein Raum aus mehreren Rechtecken hat mehrere Einträge mit derselben id. */
export const ROOMS = ROOM_PX.flatMap(([id, name, rs]) => rs.map(([a, b, c, d]) => ({ id, name, ...rect(a, b, c, d) })));

// Türen: Mittelpunkt in px, axis = Richtung, in der die Öffnung verläuft ('x': Wand liegt waagrecht), w = Breite.
const DOOR_PX = [
  ['start-sued', ['start', 'sued'], 892, 800, 'x', 8.5],
  ['sued-kreuz', ['sued', 'kreuz'], 892, 470, 'x', 8.5],
  ['kreuz-nord', ['kreuz', 'nord'], 892, 300, 'x', 8.5],
  ['nord-schott', ['nord', 'schott'], 892, 140, 'x', 8.5],
  ['schott-hangar', ['schott', 'hangar'], 892, 60, 'x', 6],
  ['nord-bruch', ['nord', 'bruch'], 430, 220, 'z', 4],
  ['kreuz-werkstatt', ['kreuz', 'werkstatt'], 800, 385, 'z', 3],
  ['kreuz-lager', ['kreuz', 'lager'], 985, 385, 'z', 3],
  ['werkstatt-reaktor', ['werkstatt', 'reaktor'], 660, 470, 'x', 3],
  ['reaktor-innen', ['reaktor', 'reaktor'], 325, 470, 'x', 15],
  ['lager-bruecke', ['lager', 'bruecke'], 1120, 470, 'x', 3],
  ['bruecke-innen', ['bruecke', 'bruecke'], 1450, 470, 'x', 17],
  ['nord-funk', ['nord', 'funk'], 1540, 220, 'z', 3],
  ['sued-rohr_west', ['sued', 'rohr_west'], 800, 745, 'z', 3],
  ['sued-rohr_ost', ['sued', 'rohr_ost'], 985, 745, 'z', 3],
  ['sued-reaktor', ['sued', 'reaktor'], 800, 565, 'z', 3],
  ['sued-bruecke', ['sued', 'bruecke'], 985, 565, 'z', 3],
];

export const DOORS = DOOR_PX.map(([id, between, px, py, axis, w]) => ({ id, between, ...pxToWorld(px, py), w, axis }));

const pc = pxToWorld(892, 862);
export const START = { x: pc.x, z: pc.z };

const inner = (r) => ({ x0: r.x0 + WALL, x1: r.x1 - WALL, z0: r.z0 + WALL, z1: r.z1 - WALL });
const doorRect = (d) => d.axis === 'x'
  ? { x0: d.x - d.w / 2, x1: d.x + d.w / 2, z0: d.z - WALL - 0.01, z1: d.z + WALL + 0.01 }
  : { x0: d.x - WALL - 0.01, x1: d.x + WALL + 0.01, z0: d.z - d.w / 2, z1: d.z + d.w / 2 };
const FLOOR = [...ROOMS.map(inner), ...DOORS.map(doorRect)];
const inside = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
/** Liegt der Punkt auf Boden (Raum-Innenfläche oder Türöffnung)? Eine Quelle für Tests, Laufen und Wände. */
export const onFloor = (x, z) => FLOOR.some((r) => inside(r, x, z));

/** Begehbar, wenn eine Scheibe mit Radius `radius` um (x, z) ganz auf Boden (Räume + Türen) liegt. */
export function isWalkable(x, z, radius = 0.6) {
  if (!onFloor(x, z)) return false;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    if (!onFloor(x + Math.cos(a) * radius, z + Math.sin(a) * radius)) return false;
  }
  return true;
}

/** Raum-id an (x, z) oder null (Wand, Türspalt, Weltraum). */
export function roomAt(x, z) {
  const r = ROOMS.find((q) => inside(inner(q), x, z));
  return r ? r.id : null;
}

// ---- Wände: alle Raumkanten, gemeinsame Kanten einmal, Türöffnungen ausgespart --------------------------------------
const k2 = (v) => Math.round(v * 100) / 100;
function union(iv) {
  const a = iv.slice().sort((p, q) => p[0] - q[0]), out = [];
  for (const [s0, s1] of a) { const l = out[out.length - 1]; if (l && s0 <= l[1] + 1e-6) l[1] = Math.max(l[1], s1); else out.push([s0, s1]); }
  return out;
}
function subtract(iv, cuts) {
  let cur = iv;
  for (const [c0, c1] of cuts) cur = cur.flatMap(([s0, s1]) => (c1 <= s0 || c0 >= s1) ? [[s0, s1]] : [[s0, c0], [c1, s1]].filter(([a, b]) => b - a > 0.05));
  return cur;
}

/** Wandsegmente {x0, z0, x1, z1} (achsparallel, x0<=x1, z0<=z1) entlang der Raumrechteck-Kanten. */
export function wallSegments() {
  const H = new Map(), V = new Map();
  const put = (m, k, a, b) => { k = k2(k); if (!m.has(k)) m.set(k, []); m.get(k).push([a, b]); };
  for (const r of ROOMS) { put(H, r.z0, r.x0, r.x1); put(H, r.z1, r.x0, r.x1); put(V, r.x0, r.z0, r.z1); put(V, r.x1, r.z0, r.z1); }
  const out = [];
  for (const [z, iv] of H) {
    const cuts = DOORS.filter((d) => d.axis === 'x' && Math.abs(d.z - z) < 0.01).map((d) => [d.x - d.w / 2, d.x + d.w / 2]);
    for (const [a, b] of subtract(union(iv), cuts)) out.push({ x0: k2(a), z0: z, x1: k2(b), z1: z });
  }
  for (const [x, iv] of V) {
    const cuts = DOORS.filter((d) => d.axis === 'z' && Math.abs(d.x - x) < 0.01).map((d) => [d.z - d.w / 2, d.z + d.w / 2]);
    for (const [a, b] of subtract(union(iv), cuts)) out.push({ x0: x, z0: k2(a), x1: x, z1: k2(b) });
  }
  return out;
}
