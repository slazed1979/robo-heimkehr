// Rätselbögen: Kühlkreislauf (3×3 Rohre) und Sicherungen (3 Schalter, 3 Lampen). Zeichnung als Tinte auf Karton (SVG).
import { BITS } from '../game/puzzles/kuehlung.js';

const { N, O, S, W } = BITS;
const pipe = (m, wet) => {
  const c = wet ? '#4f8a88' : '#9fa8bb', seg = [];
  if (m & N) seg.push('M50 50V2'); if (m & O) seg.push('M50 50H98'); if (m & S) seg.push('M50 50V98'); if (m & W) seg.push('M50 50H2');
  return `<path d="${seg.join('')}" stroke="#2b2633" stroke-width="30" stroke-linecap="round" opacity=".75"/><path d="${seg.join('')}" stroke="${c}" stroke-width="22" stroke-linecap="round"/><circle cx="50" cy="50" r="13" fill="${wet ? '#8fc6cf' : '#c9cfdb'}" stroke="#2b2633" stroke-width="2"/>`;
};

export function kuehlungBogen(U, K, onSolved) {
  U.bogen.open({ titel: 'Kühlkreislauf', render(el) {
    el.innerHTML = '<p style="margin:0 0 8px">Drehe die Rohrstücke, bis Kühlmittel vom Tank (links oben) zum Reaktor (rechts unten) fließt.</p><div class="gitter" style="display:grid;grid-template-columns:repeat(3,88px);gap:6px;justify-content:center"></div>';
    const g = el.querySelector('.gitter');
    const draw = () => {
      const f = K.flows(), t = K.tiles();
      g.innerHTML = t.map((m, i) => `<button data-i="${i}" aria-label="Rohr ${i + 1} drehen" style="width:88px;height:88px;padding:0;background:#e4d4b8"><svg viewBox="0 0 100 100" width="84" height="84">${pipe(m, f[i])}</svg></button>`).join('');
      if (K.solved()) { onSolved(); setTimeout(() => U.bogen.close(), 600); }
    };
    g.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || K.solved()) return; K.rotate(Number(b.dataset.i)); draw(); });
    const z = document.createElement('button'); z.className = 'zuruecksetzen'; z.textContent = 'Zurücksetzen'; z.onclick = () => { K.reset(); draw(); }; el.appendChild(z);
    draw();
  } });
}

export function sicherungBogen(U, K, onSolved) {
  U.bogen.open({ titel: 'Sicherungskasten', render(el) {
    el.innerHTML = '<p style="margin:0 0 8px">Drei Schalter, drei Lampen. Jede Lampe zeigt einen richtig gestellten Schalter.</p><div class="lampen" style="display:flex;gap:18px;justify-content:center;margin:6px 0 12px"></div><div class="schalter" style="display:flex;gap:12px;justify-content:center"></div>';
    const L = el.querySelector('.lampen'), Sw = el.querySelector('.schalter');
    const draw = () => {
      const n = K.lights();
      L.innerHTML = [0, 1, 2].map((i) => `<svg width="34" height="34"><circle cx="17" cy="17" r="13" fill="${i < n ? '#e0a446' : '#717c93'}" stroke="#2b2633" stroke-width="2"/></svg>`).join('');
      Sw.innerHTML = [0, 1, 2].map((i) => `<button data-i="${i}">${K.get(i) ? 'Ein ▲' : 'Aus ▼'}</button>`).join('');
      if (K.solved()) { onSolved(); setTimeout(() => U.bogen.close(), 600); }
    };
    Sw.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || K.solved()) return; K.toggle(Number(b.dataset.i)); draw(); });
    const z = document.createElement('button'); z.className = 'zuruecksetzen'; z.textContent = 'Zurücksetzen'; z.onclick = () => { [0, 1, 2].forEach((i) => K.set(i, false)); draw(); }; el.appendChild(z);
    draw();
  } });
}

// Symbole des Tresorcodes als Tinte auf Karton
export const SYMBOL_SVG = {
  stern: '<path d="M20 4l4.7 10 10.8 1.2-8 7.4 2.2 10.6L20 28l-9.7 5.2 2.2-10.6-8-7.4L15.3 14z" fill="#e0a446" stroke="#2b2633" stroke-width="2"/>',
  welle: '<path d="M4 20q6-10 12 0t12 0 8-4" fill="none" stroke="#4f8a88" stroke-width="5" stroke-linecap="round"/>',
  zahnrad: '<circle cx="20" cy="20" r="10" fill="#9fa8bb" stroke="#2b2633" stroke-width="2"/><g stroke="#2b2633" stroke-width="5">' + [0, 45, 90, 135].map((a) => `<line x1="20" y1="4" x2="20" y2="36" transform="rotate(${a} 20 20)"/>`).join('') + '</g><circle cx="20" cy="20" r="4" fill="#efe2cc"/>',
  dreieck: '<path d="M20 5l15 28H5z" fill="#c8404b" stroke="#2b2633" stroke-width="2"/>',
};
export function codeBogen(U, K, symbole, onSolved) {
  U.bogen.open({ titel: 'Tresorkonsole', render(el) {
    el.innerHTML = '<p style="margin:0 0 8px">Vier Symbole in der richtigen Reihenfolge.</p><div class="anzeige" style="display:flex;gap:8px;justify-content:center;min-height:48px;margin-bottom:10px"></div><div class="tasten" style="display:flex;gap:10px;justify-content:center"></div><p class="info" style="text-align:center;min-height:1.4em;margin:8px 0 0"></p>';
    const A = el.querySelector('.anzeige'), Tst = el.querySelector('.tasten'), info = el.querySelector('.info');
    Tst.innerHTML = symbole.map((s) => `<button data-s="${s}" aria-label="${s}" style="width:64px;height:64px;padding:0"><svg viewBox="0 0 40 40" width="44" height="44">${SYMBOL_SVG[s]}</svg></button>`).join('');
    const draw = () => { A.innerHTML = K.eingabe().map((s) => `<svg viewBox="0 0 40 40" width="40" height="40">${SYMBOL_SVG[s]}</svg>`).join(''); };
    Tst.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || K.solved()) return;
      const r = K.press(b.dataset.s); draw();
      if (r === 'falsch') info.textContent = 'Brrzz – falsch. Die Eingabe wurde gelöscht.';
      if (r === 'geloest') { info.textContent = 'Klick! Der Tresor entriegelt.'; onSolved(); setTimeout(() => U.bogen.close(), 700); } });
    draw();
  } });
}
