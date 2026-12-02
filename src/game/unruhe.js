// Unruhe der Station (Stufe 0–5 = gefundene Teile): wie stark Lampen flackern, Alarmrot leuchtet, die Kamera ruckelt,
// wie viele Wandpaneele abgeklappt sind und wie dicht die Musik wird. Reine Logik.
export function effekte(stufe, { reduziert = false } = {}) {
  const s = Math.max(0, Math.min(5, Math.round(stufe))), k = s / 5;
  return { flackern: reduziert ? 0 : k * 0.6, alarm: k, ruckeln: reduziert ? 0 : +(k * 0.08).toFixed(4), paneele: s * 2, musikDichte: k };
}
