import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('Station lädt ohne Fehler, dicht genug und schnell genug', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 60000, 6);
  const karten = await page.evaluate(() => window.__papercraft.cards());
  expect(karten).toBeGreaterThanOrEqual(150);   // Skill-Gesetz 8: dichte Welt
  expect(karten).toBeLessThanOrEqual(1200);
  const stats = await page.evaluate(() => window.__papercraft.printStats());
  // Ziel 8 s Ladezeit beim Spieler (lokal gemessen 2.9 s); der CI-Runner rendert ohne GPU ~3.6x langsamer (10.4 s).
  expect(stats.buildMs).toBeLessThan(process.env.CI ? 15000 : 8000);
  expect(await page.evaluate(() => window.__robo.station === true)).toBe(true);
  mkdirSync('frames', { recursive: true });
  await page.locator('canvas').screenshot({ path: 'frames/overview.png' });
  expect(fehler).toEqual([]);
});
