import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('Titelbild mit „Spiel starten“ (ohne ?capture), Start schließt es und schaltet den Ton frei', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?debug');
  await warteAufWelt(page, 0, 1);
  await expect(page.locator('.bogen.offen h2')).toHaveText('Robo-Heimkehr');
  await page.locator('.bogen.offen button.start').click();
  await expect(page.locator('.bogen.offen')).toHaveCount(0);
  expect(await page.evaluate(() => !!window.__robo.G.ton.ctx)).toBe(true);
  expect(fehler).toEqual([]);
});

test('Tipp unter dem Ziel; Kühlkreislauf-Bogen hat Zurücksetzen', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  await page.evaluate(() => { window.__game.S.setFlag('hangar_gesehen'); window.__game.tick(); });
  await expect(page.locator('#ziel .tipp')).toContainText('Reaktorraum');
  await page.evaluate(() => window.__game.benutze('tafel:kuehlung'));
  const vor = await page.evaluate(() => JSON.stringify(window.__robo.G.R.r15.K.tiles()));
  await page.locator('.bogen .gitter button[data-i="4"]').click();
  await page.locator('.bogen button.zuruecksetzen').click();
  expect(await page.evaluate(() => JSON.stringify(window.__robo.G.R.r15.K.tiles()))).toBe(vor);
});
