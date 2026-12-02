// Der gedruckte Bogen: Weltraum (Nachtblau mit gestanzten Sternen und Schnipseln) und das Stationsdeck darauf.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { C } from './palette.js';

/** Druckt den ganzen Boden. deck: Liste von Rechtecken {x0,x1,z0,z1} (Welt-Einheiten), auf die Deckplatten kommen. */
export function printSpaceAndDeck(H, { deck = [], guides = [], glows = [], plate = 4, seed = 20 } = {}) {
  H.printGround(({ g, ppu, X, Z, rnd, washes }) => {
    washes([C.space, C.spaceDeep, C.space, '#1b2440']);             // leise Wolken im Weltraumpapier
    const B = H.bounds;
    for (let i = 0, n = Math.round((B.x1 - B.x0) * (B.z1 - B.z0) * 0.12); i < n; i++) {   // gestanzte Sterne
      const x = B.x0 + rnd() * (B.x1 - B.x0), z = B.z0 + rnd() * (B.z1 - B.z0), r = (0.12 + rnd() * 0.22) * ppu;
      g.fillStyle = P2.rgba(C.star, 0.75 + rnd() * 0.25);
      if (rnd() < 0.35) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; g.lineTo(X(x) + Math.cos(a) * rr, Z(z) + Math.sin(a) * rr); } g.fill(); }
      else { g.beginPath(); g.arc(X(x), Z(z), r * 0.35, 0, 7); g.fill(); }
    }
    for (const d of deck) {                                         // Deckplatten: Grundbogen, Fugen, Nieten
      g.fillStyle = C.ground; g.fillRect(X(d.x0), Z(d.z0), (d.x1 - d.x0) * ppu, (d.z1 - d.z0) * ppu);
      g.strokeStyle = P2.rgba(C.groundDark, 0.85); g.lineWidth = 0.09 * ppu;
      for (let x = Math.ceil(d.x0 / plate) * plate; x < d.x1; x += plate) { g.beginPath(); g.moveTo(X(x), Z(d.z0)); g.lineTo(X(x), Z(d.z1)); g.stroke(); }
      for (let z = Math.ceil(d.z0 / plate) * plate; z < d.z1; z += plate) { g.beginPath(); g.moveTo(X(d.x0), Z(z)); g.lineTo(X(d.x1), Z(z)); g.stroke(); }
      g.fillStyle = P2.rgba(C.steel4, 0.55);
      for (let x = Math.ceil(d.x0 / plate) * plate; x < d.x1; x += plate) for (let z = Math.ceil(d.z0 / plate) * plate; z < d.z1; z += plate)
        for (const [dx, dz] of [[0.35, 0.35], [-0.35, 0.35], [0.35, -0.35], [-0.35, -0.35]]) { g.beginPath(); g.arc(X(x + dx), Z(z + dz), 0.07 * ppu, 0, 7); g.fill(); }
      for (let i = 0, n = Math.round((d.x1 - d.x0) * (d.z1 - d.z0) * 0.25); i < n; i++) {   // Abnutzung
        const x = d.x0 + rnd() * (d.x1 - d.x0), z = d.z0 + rnd() * (d.z1 - d.z0);
        g.fillStyle = P2.rgba(rnd() < 0.5 ? C.groundDark : C.steel1, 0.18); g.beginPath(); g.ellipse(X(x), Z(z), (0.2 + rnd() * 0.5) * ppu, (0.1 + rnd() * 0.2) * ppu, rnd() * 3, 0, 7); g.fill();
      }
    }
    for (const gl of glows) {                                       // gedruckte Lichtflecken: Alarmrot, Glut
      const cx = X((gl.x0 + gl.x1) / 2), cz = Z((gl.z0 + gl.z1) / 2), r = Math.max(gl.x1 - gl.x0, gl.z1 - gl.z0) * ppu * 0.6;
      const gr = g.createRadialGradient(cx, cz, 0, cx, cz, r);
      gr.addColorStop(0, P2.rgba(gl.color, gl.alpha ?? 0.55)); gr.addColorStop(1, P2.rgba(gl.color, 0));
      g.save(); g.beginPath(); g.rect(X(gl.x0), Z(gl.z0), (gl.x1 - gl.x0) * ppu, (gl.z1 - gl.z0) * ppu); g.clip();
      g.fillStyle = gr; g.fillRect(X(gl.x0), Z(gl.z0), (gl.x1 - gl.x0) * ppu, (gl.z1 - gl.z0) * ppu); g.restore();
    }
    for (const line of guides) {                                    // Leitlinien: Creme mit dunklerem Rand, abgerundet
      for (const [col, w] of [[P2.rgba(C.groundDark, 0.9), 0.55], [C.guide, 0.36]]) {
        g.strokeStyle = col; g.lineWidth = w * ppu; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath();
        line.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke();
      }
    }
  }, { seed });
}
