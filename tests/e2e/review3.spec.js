import { test, expect } from '@playwright/test';
import { warteAufWelt } from './helpers.js';
const ready = async (page) => { await page.goto('/?capture&debug'); await warteAufWelt(page, 0, 2); };
const schiff = (page) => page.evaluate(() => { const S = window.__game.S; for (const p of ['antrieb', 'treibstoff', 'huelle', 'navkern', 'kuppel']) { S.give(p); S.install(p); } window.__papercraft.step(0.5); });

test('Erschütterung bewegt die Kamera beim Rendern wirklich', async ({ page }) => {
  await ready(page);
  const d = await page.evaluate(() => {
    const pc = window.__papercraft, S = window.__game.S, pos = [];
    for (const p of ['antrieb', 'treibstoff', 'huelle', 'navkern', 'kuppel']) S.give(p);
    window.__robo.H.scene.onBeforeRender = (r, s, cam) => pos.push(cam.position.clone());
    window.__robo.G.R.unruhe.schuettle();
    for (let i = 0; i < 6; i++) pc.step(0.03);
    const ruhig = pos.length; pc.step(1.0); window.__robo.H.scene.onBeforeRender = () => {};
    let max = 0; for (let i = 1; i < ruhig; i++) max = Math.max(max, pos[i].distanceTo(pos[i - 1])); return max;
  });
  expect(d).toBeGreaterThan(0.01);
});

test('Kollaps und Rücksetzpunkt lösen keinen Klappgeräusch-Schwall aus', async ({ page }) => {
  await ready(page);
  await page.keyboard.press('KeyQ');
  await schiff(page);
  const n = await page.evaluate(() => { const T = window.__robo.G.ton, vor = T.zaehler.flap || 0, F = window.__robo.G.R.finale.F;
    window.__papercraft.step(F.restzeit() + 3.5); return (T.zaehler.flap || 0) - vor; });
  expect(n).toBeLessThanOrEqual(40);
});

test('Hebeltafeln liegen sichtbar (zeigen nach oben), Hebel zeigen zur Kamera', async ({ page }) => {
  await ready(page);
  const r = await page.evaluate(() => { const THREE = window.__robo.H.THREE, v = new THREE.Vector3(), out = [];
    for (let i = 0; i < 3; i++) { const t = window.__robo.H.scene.getObjectByName(`hebel tafel ${i}`); t.getWorldDirection(v); out.push(+v.y.toFixed(2)); const a = window.__robo.H.scene.getObjectByName(`hebel ${i}`); a.getWorldDirection(v); out.push(+v.z.toFixed(2)); } return out; });
  for (let i = 0; i < 3; i++) { expect(r[i * 2]).toBeGreaterThan(0.9); expect(r[i * 2 + 1]).toBeGreaterThan(0.9); }
});

test('nach dem Einsteigen ist Pip nicht mehr steuerbar', async ({ page }) => {
  await ready(page);
  await schiff(page);
  for (const i of [2, 0, 1]) await page.evaluate((k) => window.__game.benutze(`hebel:${k}`), i);
  await page.evaluate(() => window.__game.benutze('schiff:einsteigen'));
  const a = await page.evaluate(() => window.__game.pos());
  await page.keyboard.down('KeyS'); await page.evaluate(() => window.__papercraft.step(1)); await page.keyboard.up('KeyS');
  const b = await page.evaluate(() => window.__game.pos());
  expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeLessThan(0.05);
});

test('Planet ist vor dem Abflug unsichtbar, danach sichtbar', async ({ page }) => {
  await ready(page);
  await schiff(page);
  const vor = await page.evaluate(() => { window.__papercraft.step(5); return window.__robo.H.scene.getObjectByName('planet').visible; });
  for (const i of [2, 0, 1]) await page.evaluate((k) => window.__game.benutze(`hebel:${k}`), i);
  await page.evaluate(() => { window.__game.benutze('schiff:einsteigen'); window.__papercraft.step(2); });
  expect([vor, await page.evaluate(() => window.__robo.H.scene.getObjectByName('planet').visible)]).toEqual([false, true]);
});
