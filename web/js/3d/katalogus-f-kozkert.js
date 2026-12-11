// ============================================================
//  3D MODELL-KATALÓGUS – F közkert (Méz és olíva): a „Fenntartható otthonom” közösségi kertjének (permakultúra) modelljei
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS).
//  Builderek: 3d/f-kozkert.js, f-kozkert2.js, f-kozkert3.js (a toolShed az f-kert-viz.js rainBarrel-jét is hívja). Az opciók leírása a builder-fájlok fejléc-kommentjében.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-kozkert.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F közkert (Méz és olíva)';
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const it = (id, name, desc, variants) => ({ id:'f-' + id, group:GROUP, style:'F', name, desc, variants });

  C.GROUPS.push(GROUP);
  C.LIST.push(
    it('kozkert-kulcslyuk', 'Kulcslyukas magaságy', 'Ø 2,6 × 0,75: kör alakú fa magaságy, +Z felé ék alakú bejáró a közepéig, középen drótkosár komposzttal. planted:false = csak föld és rögök.',
      [fv('Beültetve', 'keyholeBed', '{ planted:true }'), fv('Üres', 'keyholeBed', '{ planted:false }')]),
    it('kozkert-mandala', 'Mandalakert', 'Ø 5,9 × 0,5: három koncentrikus körágy kavicsalapon, négy keresztösvénnyel; vegyes zöldség, fűszer, virág.', [fv('Alap', 'mandalaBed')]),
    it('kozkert-dombagy', 'Dombágy', '4,0 × 1,0 × 1,45 (X mentén): lekerekített földhát szalmafoltokkal, tökfélékkel, sütőtökkel, két rönkvéggel.', [fv('Alap', 'moundBed')]),
    it('kozkert-mulcsagyas', 'Ágyás mélymulccsal (előtte / utána)', '3,0 × 0,5 × 1,1. mulch:false = csupasz, kiszáradt, repedezett föld, száraz szárak; mulch:true = vastag szalmatakaró és élő növények.',
      [fv('Csupasz (hagyományos)', 'mulchBed', '{ mulch:false }'), fv('Mulcsolt', 'mulchBed', '{ mulch:true }')]),
    it('kozkert-ovarok', 'Övárok (víz-szint)', '6,9 × 0,4 × 2,6: ívelt övárok a domboldal mentén, fölső padka, árok, töltés cserjékkel. water 0…1: vízszint; 0 = száraz, kövekkel.',
      [fv('Félig tele', 'swale', '{ water:0.6 }'), fv('Tele', 'swale', '{ water:1 }'), fv('Száraz', 'swale', '{ water:0 }')]),
    it('kozkert-szerszamkamra', 'Szerszámkamra esővízhordóval', '4,1 × 2,3 × 1,7: fa kamra félnyeregtetővel, ajtó, szerszámok a falon; ereszcsatorna és lefolyó a +X oldali esővízhordóba.', [fv('Alap', 'toolShed')]),
    it('kozkert-hirdetotabla', 'Hirdetőtábla', '1,9 × 2,25 × 0,5: két oszlop, nyeregtető, parafa-tábla színes cédulákkal (szöveg nélkül).', [fv('Alap', 'noticeBoard')]),
    it('kozkert-kozosasztal', 'Közös asztal két paddal', '3,6 × 0,85 × 2,15: deszkalapos hosszú asztal, két pad (±Z). food:false elhagyja a tálakat és az almát.', [fv('Terítve', 'communityTable'), fv('Üres', 'communityTable', '{ food:false }')]),
    it('kozkert-giliszta', 'Gilisztakomposztáló', '1,0 × 1,25 × 0,7: három egymásra rakott fa láda lábakon, csapos gyűjtőláda és vödör. open:true = fedél felnyitva, komposzt, héj, giliszták.', [fv('Zárt', 'wormBin'), fv('Nyitott', 'wormBin', '{ open:true }')]),
    it('kozkert-pergola', 'Pergola futónövénnyel', '5,2 × 2,6 × 4,2 (oszlopok 5,0 × 3,8-as téglalapban): fa pergola kő-alapkockás oszlopokkal, két gerendával és kilenc árnyékoló léccel, dús lombtetővel; alatta üres (asztal, pad a játékból). vine 0…1: szőlő levélfoltjai és fürtjei; 0 = csupasz fa.',
      [fv('Futónövénnyel', 'pergola', '{ vine:0.85 }'), fv('Dúsan', 'pergola', '{ vine:1 }'), fv('Csupasz', 'pergola', '{ vine:0 }')])
  );
})(typeof window !== 'undefined' ? window : globalThis);
