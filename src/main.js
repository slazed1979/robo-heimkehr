import { createHarness } from 'papercraft/harness.js';
import { T } from './content/texte.de.js';

document.getElementById('laden').textContent = T.laden;
document.getElementById('hint').textContent = T.steuerung;

const H = createHarness({ ground: '#2a3550', bounds: { x0: -40, x1: 40, z0: -40, z1: 40 } });
H.start();
document.getElementById('laden').classList.add('weg');
