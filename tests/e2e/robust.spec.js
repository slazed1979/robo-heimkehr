import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

const pos = (page) => page.evaluate(() => window.__game.pos());

test('Fokusverlust mit gedrückter Taste: Pip läuft nicht weiter', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 60000, 2);
  await page.keyboard.down('KeyW');
  await page.evaluate(() => { window.dispatchEvent(new Event('blur')); window.__papercraft.step(0.5); });
  const a = await pos(page);
  await page.evaluate(() => window.__papercraft.step(1.5));
  const b = await pos(page);
  await page.keyboard.up('KeyW');
  expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeLessThan(0.3);
});

test('kleines Fenster 1280x720: Pip ist im Bild, keine Fehler', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 60000, 3);
  const s = await page.evaluate(() => window.__game.screen());
  expect(s.x).toBeGreaterThan(-0.9); expect(s.x).toBeLessThan(0.9);
  expect(s.y).toBeGreaterThan(-0.9); expect(s.y).toBeLessThan(0.9);
  expect(fehler).toEqual([]);
});

test('langer Rahmen (Tab im Hintergrund): kein Sprung', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 60000, 2);
  await page.keyboard.down('KeyW');
  const a = await pos(page);
  await page.evaluate(() => window.__game.frame(3));          // ein einzelner Echtzeit-Rahmen von 3 s
  const b = await pos(page);
  await page.keyboard.up('KeyW');
  expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeLessThan(1);
});
