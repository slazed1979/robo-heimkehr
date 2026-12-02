import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('Ventil → Klappe → Batterie → Funke → Brenner; Passage im Takt; Hüllenplatte', async ({ page }) => {
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  const b = (id) => page.evaluate((i) => window.__game.benutze(i), id);
  expect(await b('klappe:west')).toBe('ok');
  expect(await page.evaluate(() => window.__robo.M.klappeWest.isOpen())).toBe(false);   // Dampf noch an
  expect(await b('ventil:dampf')).toBe('ok');
  expect(await b('klappe:west')).toBe('ok');
  expect(await b('ding:batterie')).toBe('ok');
  expect(await b('helfer:funke')).toBe('ok');
  expect(await page.evaluate(() => window.__game.S.has('brenner'))).toBe(true);
  // Durch die Passage: in jedem Abschnitt auf ein sicheres Fenster warten, dann hinein
  const durch = await page.evaluate(() => {
    const P = window.__robo.G.R.r3, pc = window.__papercraft;
    for (let s = 0; s < 4; s++) {
      const warte = ((1.0 - P.R.phase(s, pc.time)) % 2.4 + 2.4) % 2.4; if (warte > 0.01) pc.step(warte);   // auf Phase 1.0: sicher für ≥ 0.8 s
      pc.place(P.R.mitte(s), P.zP); pc.step(0.3);
      if (P.R.abschnittBei(pc.heroPos.x) !== s) return `zurückgeschoben in ${s}`;
    }
    return 'durch';
  });
  expect(durch).toBe('durch');
  expect(await b('platte:huelle')).toBe('ok');
  expect(await page.evaluate(() => window.__game.S.has('huelle'))).toBe(true);
  expect(fehler).toEqual([]);
});

test('ein Dampfstoß schiebt Pip an den Planken-Anfang zurück', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  const x = await page.evaluate(() => {
    const P = window.__robo.G.R.r3, pc = window.__papercraft;
    const warte = ((0.1 - P.R.phase(2, pc.time)) % 2.4 + 2.4) % 2.4; if (warte > 0.01) pc.step(warte);   // früh im Stoß (Phase 0.1)
    pc.place(P.R.mitte(2), P.zP); pc.step(0.1);
    return [pc.heroPos.x, P.x0];
  });
  expect(Math.abs(x[0] - (x[1] + 0.8))).toBeLessThan(0.5);
});
