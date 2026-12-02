import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('Kühlkreislauf lösen gibt Antriebsdüse und Chip A', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  expect(await page.evaluate(() => window.__game.benutze('tafel:kuehlung'))).toBe('ok');
  await expect(page.locator('.bogen.offen')).toHaveCount(1);
  for (const i of [1, 2, 2, 5, 8]) await page.locator(`.bogen .gitter button[data-i="${i}"]`).click();
  await expect(page.locator('.bogen.offen')).toHaveCount(0, { timeout: 5000 });
  expect(await page.evaluate(() => [window.__game.benutze('ding:antrieb'), window.__game.benutze('ding:chip1')])).toEqual(['ok', 'ok']);
  expect(await page.evaluate(() => [window.__game.S.has('antrieb'), window.__game.S.has('chip1')])).toEqual([true, true]);
  expect(fehler).toEqual([]);
});

test('Sicherungen richtig stellen öffnet die Klappe und gibt die Kuppel', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  expect(await page.evaluate(() => window.__game.benutze('kasten:sicherung'))).toBe('ok');
  await page.locator('.bogen .schalter button[data-i="0"]').click();
  await page.locator('.bogen .schalter button[data-i="2"]').click();
  await expect(page.locator('.bogen.offen')).toHaveCount(0, { timeout: 5000 });
  expect(await page.evaluate(() => window.__robo.M.klappeOst.isOpen())).toBe(true);
  expect(await page.evaluate(() => window.__game.benutze('ding:kuppel'))).toBe('ok');
  expect(await page.evaluate(() => window.__game.S.has('kuppel'))).toBe(true);
});
