// Gemeinsame Helfer für die Browser-Tests.
export function sammleFehler(page) {
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  return fehler;
}
/** Wartet, bis die Welt gebaut ist. Mit `sekunden` wird die Spieluhr deterministisch vorgespult (restart + step):
 *  ohne Grafikkarte rendert der Test-Browser langsam, und die Echtzeit-Uhr läuft pro Bild höchstens 0,05 s. */
export async function warteAufWelt(page, _timeout = 0, sekunden = 0) {
  const timeout = 150000;           // unter Last (mehrere Browser, CI) dauert der Aufbau deutlich länger
  await page.waitForFunction(() => window.__papercraft && document.getElementById('laden')?.classList.contains('weg'), null, { timeout });
  if (sekunden > 0) await page.evaluate((s) => { window.__papercraft.restart(); window.__papercraft.step(s); }, sekunden);
}
