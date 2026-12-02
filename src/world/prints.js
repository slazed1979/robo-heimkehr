// Drucke (Bemalungen) der Stationsteile: jede Karte eine kleine geschichtete Papiercollage (Skill-Gesetz 4).
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { C } from './palette.js';

const { shade } = P2;
// Unsere Welt wirft kühle Nacht-Schatten, keine warmen braunen (Skill: Schattenfarbe aus der Welt).
export const LAYER = { shadowColor: 'rgba(30,34,80,0.42)', shadeColor: '#1c1f3e', lipColor: '#f2f0ea', rimColor: '#e6e8ef' };

/** Wandpaneel aus Stahlkarton: Plattenfelder, Nietenreihen, optional Warnstreifen und Wandlampe. */
export function paintSteelPanel({ base = C.steel2, stripe = true, lamp = false, panels = 3 } = {}) {
  return (P) => {
    const { box } = P;
    P.gradient(shade(base, 0.08), shade(base, -0.12), 0.5); P.felt(0.7);
    const pw = box.w / panels, m = box.h * 0.08;
    P.layer((g) => {                                               // erhabene Plattenfelder (eine Lage, viele Teile)
      for (let i = 0; i < panels; i++) g.fillRect(box.x0 + i * pw + pw * 0.08, box.y0 + m * 1.6, pw * 0.84, box.h - m * 3.2);
    }, shade(base, 0.12), { ...LAYER, depth: 1 });
    P.marks('rivet', { color: shade(base, -0.45), alpha: 0.7, size: 0.035, density: 0.6, region: { ...box, y0: box.y1 - m * 1.2, h: m } });
    P.marks('rivet', { color: shade(base, -0.45), alpha: 0.7, size: 0.035, density: 0.6, region: { ...box, y1: box.y0 + m * 1.4, h: m } });
    if (stripe) P.layer((g) => {                                   // Warnstreifen unten: Amber mit dunklen Schrägen
      g.fillRect(box.x0, box.y0, box.w, m * 1.4);
    }, C.amber, { ...LAYER, rim: 0.6 });
    if (stripe) P.draw((g) => {
      g.fillStyle = shade(C.ink, 0.15); const s = m * 1.4;
      for (let x = box.x0 - s; x < box.x1; x += s * 1.2) { g.beginPath(); g.moveTo(x, box.y0); g.lineTo(x + s * 0.5, box.y0); g.lineTo(x + s * 1.1, box.y0 + s); g.lineTo(x + s * 0.6, box.y0 + s); g.fill(); }
    });
    if (lamp) {
      const lx = (box.x0 + box.x1) / 2, ly = box.y1 - box.h * 0.28, lw = box.w * 0.18;
      P.layer((g) => g.fillRect(lx - lw / 2 - 0.08, ly - 0.22, lw + 0.16, 0.44), C.steel4, LAYER);
      P.layer((g) => g.fillRect(lx - lw / 2, ly - 0.13, lw, 0.26), C.lamp, { ...LAYER, shadow: 0.3 });
      P.glow((g) => { g.fillStyle = '#fff'; g.fillRect(lx - lw / 2, ly - 0.13, lw, 0.26); });
    }
    P.innerShade(shade(base, -0.6), { alpha: 0.3, blurPx: 10 });
  };
}

/** Kistenseite: Holzlatten-Rahmen mit Diagonale und Schablonen-Markierung. */
export function paintCrateSide({ base = '#b39a78', mark = C.amber } = {}) {
  return (P) => {
    const { box } = P, b = Math.min(box.w, box.h) * 0.14;
    P.gradient(shade(base, 0.06), shade(base, -0.1), 0.4); P.felt(0.8);
    P.layer((g) => {
      g.fillRect(box.x0, box.y0, box.w, b); g.fillRect(box.x0, box.y1 - b, box.w, b);
      g.fillRect(box.x0, box.y0, b, box.h); g.fillRect(box.x1 - b, box.y0, b, box.h);
    }, shade(base, -0.18), LAYER);
    P.layer((g) => { g.save(); g.translate(box.x0 + box.w / 2, box.y0 + box.h / 2); g.rotate(Math.atan2(box.h, box.w)); g.fillRect(-box.w * 0.62, -b / 2, box.w * 1.24, b); g.restore(); }, shade(base, -0.1), LAYER);
    P.layer((g) => g.fillRect(box.x0 + box.w * 0.62, box.y0 + box.h * 0.58, box.w * 0.22, box.h * 0.12), mark, { ...LAYER, depth: 0.6 });
    P.innerShade(shade(base, -0.6), { alpha: 0.3, blurPx: 8 });
  };
}

/** Kistendeckel. */
export function paintCrateLid({ base = '#c2aa86' } = {}) {
  return (P) => { P.gradient(shade(base, 0.08), shade(base, -0.06), 0.3); P.felt(0.8); P.marks('panel', { color: shade(base, -0.3), alpha: 0.35, size: 0.2 }); };
}

/** Konsolenfront: dunkles Gehäuse, Bildschirm (leuchtet), Tastenreihen. screen: Farbe des Bildschirms. */
export function paintConsole({ base = C.steel3, screen = '#7fd0d8', glow = true } = {}) {
  return (P) => {
    const { box } = P;
    P.gradient(shade(base, 0.06), shade(base, -0.12), 0.5); P.felt(0.7);
    const sx = box.x0 + box.w * 0.12, sw = box.w * 0.76, sy = box.y0 + box.h * 0.5, sh = box.h * 0.36;
    P.layer((g) => g.fillRect(sx - 0.08, sy - 0.08, sw + 0.16, sh + 0.16), C.steel4, LAYER);
    P.layer((g) => g.fillRect(sx, sy, sw, sh), screen, { ...LAYER, shadow: 0.2 });
    P.draw((g) => { g.fillStyle = P2.rgba(shade(screen, -0.4), 0.7); for (let i = 0; i < 4; i++) g.fillRect(sx + sw * 0.1, sy + sh * (0.2 + i * 0.18), sw * (0.3 + ((i * 37) % 5) / 10), sh * 0.07); });
    if (glow) P.glow((g) => { g.fillStyle = '#fff'; g.fillRect(sx, sy, sw, sh); });
    P.layer((g) => { for (let i = 0; i < 5; i++) g.fillRect(box.x0 + box.w * (0.14 + i * 0.15), box.y0 + box.h * 0.2, box.w * 0.09, box.h * 0.1); },
      [C.amber, C.alarm, C.steel1, C.amber, C.pipTeal][0], LAYER);
    P.innerShade(shade(base, -0.6), { alpha: 0.3, blurPx: 8 });
  };
}

/** Tank/Fass-Wand: Bänder und Nieten. */
export function paintTank({ base = C.steel2, band = C.amber } = {}) {
  return (P) => {
    const { box } = P;
    P.gradient(shade(base, 0.1), shade(base, -0.12), 0.5); P.felt(0.7);
    P.layer((g) => { g.fillRect(box.x0, box.y0 + box.h * 0.18, box.w, box.h * 0.1); g.fillRect(box.x0, box.y0 + box.h * 0.72, box.w, box.h * 0.1); }, band, { ...LAYER, rim: 0.5 });
    P.marks('rivet', { color: shade(base, -0.45), alpha: 0.6, size: 0.04, density: 0.4 });
    P.innerShade(shade(base, -0.6), { alpha: 0.3, blurPx: 8 });
  };
}

/** Schlichter Deckel / Oberseite. */
export function paintLid(base = C.steel1) {
  return (P) => { P.gradient(shade(base, 0.08), shade(base, -0.06), 0.3); P.felt(0.7); P.marks('panel', { color: shade(base, -0.3), alpha: 0.3, size: 0.25 }); };
}

/** Werkzeugwand: Lochblech mit Schraubenschlüssel, Hammer, Zange als Papierlagen. */
export function paintToolWall({ base = C.steel2 } = {}) {
  return (P) => {
    const { box } = P;
    P.gradient(shade(base, 0.08), shade(base, -0.1), 0.5); P.felt(0.7);
    P.marks('dot', { color: shade(base, -0.4), alpha: 0.55, size: 0.025, density: 1.2 });
    const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2, w = box.w, h = box.h;
    P.layer((g) => { g.fillRect(cx - w * 0.34, cy - h * 0.3, w * 0.06, h * 0.55); g.beginPath(); g.arc(cx - w * 0.31, cy + h * 0.3, w * 0.07, 0, 7); g.fill(); }, C.steel1, LAYER);  // Schlüssel
    P.layer((g) => { g.fillRect(cx - w * 0.04, cy - h * 0.32, w * 0.05, h * 0.5); g.fillRect(cx - w * 0.12, cy + h * 0.14, w * 0.22, h * 0.14); }, C.amber, LAYER);                   // Hammer
    P.layer((g) => { g.save(); g.translate(cx + w * 0.28, cy); g.rotate(0.3); g.fillRect(-w * 0.03, -h * 0.3, w * 0.06, h * 0.6); g.restore(); g.save(); g.translate(cx + w * 0.33, cy); g.rotate(-0.3); g.fillRect(-w * 0.03, -h * 0.3, w * 0.06, h * 0.6); g.restore(); }, C.alarm, LAYER);  // Zange
    P.innerShade(shade(base, -0.6), { alpha: 0.3, blurPx: 8 });
  };
}
/** Warnschild: Amber-Dreieck mit Tinten-Ausrufezeichen. */
export function paintSign(P) {
  const { box } = P; P.fill(C.amber); P.felt(0.6);
  P.layer((g) => { g.beginPath(); g.moveTo((box.x0 + box.x1) / 2, box.y1 - box.h * 0.12); g.lineTo(box.x1 - box.w * 0.1, box.y0 + box.h * 0.1); g.lineTo(box.x0 + box.w * 0.1, box.y0 + box.h * 0.1); g.closePath(); g.fill(); }, C.lamp, LAYER);
  P.layer((g) => { const cx = (box.x0 + box.x1) / 2; g.fillRect(cx - box.w * 0.05, box.y0 + box.h * 0.38, box.w * 0.1, box.h * 0.32); g.fillRect(cx - box.w * 0.05, box.y0 + box.h * 0.2, box.w * 0.1, box.h * 0.1); }, C.ink, { ...LAYER, depth: 0.5 });
}
/** Lüftungsgitter: Rahmen mit schrägen Lamellen. */
export function paintVent(P) {
  const { box } = P; P.gradient(shade(C.steel3, 0.05), shade(C.steel3, -0.1), 0.5); P.felt(0.6);
  P.layer((g) => { for (let y = box.y0 + box.h * 0.15; y < box.y1 - box.h * 0.1; y += box.h * 0.16) g.fillRect(box.x0 + box.w * 0.1, y, box.w * 0.8, box.h * 0.07); }, C.steel4, LAYER);
}
/** Regal: drei Böden mit Kästen und Dosen. */
export function paintShelf(P) {
  const { box } = P; P.gradient(shade(C.steel3, 0.05), shade(C.steel3, -0.1), 0.5); P.felt(0.6);
  P.layer((g) => { for (let k = 0; k < 3; k++) g.fillRect(box.x0, box.y0 + box.h * (0.05 + k * 0.32), box.w, box.h * 0.05); }, C.steel1, LAYER);
  P.layer((g) => { for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) if ((j + k) % 3 !== 0) g.fillRect(box.x0 + box.w * (0.08 + j * 0.23), box.y0 + box.h * (0.1 + k * 0.32), box.w * 0.15, box.h * 0.17); },
    ['#b39a78'][0], LAYER);
  P.layer((g) => { for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(box.x0 + box.w * (0.2 + k * 0.25), box.y0 + box.h * (0.18 + k * 0.32), box.w * 0.05, 0, 7); g.fill(); } }, C.pipTeal, LAYER);
}
/** Rohrlauf: zwei Rohre mit Flanschen und einem Ventilrad. */
export function paintPipes(P) {
  const { box } = P; P.fill(C.steel4); P.felt(0.5);
  P.layer((g) => { g.fillRect(box.x0, box.y0 + box.h * 0.2, box.w, box.h * 0.22); g.fillRect(box.x0, box.y0 + box.h * 0.6, box.w, box.h * 0.22); }, C.steel2, { ...LAYER, rim: 0.5 });
  P.layer((g) => { for (let x = box.x0 + box.w * 0.15; x < box.x1; x += box.w * 0.3) { g.fillRect(x, box.y0 + box.h * 0.12, box.w * 0.05, box.h * 0.38); g.fillRect(x + box.w * 0.08, box.y0 + box.h * 0.52, box.w * 0.05, box.h * 0.38); } }, C.amberDark, LAYER);
  P.layer((g) => { g.beginPath(); g.arc(box.x0 + box.w * 0.7, box.y0 + box.h * 0.5, box.h * 0.2, 0, 7); g.fill(); }, C.alarm, LAYER);
}
