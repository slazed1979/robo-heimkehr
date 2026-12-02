import { test, expect } from '@playwright/test';

test('Seite lädt ohne Fehler', async ({ page }) => {
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  await page.goto('/');
  await page.waitForFunction(() => !!window.__papercraft, null, { timeout: 120000 });
  await expect(page.locator('canvas')).toHaveCount(1);
  expect(fehler).toEqual([]);
});
