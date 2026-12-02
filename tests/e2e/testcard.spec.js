import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('Testkarte lädt ohne Fehler und zeigt Papierteile', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?test&capture&debug');
  await warteAufWelt(page, 30000, 4);
  const karten = await page.evaluate(() => window.__papercraft.cards());
  expect(karten).toBeGreaterThanOrEqual(3);
  expect(await page.evaluate(() => window.__robo?.testkarte === true)).toBe(true);
  mkdirSync('frames', { recursive: true });
  await page.locator('canvas').screenshot({ path: 'frames/testcard.png' });
  expect(fehler).toEqual([]);
});
