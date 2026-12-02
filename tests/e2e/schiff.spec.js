import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('alle fünf Teile einsetzen macht das Schiff bereit; keine Schnitte am Schiff', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  const parts = ['antrieb', 'treibstoff', 'huelle', 'navkern', 'kuppel'];
  await page.evaluate((ps) => ps.forEach((p) => window.__game.S.give(p)), parts);   // Teile stammen aus den Rätseln (dort getestet)
  for (const p of parts) expect(await page.evaluate((id) => window.__game.benutze(`halter:${id}`), p), p).toBe('ok');
  await page.evaluate(() => window.__papercraft.step(2));
  expect(await page.evaluate(() => window.__game.S.ready())).toBe(true);
  await expect(page.locator('#ziel')).toContainText('Andockklammern');   // mit dem fertigen Schiff beginnt das Finale
  expect(await page.evaluate(() => window.__robo.cardClips(window.__robo.G.R.hangar.schiff.group).map((c) => `${c.a}/${c.b}`))).toEqual([]);
  expect(fehler).toEqual([]);
});
