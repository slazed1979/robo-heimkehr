// Ton: gut hörbare Papiergeräusche (aus paper-sound.js) und eigene Ereignisgeräusche, dazu prozedurale, mystische
// Musik (Flächen + warme Glocken im Hall), dichter mit der Unruhe, im Finale mit Puls. Ohne Web Audio: stumm.
import { synthFlap, synthStep } from 'papercraft/lib/paper-sound.js';
import { makeHallIR, scheduleWarmBell, scheduleHarpPluck } from 'papercraft/lib/paper-music.js';

/** Termin, der in der Vergangenheit liegt (Tab im Hintergrund), auf jetzt setzen statt verpasste Töne nachzuholen. */
export const aufholen = (termin, jetzt) => Math.max(termin, jetzt);

const SKALA = [50, 53, 55, 57, 60, 62, 65, 67, 69, 72];      // D-Dorisch-ähnlich, ruhig und geheimnisvoll
export function createTon() {
  const AC = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
  const T = { ctx: null, zaehler: {}, dichte: 0, finale: false };
  let laut = { musik: 0.6, effekte: 1 }, fxBus, musikBus, hall, padNodes = [], naechsteGlocke = 0, naechsterPuls = 0, timer = null, seed = 1;
  const zaehle = (n) => { T.zaehler[n] = (T.zaehler[n] || 0) + 1; };
  const puffer = (data, sr = 48000) => { const arr = data?.buf || data; const b = T.ctx.createBuffer(1, arr.length, sr); b.copyToChannel(arr, 0); return b; };
  const spiele = (buf, pegel, rate = 1) => { if (!T.ctx) return; const s = T.ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate; const g = T.ctx.createGain(); g.gain.value = pegel; s.connect(g).connect(fxBus); s.start(); };
  const ton = (f, dauer, { typ = 'sine', pegel = 0.2, gleit = null, wann = 0 } = {}) => { if (!T.ctx) return; const t0 = T.ctx.currentTime + wann, o = T.ctx.createOscillator(), g = T.ctx.createGain();
    o.type = typ; o.frequency.setValueAtTime(f, t0); if (gleit) o.frequency.exponentialRampToValueAtTime(gleit, t0 + dauer);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(pegel, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
    o.connect(g).connect(fxBus); o.start(t0); o.stop(t0 + dauer + 0.05); };
  const rauschen = (dauer, { pegel = 0.2, hz = 1200, q = 0.7 } = {}) => { if (!T.ctx) return; const n = Math.floor(T.ctx.sampleRate * dauer), b = T.ctx.createBuffer(1, n, T.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 800) * (1 - i / n);
    const s = T.ctx.createBufferSource(), f = T.ctx.createBiquadFilter(), g = T.ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; g.gain.value = pegel;
    s.connect(f).connect(g).connect(fxBus); s.start(); };

  T.unlock = () => {
    if (T.ctx || !AC) { T.ctx?.resume?.(); return; }
    try {
      T.ctx = new AC();
      fxBus = T.ctx.createGain(); fxBus.gain.value = laut.effekte; fxBus.connect(T.ctx.destination);
      musikBus = T.ctx.createGain(); musikBus.gain.value = laut.musik * 0.5; musikBus.connect(T.ctx.destination);
      hall = T.ctx.createConvolver(); hall.buffer = makeHallIR(T.ctx, { duration: 3.2, lpHz: 1800 }); const hg = T.ctx.createGain(); hg.gain.value = 0.55; hall.connect(hg).connect(musikBus);
      // Flächen: zwei leicht verstimmte Sägezähne durch weichen Tiefpass, langsam atmend
      for (const [f, det] of [[73.42, -6], [110, 5], [146.83, 3]]) {
        const o = T.ctx.createOscillator(), fl = T.ctx.createBiquadFilter(), g = T.ctx.createGain(), lfo = T.ctx.createOscillator(), lg = T.ctx.createGain();
        o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; fl.type = 'lowpass'; fl.frequency.value = 420; g.gain.value = 0.05;
        lfo.frequency.value = 0.05 + Math.random() * 0.05; lg.gain.value = 160; lfo.connect(lg).connect(fl.frequency);
        o.connect(fl).connect(g); g.connect(musikBus); g.connect(hall); o.start(); lfo.start(); padNodes.push({ g, fl });
      }
      naechsteGlocke = T.ctx.currentTime + 1.5; naechsterPuls = T.ctx.currentTime + 0.5;
      timer = setInterval(planen, 200);
    } catch { T.ctx = null; }
  };
  function planen() {
    if (!T.ctx) return; const jetzt = T.ctx.currentTime;
    naechsteGlocke = aufholen(naechsteGlocke, jetzt); naechsterPuls = aufholen(naechsterPuls, jetzt);
    if (jetzt + 0.4 > naechsteGlocke) {                           // Glocken: selten und ruhig, dichter mit der Unruhe
      const m = SKALA[(seed = (seed * 7 + 3) % SKALA.length)];
      scheduleWarmBell(T.ctx, hall, m + 12, naechsteGlocke, { vel: 0.09 + T.dichte * 0.05, pan: (seed % 3 - 1) * 0.4, dur: 3.2 });
      if (T.dichte > 0.4) scheduleHarpPluck(T.ctx, hall, m + 7, naechsteGlocke + 0.6, { vel: 0.07, dur: 1.8 });
      naechsteGlocke += (T.finale ? 0.9 : 4.5 - T.dichte * 2.5) * (0.8 + ((seed * 13) % 5) / 10);
    }
    if (T.finale && jetzt + 0.4 > naechsterPuls) {                // Finale: treibender, tiefer Puls
      const o = T.ctx.createOscillator(), g = T.ctx.createGain(), t0 = naechsterPuls; o.frequency.setValueAtTime(70, t0); o.frequency.exponentialRampToValueAtTime(40, t0 + 0.25);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.35, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3); o.connect(g).connect(musikBus); o.start(t0); o.stop(t0 + 0.35);
      naechsterPuls += 0.5;
    }
    for (const [i, p] of padNodes.entries()) p.g.gain.setTargetAtTime(0.04 + T.dichte * 0.03 + (T.finale ? 0.02 : 0) + (i === 2 ? T.dichte * 0.02 : 0), jetzt, 1.5);
  }
  T.musik = { setDichte(k) { T.dichte = Math.max(0, Math.min(1, k)); }, setFinale(an) { T.finale = !!an; if (T.ctx) naechsterPuls = T.ctx.currentTime + 0.2; } };
  T.setLautstaerke = ({ musik = laut.musik, effekte = laut.effekte } = {}) => { laut = { musik: +musik, effekte: +effekte }; if (T.ctx) { musikBus.gain.value = laut.musik * 0.5; fxBus.gain.value = laut.effekte; } };
  T.lautstaerke = () => ({ ...laut });
  // --- Papier (gut hörbar: deutlich lauter als die Vorlage)
  T.flap = ({ size = 0.4, up = true } = {}) => { zaehle('flap'); if (!T.ctx) return; spiele(puffer(synthFlap({ size, up, seed: seed++ })), 0.55); };
  T.step = ({ foot = 0 } = {}) => { zaehle('schritt'); if (!T.ctx) return; const s = synthStep({ surface: 'wood', foot, seed: seed++ }); spiele(puffer(s.buf), Math.min(0.9, s.level * 14)); };
  // --- Ereignisse
  const EV = {
    aufheben: () => { T.flap({ size: 0.25 }); ton(1046, 0.5, { pegel: 0.12 }); ton(1568, 0.6, { pegel: 0.08, wann: 0.08 }); },
    einsetzen: () => { rauschen(0.05, { pegel: 0.5, hz: 2500, q: 2 }); ton(523, 0.9, { pegel: 0.16, wann: 0.05 }); ton(784, 1.0, { pegel: 0.12, wann: 0.12 }); },
    geloest: () => { [0, 4, 7, 12].forEach((s, i) => ton(392 * 2 ** (s / 12), 1.2, { pegel: 0.12, wann: i * 0.09 })); },
    ventil: () => { ton(620, 0.5, { typ: 'triangle', pegel: 0.1, gleit: 380 }); rauschen(0.8, { pegel: 0.25, hz: 3000, q: 0.5 }); },
    kiste: () => { rauschen(0.35, { pegel: 0.45, hz: 300, q: 0.9 }); },
    dampf: () => { rauschen(0.6, { pegel: 0.3, hz: 4200, q: 0.4 }); },
    hebel: () => { rauschen(0.04, { pegel: 0.6, hz: 1800, q: 3 }); ton(180, 0.25, { typ: 'square', pegel: 0.05, gleit: 90 }); },
    falsch: () => { ton(220, 0.35, { typ: 'triangle', pegel: 0.18 }); ton(208, 0.45, { typ: 'triangle', pegel: 0.15, wann: 0.18 }); },
    alarm: () => { for (let k = 0; k < 4; k++) { ton(660, 0.32, { typ: 'triangle', pegel: 0.12, wann: k * 0.7 }); ton(495, 0.32, { typ: 'triangle', pegel: 0.12, wann: k * 0.7 + 0.35 }); } },
    sieg: () => { [0, 4, 7, 11, 14].forEach((s, i) => ton(261.6 * 2 ** (s / 12), 2.5, { pegel: 0.12, wann: i * 0.15 })); },
    kollaps: () => { rauschen(2.0, { pegel: 0.5, hz: 200, q: 0.5 }); ton(90, 2.0, { typ: 'sawtooth', pegel: 0.08, gleit: 40 }); },
    sprechen: () => { for (let k = 0; k < 3; k++) ton(500 + ((seed * 37 + k * 90) % 300), 0.08, { typ: 'square', pegel: 0.04, wann: k * 0.09 }); },
  };
  T.event = (name) => { zaehle(name); if (T.ctx && EV[name]) EV[name](); };
  return T;
}
