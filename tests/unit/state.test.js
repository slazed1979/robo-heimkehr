import { describe, it, expect } from 'vitest';
import { createState, PARTS, ITEMS } from '../../src/game/state.js';

describe('Spielzustand', () => {
  it('kennt fünf Teile und fünf Gegenstände', () => {
    expect(PARTS).toEqual(['antrieb', 'treibstoff', 'huelle', 'navkern', 'kuppel']);
    expect(ITEMS).toEqual(['oelkanne', 'batterie', 'brenner', 'chip1', 'chip2']);
  });
  it('give ist idempotent und meldet nur einmal', () => {
    const S = createState(); let n = 0; S.on('erhalten', () => n++);
    expect(S.give('oelkanne')).toBe(true); expect(S.give('oelkanne')).toBe(false);
    expect(S.has('oelkanne')).toBe(true); expect(n).toBe(1);
  });
  it('take entfernt aus dem Inventar', () => {
    const S = createState(); S.give('chip1'); expect(S.take('chip1')).toBe(true); expect(S.has('chip1')).toBe(false); expect(S.take('chip1')).toBe(false);
  });
  it('install geht nur mit Teil im Inventar und nur einmal', () => {
    const S = createState();
    expect(S.install('antrieb')).toBe(false);
    S.give('antrieb'); expect(S.install('antrieb')).toBe(true); expect(S.install('antrieb')).toBe(false);
    expect(S.has('antrieb')).toBe(false); expect(S.installed().has('antrieb')).toBe(true);
  });
  it('ein eingesetztes Teil kann nicht erneut aufgehoben werden', () => {
    const S = createState(); S.give('kuppel'); S.install('kuppel'); expect(S.give('kuppel')).toBe(false); expect(S.has('kuppel')).toBe(false);
  });
  it('unrest zählt gefundene Teile, nicht eingesetzte', () => {
    const S = createState(); S.give('antrieb'); S.give('kuppel'); S.install('antrieb');
    expect(S.unrest()).toBe(2); S.give('chip1'); expect(S.unrest()).toBe(2);
  });
  it('ready erst, wenn alle fünf eingesetzt sind', () => {
    const S = createState();
    for (const p of PARTS) { expect(S.ready()).toBe(false); S.give(p); S.install(p); }
    expect(S.ready()).toBe(true);
  });
  it('solve und setFlag sind idempotent', () => {
    const S = createState(); let n = 0; S.on('geloest', () => n++);
    S.solve('kuehlung'); S.solve('kuehlung'); expect(S.solved('kuehlung')).toBe(true); expect(n).toBe(1);
    S.setFlag('brumm_ok'); S.setFlag('brumm_ok'); expect(S.flag('brumm_ok')).toBe(true);
  });
  it('goal führt vom Start über Teilesuche zum Start bereit', () => {
    const S = createState();
    expect(S.goal()).toBe('ziel.start');
    S.setFlag('hangar_gesehen'); expect(S.goal()).toBe('ziel.teile');
    S.give('antrieb'); expect(S.goal()).toBe('ziel.einsetzen');
    for (const p of PARTS) { S.give(p); S.install(p); }
    expect(S.goal()).toBe('ziel.bereit');
  });
});
