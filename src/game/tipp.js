// Nächster sinnvoller Schritt als Tipp unter dem Ziel (Schlüssel in texte.de.js). Reihenfolge = leichtester Weg.
const SCHRITTE = [
  ['tipp.reaktor', (S) => S.solved('kuehlung')],
  ['tipp.sicherung', (S) => S.solved('sicherung')],
  ['tipp.brumm', (S) => S.flag('brumm_ok')],
  ['tipp.kisten', (S) => S.solved('kisten')],
  ['tipp.funke', (S) => S.flag('funke_ok')],
  ['tipp.bruch', (S) => S.found().has('huelle')],
  ['tipp.echo', (S) => S.flag('echo_ok')],
  ['tipp.code', (S) => S.solved('code')],
];
export function naechsterTipp(S) {
  if (!S.flag('hangar_gesehen') || S.ready()) return null;
  for (const [k, fertig] of SCHRITTE) if (!fertig(S)) return k;
  return null;
}
