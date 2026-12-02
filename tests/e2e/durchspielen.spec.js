import { test, expect } from '@playwright/test';
import { sammleFehler, warteAufWelt } from './helpers.js';

test('das ganze Level durchspielen – nur Benutzen, Laufen und Rätselknöpfe, keine Zustands-Abkürzung', async ({ page }) => {
  test.setTimeout(900000);
  const fehler = sammleFehler(page);
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  const t0 = Date.now();
  const b = async (id) => expect(await page.evaluate((i) => window.__game.benutze(i), id), id).toBe('ok');
  const bogenZu = () => expect(page.locator('.bogen.offen')).toHaveCount(0, { timeout: 8000 });
  // Hangar ansehen (Schott öffnet sich beim Annähern)
  await page.evaluate(() => { window.__game.teleport('schott'); window.__papercraft.step(1.5); });
  expect(await page.evaluate(() => window.__game.S.goal())).toBe('ziel.teile');
  // Brumm + Kisten
  await b('ding:oelkanne'); await b('helfer:brumm');
  const geloest = await page.evaluate(() => { const R = window.__robo.G.R.r2, pc = window.__papercraft;
    for (const [c, r, dc, dr] of [[0, 2, 1, 0], [1, 2, 1, 0], [2, 2, 1, 0], [3, 2, 0, -1]]) { const [x, z] = R.mitte(c, r); pc.place(x, z); pc.step(0.2);
      const k = R.K.at(c + dc, r + dr); window.__robo.G.I.get(`kiste:${k.id}`).use(window.__game.S, window.__robo.G.ctx()); pc.step(0.4); }
    return R.K.solved(); });
  expect(geloest).toBe(true);
  await b('ding:treibstoff'); await b('ding:chip2');
  // Kühlkreislauf
  await b('tafel:kuehlung'); for (const i of [1, 2, 2, 5, 8]) await page.locator(`.bogen .gitter button[data-i="${i}"]`).click(); await bogenZu();
  await b('ding:antrieb'); await b('ding:chip1');
  // Sicherungen
  await b('kasten:sicherung'); await page.locator('.bogen .schalter button[data-i="0"]').click(); await page.locator('.bogen .schalter button[data-i="2"]').click(); await bogenZu();
  await b('ding:kuppel');
  // Funke + Passage
  await b('ventil:dampf'); await b('klappe:west'); await b('ding:batterie'); await b('helfer:funke');
  expect(await page.evaluate(() => { const P = window.__robo.G.R.r3, pc = window.__papercraft;
    for (let s = 0; s < 4; s++) { const w = ((1.0 - P.R.phase(s, pc.time)) % 2.4 + 2.4) % 2.4; if (w > 0.01) pc.step(w); pc.place(P.R.mitte(s), P.zP); pc.step(0.3); if (P.R.abschnittBei(pc.heroPos.x) !== s) return false; }
    return true; })).toBe(true);
  await b('platte:huelle');
  // Echo + Code
  await b('helfer:echo');
  await b('konsole:code'); for (const s of ['stern', 'welle', 'zahnrad', 'dreieck']) await page.locator(`.bogen .tasten button[data-s="${s}"]`).click(); await bogenZu();
  await b('ding:navkern');
  // Einsetzen
  for (const p of ['antrieb', 'treibstoff', 'huelle', 'navkern', 'kuppel']) await b(`halter:${p}`);
  expect(await page.evaluate(() => window.__game.S.ready())).toBe(true);
  await page.evaluate(() => window.__game.tick());
  await expect(page.locator('#ziel')).toContainText('Andockklammern');   // mit dem fertigen Schiff beginnt das Finale
  console.log(`Durchlauf (Testbrowser, ohne GPU): ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  expect(fehler).toEqual([]);
});

test('Helfer geben gestufte Hinweise: Bitte, dann drei Stufen bis zur Lösung', async ({ page }) => {
  await page.goto('/?capture&debug');
  await warteAufWelt(page, 0, 2);
  const sag = () => page.evaluate(() => { window.__game.benutze('helfer:brumm'); return window.__robo.U.zuletzt.text; });
  expect(await sag()).toContain('Rad klemmt');
  expect(await sag()).toContain('Öl');
  await sag();
  expect(await sag()).toContain('Andockbucht (Süden)');
  expect(await sag()).toContain('Andockbucht (Süden)');                   // bleibt auf der Lösungsstufe
});
