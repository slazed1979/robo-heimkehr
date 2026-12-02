import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('Pip steht am Start, ist detailliert und keine Karte schneidet eine andere', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 60000, 4);
  const info = await page.evaluate(() => ({ has: window.__papercraft.hasHero, pos: { x: window.__papercraft.heroPos.x, z: window.__papercraft.heroPos.z },
    start: window.__robo.START, teile: window.__robo.pip?.karten, clips: window.__papercraft.clips() }));
  expect(info.has).toBe(true);
  expect(Math.abs(info.pos.x - info.start.x)).toBeLessThan(0.5);
  expect(Math.abs(info.pos.z - info.start.z)).toBeLessThan(0.5);
  expect(info.teile).toBeGreaterThanOrEqual(30);
  expect(info.clips.map((c) => `${c.a} / ${c.b} (${c.at})`)).toEqual([]);
  mkdirSync('frames', { recursive: true });
  await page.locator('canvas').screenshot({ path: 'frames/pip.png' });
  expect(fehler).toEqual([]);
});
