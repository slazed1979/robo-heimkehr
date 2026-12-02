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
    draw();
  } });
}
