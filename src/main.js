import { createHarness, MOODS } from 'papercraft/harness.js';
import { T } from './content/texte.de.js';
import { buildTestCard } from './world/testcard.js';
import { C } from './world/palette.js';
import { buildStation } from './world/station.js';
import { START } from './world/layout.js';

document.getElementById('laden').textContent = T.laden;
document.getElementById('hint').textContent = T.steuerung;

// Licht der Station: kühles Stationslicht als Hauptlicht von der Seite, Nacht-Navy als Schattenfarbe.
const station = { key: '#e4e8ff', ki: 2.4, dir: [-0.8, 0.85, 0.55], fill: '#8fa0d8', fi: 0.8, sky: '#5a6cb0', skyG: '#252a44', si: 0.6,
  leak: '#2e3a86', wrap: 0.35, glow: 1.4, lamp: 4.5,
  post: { exposure: 1.05, tint: [0.99, 0.98, 1.03], saturation: 0.9, haze: '#101a40', hazeStart: 30, hazeEnd: 90, hazeAmount: 0.3, vignette: 0.12,
    vignetteColor: '#0a0c24', shadowTint: '#1a2050', shadowLift: 0.04 } };

const H = createHarness({ ground: C.space, stock: '#eef0f6', mood: 'station', moods: { ...MOODS, station },
  bounds: { x0: -52, x1: 52, z0: -50, z1: 34 }, view: { pitch: 47, dist: 66, target: [START.x, 1.5, START.z - 16] } });
window.__robo = { H };
if (H.flags.TEST) { buildTestCard(H); window.__robo.testkarte = true; }
else { buildStation(H); window.__robo.station = true; }
H.start();
document.getElementById('laden').classList.add('weg');
