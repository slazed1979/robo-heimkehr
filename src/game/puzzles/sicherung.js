// Rätsel 5 „Strom umleiten“: drei Sicherungsschalter; die Lampen darüber zeigen, wie viele richtig stehen.
const GEHEIM = [true, false, true];
export function createSicherung() {
  const s = [false, false, false];
  return {
    get: (i) => s[i],
    set(i, on) { s[i] = !!on; },
    toggle(i) { s[i] = !s[i]; },
    lights: () => s.filter((v, i) => v === GEHEIM[i]).length,
    solved() { return this.lights() === 3; },
  };
}
