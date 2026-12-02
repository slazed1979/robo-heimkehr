// Zusätzliche Eingaben über die des Harness hinaus (WASD/Pfeile laufen dort).
// Q / R: Kamera weich nach links / rechts schwenken. Der Harness erlaubt ±12° (die Welt ist für diese Blickrichtung
// gedruckt und gefüllt), daher Schritte von 12° bis zum Anschlag; beim nächsten Druck in Gegenrichtung zurück.
export const SCHWENK = 12;

export function installInput(H) {
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (e.code === 'KeyQ') H.view.tyaw = Math.max(-SCHWENK, H.view.tyaw - SCHWENK);
    else if (e.code === 'KeyR') H.view.tyaw = Math.min(SCHWENK, H.view.tyaw + SCHWENK);
  });
}
