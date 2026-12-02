import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('E benutzt das Objekt vor Pip; Klick ins Bild klappt die Welt nicht flach', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug&testding');
  await warteAufWelt(page, 0, 3);
  expect(await page.evaluate(() => window.__game.near())).toBe('testding');
  await page.keyboard.press('KeyE');
  await page.evaluate(() => window.__papercraft.step(0.5));
  expect(await page.evaluate(() => window.__game.S.has('testding'))).toBe(true);
  await page.mouse.click(400, 300);
  await page.evaluate(() => window.__papercraft.step(1));
  // Der Planet bleibt bis zum Abflug bewusst zugeklappt.
  expect(await page.evaluate(() => window.__robo.H.hinges.filter((h) => h.group.name !== 'planet').every((h) => h.open === 1))).toBe(true);
  expect(fehler).toEqual([]);
});
