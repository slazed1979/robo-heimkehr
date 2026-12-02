import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('nach der ersten Taste läuft der Ton; Ereignisse erklingen; Regler wirken', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  await page.keyboard.press('KeyQ');
  expect(await page.evaluate(() => !!window.__robo.G.ton.ctx)).toBe(true);
  const vor = await page.evaluate(() => ({ ...window.__robo.G.ton.zaehler }));
  await page.evaluate(() => window.__game.benutze('ding:oelkanne'));
  await page.keyboard.down('KeyW'); await page.evaluate(() => window.__papercraft.step(1.5)); await page.keyboard.up('KeyW');
  const nach = await page.evaluate(() => ({ ...window.__robo.G.ton.zaehler }));
  expect(nach.aufheben ?? 0).toBeGreaterThan(vor.aufheben ?? 0);
  expect(nach.schritt ?? 0).toBeGreaterThan(vor.schritt ?? 0);
  await page.keyboard.press('Escape');
  await page.locator('.pause input[name="musik"]').fill('0');
  await page.locator('.pause input[name="effekte"]').fill('0.5');
  const g = await page.evaluate(() => window.__robo.G.ton.lautstaerke());
  expect(g).toEqual({ musik: 0, effekte: 0.5 });
  expect(fehler).toEqual([]);
});

test('ohne Web Audio läuft das Spiel stumm und fehlerfrei', async ({ page }) => {
  await page.addInitScript(() => { delete window.AudioContext; delete window.webkitAudioContext; });
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  await page.keyboard.press('KeyQ');
  await page.evaluate(() => window.__game.benutze('ding:oelkanne'));
  expect(fehler).toEqual([]);
});
