import { describe, it, expect } from 'vitest';
import { ROOMS, DOORS, START, pxToWorld, isWalkable, roomAt } from '../../src/world/layout.js';

const IDS = ['start', 'sued', 'kreuz', 'nord', 'schott', 'hangar', 'bruch', 'reaktor', 'werkstatt', 'lager',
  'bruecke', 'funk', 'rohr_west', 'rohr_ost'];

describe('Grundriss', () => {
  it('rechnet Referenzbild-Pixel in Welt-Einheiten um', () => {
    expect(pxToWorld(836, 470)).toEqual({ x: 0, z: 0 });
    expect(pxToWorld(936, 570)).toEqual({ x: 10, z: 10 });
  });

  it('hat jeden Raum aus dem Design', () => {
    const ids = new Set(ROOMS.map((r) => r.id));
    for (const id of IDS) expect(ids.has(id), id).toBe(true);
  });

  it('verbindet mit jeder Tür zwei existierende Räume', () => {
    const ids = new Set(ROOMS.map((r) => r.id));
    for (const d of DOORS) for (const r of d.between) expect(ids.has(r), `${d.id}:${r}`).toBe(true);
  });

  it('der Startpunkt ist begehbar und liegt in der Andockbucht', () => {
    expect(isWalkable(START.x, START.z)).toBe(true);
    expect(roomAt(START.x, START.z)).toBe('start');
  });

  it('erreicht vom Start aus jeden Raum (Flood-Fill)', () => {
    const step = 0.5, key = (x, z) => `${Math.round(x / step)},${Math.round(z / step)}`;
    const seen = new Set([key(START.x, START.z)]), reached = new Set(), queue = [[START.x, START.z]];
    while (queue.length) {
      const [x, z] = queue.pop();
      reached.add(roomAt(x, z));
      for (const [dx, dz] of [[step, 0], [-step, 0], [0, step], [0, -step]]) {
        const nx = x + dx, nz = z + dz, k = key(nx, nz);
        if (seen.has(k) || !isWalkable(nx, nz)) continue;
        seen.add(k); queue.push([nx, nz]);
      }
    }
    for (const id of IDS) expect(reached.has(id), id).toBe(true);
  });

  it('außerhalb der Station ist nichts begehbar', () => {
    const p = pxToWorld(1660, 920);
    expect(isWalkable(p.x, p.z)).toBe(false);
  });

  it('zwischen Werkstatt und Kreuzung ist außerhalb der Tür eine Wand', () => {
    // Wand bei px x=800, Tür liegt bei z≈385px; 60px darüber ist Wand
    const p = pxToWorld(800, 320);
    expect(isWalkable(p.x, p.z)).toBe(false);
  });

  it('hält Abstand zu Raumecken (Radius)', () => {
    const r = ROOMS.find((q) => q.id === 'start');
    expect(isWalkable(r.x1 - 0.3, r.z1 - 0.3, 0.6)).toBe(false);
    expect(isWalkable(r.x1 - 1.0, r.z1 - 1.0, 0.6)).toBe(true);
  });
});
