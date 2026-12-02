import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

async function setup(page) {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 60000, 3);
  return fehler;
}
const pos = (page) => page.evaluate(() => ({ x: window.__papercraft.heroPos.x, z: window.__papercraft.heroPos.z }));
async function halte(page, keys, sek) {
  for (const k of keys) await page.keyboard.down(k);
  await page.evaluate((s) => window.__papercraft.step(s), sek);
  for (const k of keys) await page.keyboard.up(k);
  await page.evaluate(() => window.__papercraft.step(0.3));
}

test('W läuft nach Norden (Bildschirm oben)', async ({ page }) => {
  const fehler = await setup(page);
  const a = await pos(page);
  await halte(page, ['KeyW'], 1.2);
  const b = await pos(page);
  expect(b.z).toBeLessThan(a.z - 1);
  expect(fehler).toEqual([]);
});

test('Pip läuft nie durch eine Wand', async ({ page }) => {
  await setup(page);
  await halte(page, ['KeyA'], 3);                         // nach links gegen die Wand der Andockbucht
  const p = await pos(page);
  expect(await page.evaluate(({ x, z }) => window.__robo.onFloor(x, z), p)).toBe(true);
  const start = await page.evaluate(() => window.__robo.START);
  expect(p.x).toBeGreaterThan(start.x - 6);               // die Bucht ist ~9 breit: er bleibt drin
});

test('diagonal in die Ecke und wieder heraus: bleibt nicht hängen', async ({ page }) => {
  await setup(page);
  await halte(page, ['KeyS', 'KeyD'], 3);
  const a = await pos(page);
  await halte(page, ['KeyW'], 1);
  const b = await pos(page);
  expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeGreaterThan(0.8);
});
