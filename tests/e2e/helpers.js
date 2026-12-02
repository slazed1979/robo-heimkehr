// Gemeinsame Helfer für die Browser-Tests.
export function sammleFehler(page) {
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  return fehler;
}
export async function warteAufWelt(page, timeout = 30000) {
  await page.waitForFunction(() => window.__papercraft && window.__papercraft.ready !== false && document.getElementById('laden')?.classList.contains('weg'), null, { timeout });
}
