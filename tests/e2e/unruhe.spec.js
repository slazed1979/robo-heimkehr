import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('drei gefundene Teile: Stufe 3, sechs Paneele abgeklappt, Meldung, keine Fehler', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  const r = await page.evaluate(() => { const S = window.__game.S; for (const p of ['antrieb', 'kuppel', 'huelle']) S.give(p); window.__papercraft.step(2);
    const U = window.__robo.G.R.unruhe; return { stufe: U.stufe(), ab: U.abgeklappt(), alarm: U.effekte().alarm }; });
  expect(r).toEqual({ stufe: 3, ab: 6, alarm: 0.6 });
  expect(fehler).toEqual([]);
});
