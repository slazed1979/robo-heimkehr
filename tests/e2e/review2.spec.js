import { test, expect } from '@playwright/test';
import { warteAufWelt } from './helpers.js';

test('Kisten: aus dem einzigen Sackgassen-Zustand hilft „Zurückstellen“ (Hebel außerhalb des Rasters)', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  const r = await page.evaluate(() => {
    const R = window.__robo.G.R.r2;
    for (const [c, rr, dc, dr] of [[0, 2, 1, 0], [1, 2, 1, 0], [1, 0, 1, 0], [2, 2, 1, 0], [2, 0, 0, 1], [2, 1, 1, 0], [3, 2, -1, 0], [2, 2, -1, 0]]) R.K.push(c, rr, dc, dr, true);
    const tot = JSON.stringify(R.K.state());
    const e = window.__robo.G.I.get('kisten:zurueck'), room = window.__robo.roomAt(e.x, e.z);
    return { tot, room, benutzt: window.__game.benutze('kisten:zurueck'), zurueck: JSON.stringify(R.K.state()) !== tot };
  });
  expect(r.room).not.toBe('lager');                       // erreichbar, egal wie die Kisten stehen
  expect(r.benutzt).toBe('ok'); expect(r.zurueck).toBe(true);
});

test('Lager hat nur einen Eingang (keine Tür zur Brücke)', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  expect(await page.evaluate(() => window.__robo.onFloor(14.2, 0))).toBe(false);
});

test('ohne ?debug ist der Spielzustand nicht von außen erreichbar', async ({ page }) => {
  await page.goto('/?capture');
  await page.waitForFunction(() => window.__papercraft && document.getElementById('laden')?.classList.contains('weg'), null, { timeout: 150000 });
  expect(await page.evaluate(() => typeof window.__robo === 'undefined' && typeof window.__game === 'undefined')).toBe(true);
});

test('geschlossener Rätselbogen reagiert nicht mehr auf Tasten', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  await page.evaluate(() => window.__game.benutze('tafel:kuehlung'));
  await page.locator('.bogen .gitter button[data-i="1"]').focus();
  const vor = await page.evaluate(() => JSON.stringify(window.__robo.G.R.r15.K.tiles()));
  await page.keyboard.press('Escape');
  await page.keyboard.press('Enter'); await page.keyboard.press('Space');
  expect(await page.evaluate(() => JSON.stringify(window.__robo.G.R.r15.K.tiles()))).toBe(vor);
});

test('Steuerungshilfe nennt nur Tasten, die es gibt', async ({ page }) => {
  await page.goto('/?debug');                               // ohne ?capture: dort blendet der Harness die Hilfe aus
  await warteAufWelt(page, 0, 1);
  await expect(page.locator('#hint')).toContainText('WASD');
  await expect(page.locator('#hint')).not.toContainText('Tab');
});
