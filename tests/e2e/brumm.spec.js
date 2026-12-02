import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('Ölkanne → Brumm → Kisten schieben → Treibstoffzelle und Chip B', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  expect(await page.evaluate(() => window.__game.benutze('ding:oelkanne'))).toBe('ok');
  expect(await page.evaluate(() => window.__game.benutze('helfer:brumm'))).toBe('ok');
  expect(await page.evaluate(() => window.__game.S.flag('brumm_ok'))).toBe(true);
  // Lösung: [Pip-Zelle, Richtung] wie ein Spieler – Pip stellt sich in die Zelle, schaut zur Kiste, drückt E
  const ok = await page.evaluate(() => {
    const R = window.__robo.G.R.r2, pc = window.__papercraft, zuege = [[0, 2, 1, 0], [1, 2, 1, 0], [2, 2, 1, 0], [3, 2, 0, -1]], out = [];
    for (const [c, r, dc, dr] of zuege) {
      const [x, z] = R.mitte(c, r); pc.place(x, z); pc.step(0.1);
      const b = R.K.at(c + dc, r + dr); out.push(window.__game.benutze2 ? '' : window.__robo.G.I.get(`kiste:${b.id}`).use(window.__game.S, { x, z, heading: 0 }) ?? 'ok');
      pc.step(0.6);
    }
    return R.K.solved();
  });
  expect(ok).toBe(true);
  expect(await page.evaluate(() => [window.__game.benutze('ding:treibstoff'), window.__game.benutze('ding:chip2')])).toEqual(['ok', 'ok']);
  expect(await page.evaluate(() => [window.__game.S.has('treibstoff'), window.__game.S.has('chip2')])).toEqual([true, true]);
  expect(fehler).toEqual([]);
});

test('schwere Kiste ohne Brumm bewegt sich nicht; Zurückstellen stellt den Start her', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  const r = await page.evaluate(() => {
    const R = window.__robo.G.R.r2, S = window.__game.S, vor = JSON.stringify(R.K.state());
    const [x, z] = R.mitte(3, 2); window.__robo.G.I.get('kiste:a').use(S, { x, z });
    const nachSchwer = JSON.stringify(R.K.state());
    const [x2, z2] = R.mitte(0, 2); window.__robo.G.I.get('kiste:c').use(S, { x: x2, z: z2 });
    window.__robo.G.I.get('kisten:zurueck').use(S, {});
    return [vor === nachSchwer, JSON.stringify(R.K.state()) === vor];
  });
  expect(r).toEqual([true, true]);
});
