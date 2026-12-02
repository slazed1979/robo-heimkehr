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
