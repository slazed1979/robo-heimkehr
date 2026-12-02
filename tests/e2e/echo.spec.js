import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('Echo mit beiden Chips verrät den Code; Konsole öffnet den Tresor; Navigationskern', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  expect(await page.evaluate(() => window.__game.benutze('helfer:echo'))).toBe('ok');   // ohne Chips: Bitte
  expect(await page.evaluate(() => window.__game.S.flag('echo_ok'))).toBe(false);
  await page.evaluate(() => { window.__game.S.give('chip1'); window.__game.S.give('chip2'); });   // Chips kommen aus Rätsel 1 und 2 (dort getestet)
  expect(await page.evaluate(() => window.__game.benutze('helfer:echo'))).toBe('ok');
  expect(await page.evaluate(() => window.__game.S.flag('echo_ok'))).toBe(true);
  expect(await page.evaluate(() => window.__robo.U.zuletzt.text)).toContain('Stern, Welle, Zahnrad, Dreieck');   // die Blase selbst verschwindet nach 5 s
  expect(await page.evaluate(() => window.__game.benutze('konsole:code'))).toBe('ok');
  for (const s of ['welle', 'stern', 'zahnrad', 'dreieck']) await page.locator(`.bogen .tasten button[data-s="${s}"]`).click();
  await expect(page.locator('.bogen .info')).toContainText('falsch');
  for (const s of ['stern', 'welle', 'zahnrad', 'dreieck']) await page.locator(`.bogen .tasten button[data-s="${s}"]`).click();
  await expect(page.locator('.bogen.offen')).toHaveCount(0, { timeout: 5000 });
  expect(await page.evaluate(() => window.__robo.M.tresor.isOpen())).toBe(true);
  expect(await page.evaluate(() => window.__game.benutze('ding:navkern'))).toBe('ok');
  expect(await page.evaluate(() => window.__game.S.has('navkern'))).toBe(true);
  expect(fehler).toEqual([]);
});
