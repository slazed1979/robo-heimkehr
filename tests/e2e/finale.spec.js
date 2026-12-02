import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

const fertigesSchiff = (page) => page.evaluate(() => { const S = window.__game.S; for (const p of ['antrieb', 'treibstoff', 'huelle', 'navkern', 'kuppel']) { S.give(p); S.install(p); } window.__papercraft.step(0.5); });

test('Schiff komplett → Countdown → Hebel in Reihenfolge → einsteigen → Ende-Bogen genau einmal', async ({ page }) => {
  test.setTimeout(400000);
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  await fertigesSchiff(page);
  await expect(page.locator('#countdown')).toBeVisible();
  expect(await page.evaluate(() => window.__robo.G.R.finale.F.phase())).toBe('countdown');
  expect(await page.evaluate(() => window.__game.benutze('hebel:0'))).toBe('ok');             // falsch (zuerst 2)
  expect(await page.evaluate(() => window.__robo.G.R.finale.F.gezogen())).toEqual([]);
  for (const i of [2, 0, 1]) expect(await page.evaluate((k) => window.__game.benutze(`hebel:${k}`), i)).toBe('ok');
  expect(await page.evaluate(() => window.__robo.G.R.finale.F.phase())).toBe('geloest');
  expect(await page.evaluate(() => window.__game.benutze('schiff:einsteigen'))).toBe('ok');
  await page.evaluate(() => window.__papercraft.step(7));
  await expect(page.locator('.bogen.offen h2')).toHaveText('Level 1 geschafft!');
  await page.evaluate(() => { window.__robo.G.I.get('schiff:einsteigen').use(window.__game.S, {}); window.__papercraft.step(7); });
  expect(await page.evaluate(() => window.__robo.G.siege)).toBe(1);
  expect(fehler).toEqual([]);
});

test('Zeit abgelaufen → Kollaps → Rücksetzpunkt mit komplettem Schiff', async ({ page }) => {
  test.setTimeout(400000);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  await fertigesSchiff(page);
  await page.evaluate(() => window.__game.benutze('hebel:2'));
  await page.evaluate(() => { const F = window.__robo.G.R.finale.F; window.__papercraft.step(F.restzeit() + 0.5); });
  expect(await page.evaluate(() => window.__robo.G.R.finale.F.phase())).toBe('kollaps');
  await page.evaluate(() => window.__papercraft.step(3));
  const r = await page.evaluate(() => ({ phase: window.__robo.G.R.finale.F.phase(), rest: window.__robo.G.R.finale.F.restzeit(), ready: window.__game.S.ready(), gezogen: window.__robo.G.R.finale.F.gezogen(), raum: window.__game.pos().room }));
  expect(r.phase).toBe('countdown'); expect(r.rest).toBeGreaterThan(88); expect(r.ready).toBe(true); expect(r.gezogen).toEqual([]); expect(r.raum).toBe('hangar');
});

test('Pause hält den Countdown an', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  await fertigesSchiff(page);
  await page.keyboard.press('Escape');
  const a = await page.evaluate(() => window.__robo.G.R.finale.F.restzeit());
  await page.evaluate(() => window.__papercraft.step(5));
  expect(await page.evaluate(() => window.__robo.G.R.finale.F.restzeit())).toBe(a);
});
