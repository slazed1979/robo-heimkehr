// Papier-UI: Ziel, Aktionshinweis, Inventar, Meldungen, Papierbogen (Rätsel), Sprechblasen, Pause.
import './ui.css';
import { T } from '../content/texte.de.js';
import { PARTS } from '../game/state.js';
import { naechsterTipp } from '../game/tipp.js';

const el = (tag, cls, parent = document.body) => { const e = document.createElement(tag); if (cls) e.className = cls; parent.appendChild(e); return e; };
// Scherenschnitt-Icons der Schiffsteile (zwei Lagen Papier, Tinte als Kante)
const ICON = {
  antrieb: '<path d="M8 10h18l8 6v8l-8 6H8z" fill="#9fa8bb"/><path d="M26 12l10 4v8l-10 4z" fill="#e0a446"/>',
  treibstoff: '<rect x="12" y="6" width="16" height="28" rx="3" fill="#4f8a88"/><rect x="15" y="12" width="10" height="5" fill="#e6dbc1"/>',
  huelle: '<path d="M6 10l26-4 4 24-28 4z" fill="#c9cfdb"/><circle cx="12" cy="13" r="1.6" fill="#465069"/><circle cx="30" cy="27" r="1.6" fill="#465069"/>',
  navkern: '<circle cx="20" cy="20" r="12" fill="#c8404b"/><circle cx="20" cy="20" r="5" fill="#e6dbc1"/>',
  kuppel: '<path d="M6 28a14 14 0 0 1 28 0z" fill="#8fc6cf"/><rect x="5" y="28" width="30" height="4" fill="#717c93"/>',
};
const svg = (inner) => `<svg viewBox="0 0 40 40" width="38" height="38" style="filter:drop-shadow(1px 2px 0 rgba(43,38,51,.35))">${inner}</svg>`;

export function createUI(G) {
  const { S } = G;
  const ziel = el('div', 'ui zettel'); ziel.id = 'ziel';
  const aktion = el('div', 'ui zettel'); aktion.id = 'aktion'; aktion.hidden = true;
  const inv = el('div', 'ui'); inv.id = 'inventar';
  const meldung = el('div', 'ui zettel'); meldung.id = 'meldung'; meldung.style.opacity = 0;
  const slots = PARTS.map((p) => { const s = el('div', 'slot zettel', inv); s.title = T.teile[p]; s.innerHTML = svg(ICON[p]); s.dataset.teil = p; return s; });
  const dinge = el('div', '', inv); dinge.style.display = 'flex'; dinge.style.gap = '6px';

  // Papierbogen
  const bogen = el('div', 'bogen'); const blatt = el('div', 'blatt zettel', bogen); bogen.inert = true;
  let onClose = null;
  // Pause
  const pause = el('div', 'pause'); const pb = el('div', 'blatt zettel', pause);
  pb.innerHTML = `<h2 style="margin:0 0 12px;font-variant:small-caps;font-weight:normal">${T.pause.titel}</h2><p style="font-size:14px">${T.steuerung}</p>`;
  const bWeiter = el('button', '', pb); bWeiter.textContent = T.pause.weiter;
  const regler = el('div', '', pb); regler.style.cssText = 'display:grid;grid-template-columns:auto 1fr;gap:8px 12px;align-items:center;margin:10px 0;text-align:left';
  regler.innerHTML = `<label for="vol-musik">${T.pause.musik}</label><input id="vol-musik" name="musik" type="range" min="0" max="1" step="0.05" value="0.6">
    <label for="vol-fx">${T.pause.effekte}</label><input id="vol-fx" name="effekte" type="range" min="0" max="1" step="0.05" value="1">`;
  regler.addEventListener('input', () => G.ton?.setLautstaerke({ musik: regler.querySelector('[name=musik]').value, effekte: regler.querySelector('[name=effekte]').value }));
  const bNeu = el('button', '', pb); bNeu.textContent = T.pause.neustart;

  const sperren = (an) => { G.blockiert = an || !!G.dauerhaftGesperrt; if (an) { window.dispatchEvent(new Event('blur')); window.__papercraft?.steer(null); } };
  const U = {
    tick() {
      const tipp = naechsterTipp(S); ziel.innerHTML = ''; ziel.append(T[S.goal()]); if (tipp) { const z = document.createElement('div'); z.className = 'tipp'; z.style.cssText = 'font-size:13px;font-variant:normal;opacity:.8;margin-top:4px'; z.textContent = T[tipp]; ziel.append(z); }
      const e = G.near();
      if (e && !G.blockiert) { aktion.hidden = false; aktion.innerHTML = `<b>E</b>${T[e.label(S)] ?? e.label(S)}`; } else aktion.hidden = true;
      const found = S.found(), drin = S.installed();
      for (const s of slots) { const p = s.dataset.teil; s.classList.toggle('da', found.has(p) && !drin.has(p)); s.classList.toggle('drin', drin.has(p)); }
      const items = S.inventory().filter((i) => !PARTS.includes(i));
      dinge.innerHTML = items.map((i) => `<span class="ding zettel">${T.dinge[i] ?? i}</span>`).join('');
    },
    melde(text) { meldung.textContent = text; meldung.style.opacity = 1; clearTimeout(U._m); U._m = setTimeout(() => { meldung.style.opacity = 0; }, 2200); },
    bogen: {
      open({ titel, render, close }) {
        blatt.innerHTML = ''; const h = el('h2', '', blatt); h.textContent = titel;
        const body = el('div', '', blatt); render?.(body);
        const b = el('button', '', blatt); b.textContent = T.bogen.schliessen; b.style.pointerEvents = 'auto'; b.onclick = () => U.bogen.close();
        onClose = close || null; bogen.inert = false; bogen.classList.add('offen'); sperren(true);
      },
      close() { if (!bogen.classList.contains('offen')) return; bogen.classList.remove('offen'); bogen.inert = true; document.activeElement?.blur?.(); sperren(false); const f = onClose; onClose = null; f?.(); },
      isOpen: () => bogen.classList.contains('offen'),
    },
    pause: {
      open() { pause.classList.add('offen'); sperren(true); bWeiter.focus(); },
      close() { pause.classList.remove('offen'); sperren(false); },
      isOpen: () => pause.classList.contains('offen'),
    },
    /** Sprechblase über einem Weltpunkt; verschwindet nach ms oder beim nächsten say. */
    say(wer, text, weltPunkt, ms = 5000) {
      U.zuletzt = { wer, text };
      G.ton?.event('sprechen');
      U._blase?.remove(); const b = el('div', 'blase zettel'); b.innerHTML = `<span class="wer"></span><span class="txt"></span>`;
      b.querySelector('.wer').textContent = wer; b.querySelector('.txt').textContent = text; U._blase = b; U._blaseAt = weltPunkt;
      clearTimeout(U._bt); U._bt = setTimeout(() => { b.remove(); if (U._blase === b) U._blase = null; }, ms);
      U.place();
    },
    place() {
      if (!U._blase || !U._blaseAt) return; const v = U._blaseAt.clone().project(window.__papercraft.camera);
      U._blase.style.left = `${(v.x * 0.5 + 0.5) * innerWidth}px`; U._blase.style.top = `${(-v.y * 0.5 + 0.5) * innerHeight}px`;
    },
  };
  bWeiter.onclick = () => U.pause.close();
  bNeu.onclick = () => location.reload();
  // Lauf- und Aktionstasten sperren, solange ein Bogen oder die Pause offen ist (Capture-Phase: vor dem Harness)
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape') { e.preventDefault(); if (U.bogen.isOpen()) U.bogen.close(); else if (U.pause.isOpen()) U.pause.close(); else U.pause.open(); e.stopImmediatePropagation(); return; }
    if (G.blockiert && /^(Key[WASDQRE]|Arrow)/.test(e.code)) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  S.on('erhalten', (id) => U.melde(T.erhalten(T.teile[id] ?? T.dinge[id] ?? id)));
  return U;
}
