import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

const IDS = ['start', 'sued', 'kreuz', 'nord', 'schott', 'hangar', 'bruch', 'reaktor', 'werkstatt', 'lager', 'bruecke', 'funk', 'rohr_west', 'rohr_ost'];

test('Q und R schwenken die Kamera weich nach links und rechts', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 60000, 2);
  await page.keyboard.press('KeyQ');
  await page.evaluate(() => window.__papercraft.step(1.5));
  expect(await page.evaluate(() => window.__game.yaw())).toBeLessThan(-10);
  await page.keyboard.press('KeyR'); await page.keyboard.press('KeyR');
  await page.evaluate(() => window.__papercraft.step(1.5));
  expect(await page.evaluate(() => window.__game.yaw())).toBeGreaterThan(10);
  expect(fehler).toEqual([]);
});

test('Debug-Teleport erreicht jeden Raum', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 60000, 2);
  const res = await page.evaluate((ids) => ids.map((id) => { window.__game.teleport(id); return [id, window.__game.pos().room]; }), IDS);
  for (const [id, room] of res) expect(room, id).toBe(id);
});
