// ============================================================
//  3D MODELL-KATALÓGUS – F kertészkedő szomszédok (Méz és olíva): Anna és Feri bácsi (KINÉZET-PRÓBA, a játékba még nincs bekötve)
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST). Builder: 3d/f-szomszed.js (F_MODELS.neighbor). A csoport a meglévő „F kert (Méz és olíva)”.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-szomszed.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F kert (Méz és olíva)';
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const it = (id, name, desc, variants) => ({ id:'f-' + id, group:GROUP, style:'F', name, desc, variants });
  const who = w => [fv('Áll, integet', 'neighbor', `{ who:'${w}', pose:'stand' }`), fv('Locsol', 'neighbor', `{ who:'${w}', pose:'water' }`), ...(w === 'feri' ? [fv('Komposztot forgat', 'neighbor', `{ who:'${w}', pose:'compost' }`)] : []), fv('Ül, bögrével', 'neighbor', `{ who:'${w}', pose:'sit' }`),
    fv('Nevet (nyitott száj)', 'neighbor', `{ who:'${w}', pose:'stand', expr:'open' }`), fv('Részekre bontva (áll)', 'neighbor', `{ who:'${w}', pose:'stand', parts:true }`), fv('Részekre bontva (locsol)', 'neighbor', `{ who:'${w}', pose:'water', parts:true }`)];
  C.LIST.push(
    it('szomszed-anna', 'Kertészkedő szomszéd – Anna', '≈ 1,4 m (a konty tetejéig), talp y = 0, arc +Z; a Mozgókönyv „Hatszögfejű” Annája 3D-ben: nagy hatszög-fej, méhszem, barna haj és konty, rózsaszín blúz, zöld szoknya. pose: stand (integet), water (locsolókanna), sit (ül, a combok alja y = 0,45, bögre); expr: smile | open; parts:true → { body, head, armL, armR, legs, tool?, pivots } (a részek a saját pivotjukhoz mérve: nyak, váll, csípő).', who('anna')),
    it('szomszed-feri', 'Kertészkedő szomszéd – Feri bácsi', '≈ 1,4 m (a sapka bojtjáig), talp y = 0, arc +Z; a Mozgókönyv „Hatszögfejű” Feri bácsija 3D-ben: sötétzöld sapka, ősz bajusz és pajesz, zöld kabát gombokkal. Ugyanazok a pózok és opciók, mint Annánál (a komposztforgatás csak az övé: Annánál a compost póz hibát dob).', who('feri')),
  );
})(typeof window !== 'undefined' ? window : globalThis);
