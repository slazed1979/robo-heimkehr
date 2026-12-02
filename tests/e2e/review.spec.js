import { test, expect } from '@playwright/test';
import { warteAufWelt } from './helpers.js';

test('Ladebildschirm steht schon im HTML, bevor das Skript baut', async ({ request }) => {
  const html = await (await request.get('/')).text();
  expect(html).toMatch(/<div id="laden">[^<]*faltet sich auf/);
});

test('echte Schleife: ein hängender Rahmen von 3 s lässt Pip nicht springen', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  await page.evaluate(() => window.__papercraft.resume());
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(300);
  const a = await page.evaluate(() => window.__game.pos());
  await page.evaluate(() => { const t = performance.now(); while (performance.now() - t < 3000) {} });   // Hauptthread hängt 3 s
  await page.waitForTimeout(150);
  const b = await page.evaluate(() => window.__game.pos());
  await page.keyboard.up('KeyW');
  expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeLessThan(1.5);
});

test('Fenster nach dem Laden verkleinern: Pip bleibt im Bild und im Schärfeband', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  await page.setViewportSize({ width: 1100, height: 700 });
  await page.evaluate(() => window.__papercraft.step(1));
  const s = await page.evaluate(() => window.__game.screen());
  expect(Math.abs(s.x)).toBeLessThan(0.9); expect(Math.abs(s.y)).toBeLessThan(0.9);
  expect(await page.evaluate(() => window.__game.scharf())).toBe(true);
});
