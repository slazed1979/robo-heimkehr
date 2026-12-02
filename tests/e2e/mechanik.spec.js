import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('Schott ist zu, öffnet sich beim Annähern und lässt Pip in den Hangar', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  const z = await page.evaluate(() => window.__robo.M.schott.z);
  expect(await page.evaluate((z) => window.__robo.H.walk.surface(2.8, z) === null, z)).toBe(true);   // zu: blockiert
  await page.evaluate(() => { window.__game.teleport('schott'); window.__papercraft.step(2); });
  expect(await page.evaluate(() => window.__robo.M.schott.isOpen())).toBe(true);
  expect(await page.evaluate((z) => window.__robo.H.walk.surface(2.8, z) !== null, z)).toBe(true);
  expect(await page.evaluate(() => window.__game.S.flag('hangar_gesehen'))).toBe(true);
  expect(fehler).toEqual([]);
});

test('Klappe und Tresor öffnen sich, ohne dass Karten sich schneiden', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  const r = await page.evaluate(() => {
    const M = window.__robo.M, out = {};
    for (const [name, m] of [['klappe', M.klappeWest], ['tresor', M.tresor]]) {
      out[name + '0'] = m.isOpen(); m.open(); window.__papercraft.step(1.5); out[name + '1'] = m.isOpen();
      out[name + 'clips'] = window.__robo.cardClips(m.group).length;
    }
    return out;
  });
  expect(r).toEqual({ klappe0: false, klappe1: true, klappeclips: 0, tresor0: false, tresor1: true, tresorclips: 0 });
});

test('Tresordeckel: zu, halb und offen ohne Schnitt', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  const r = await page.evaluate(() => { const T = window.__robo.M.tresor, out = []; out.push(window.__robo.cardClips(T.group).map((c) => `${c.a}/${c.b}`));
    T.open(); window.__papercraft.step(0.25); out.push(window.__robo.cardClips(T.group).map((c) => `${c.a}/${c.b}`)); return out; });
  expect(r).toEqual([[], []]);
});
