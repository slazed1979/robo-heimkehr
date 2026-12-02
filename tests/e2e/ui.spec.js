import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('Papierbogen sperrt das Laufen, Esc schließt ihn', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  await page.evaluate(() => window.__game.bogen('Probe'));
  await expect(page.locator('.bogen.offen')).toHaveCount(1);
  const a = await page.evaluate(() => window.__game.pos());
  await page.keyboard.down('KeyW'); await page.evaluate(() => window.__papercraft.step(1)); await page.keyboard.up('KeyW');
  const b = await page.evaluate(() => window.__game.pos());
  expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeLessThan(0.05);
  await page.keyboard.press('Escape');
  await expect(page.locator('.bogen.offen')).toHaveCount(0);
  await expect(page.locator('.pause.offen')).toHaveCount(0);   // Esc schloss den Bogen, nicht das Pause-Menü geöffnet
  expect(fehler).toEqual([]);
});

test('Esc öffnet und schließt das Pause-Menü; Ziel und Inventar sind sichtbar', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  await expect(page.locator('#ziel')).toContainText('Hangar');
  await expect(page.locator('#inventar .slot')).toHaveCount(5);
  await page.keyboard.press('Escape');
  await expect(page.locator('.pause.offen')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('.pause.offen')).toHaveCount(0);
});

test('Hinweis „E – …“ erscheint nur in Reichweite', async ({ page }) => {
  await page.goto('/?capture&debug&testding');
  await warteAufWelt(page, 0, 2);
  await page.evaluate(() => window.__game.tick());
  await expect(page.locator('#aktion')).toContainText('E');
  await page.evaluate(() => { window.__game.teleport('kreuz'); window.__game.tick(); });
  await expect(page.locator('#aktion')).toBeHidden();
});
