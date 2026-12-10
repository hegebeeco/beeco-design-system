// ============================================================
//  3D MODELL-KATALÓGUS – F bolt (Méz és olíva): a csomagolásmentes bolt homlokzata, héja és berendezése
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS), a katalogus-f-epulet.js mintájára.
//  Builderek: 3d/f-bolt.js (shopFront, shopShell, bulkSilos, tareScale), 3d/f-bolt2.js (jarShelf, refillStation, produceCrates, shopCounter, returnCrates, packagedGoods). Az opciók leírása a builder-fájlok fejléc-kommentjében.
//  (JAVASLAT – a Fenntartható otthonom szomszéd boltja; valódi bolt neve, logója nincs, a cégtábla üres folt.)
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-bolt.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F bolt (Méz és olíva)';
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const it = (id, name, desc, variants) => ({ id:'f-bolt-' + id, group:GROUP, style:'F', name, desc, variants });

  C.GROUPS.push(GROUP);
  C.LIST.push(
    it('homlokzat', 'Bolt – utcai homlokzat', '12 × 4: bejárati ajtónyílás (nyitott üvegajtólappal), két kirakat áruval, lábazat, csíkos vászon előtető, üres cégtábla-mező. Origó: a homlokfal síkjának közepe, a bolt −Z felé nyúlik. w, h.',
      [fv('Alap (12 × 4)', 'shopFront'), fv('Keskenyebb (10)', 'shopFront', '{ w:10 }')]),
    it('hej', 'Bolt – héj (oldal- és hátfal, tető, padló)', '12 × 3,6 (belmagasság) × 10: lapos tető attikával, gerendás mennyezet, hátul udvari ajtó. A shopFront-tal együtt zárt épület. w, d, h.',
      [fv('Alap (12 × 10)', 'shopShell'), fv('Mélyebb (14)', 'shopShell', '{ d:14 }')]),
    it('silo', 'Bolt – adagoló-silósor', 'Falitartó deszkán n áttetsző henger száraz árúval (rizs, bab, zab, lencse), tölcsér, kifolyó, kar, tálca-polc. A hátlap a z = 0 síkban. n: 4–6.',
      [fv('Öt silo', 'bulkSilos'), fv('Négy', 'bulkSilos', '{ n:4 }'), fv('Hat', 'bulkSilos', '{ n:6 }')]),
    it('merleg', 'Bolt – mérleg üvegedénnyel', 'Pultra tehető: alap, mérőtálca, kijelző (üres folt), gombok, rizses üvegedény.', [fv('Alap', 'tareScale')]),
    it('befottespolc', 'Bolt – befőttes-polc', 'Négy deszka, hátlap; teli (rizs, bab, lencse) és üres befőttesüvegek, vászonzsákok (eladó saját edények). full: a teli üvegek aránya, seed.',
      [fv('Alap', 'jarShelf'), fv('Többnyire üres', 'jarShelf', '{ full:0.2, seed:9 }'), fv('Többnyire teli', 'jarShelf', '{ full:0.9, seed:2 }')]),
    it('utantolto', 'Bolt – tisztítószer-utántöltő', 'Állvány, n nagy kanna csappal, hátul üres krétatábla-folt, csepptálca, flakon a csap alatt. n: 3–4.', [fv('Négy kanna', 'refillStation'), fv('Három', 'refillStation', '{ n:3 }')]),
    it('zoldsegladak', 'Bolt – idényzöldség-ládák', 'Háromlépcsős állvány, hat fa láda: alma, krumpli, sárgarépa, körte, tök. Címketáblákkal.', [fv('Alap', 'produceCrates')]),
    it('pult', 'Bolt – eladópult', 'Deszkás test, világos fa lap, kassza (üres kijelző-folt), vászonzsákok papírzacskó helyett. w.', [fv('Alap (2,0)', 'shopCounter'), fv('Hosszabb (2,6)', 'shopCounter', '{ w:2.6 }')]),
    it('csomagolt', 'Bolt – előre csomagolt áru (állvány)', 'Hagyományos állapot: három polcos fémállvány, rajta színes műanyag zacskók és kartondobozok (kék, piros, zöld) – eldobható csomagolás. w, h, seed.', [fv('Alap', 'packagedGoods'), fv('Keskenyebb (0,8)', 'packagedGoods', '{ w:0.8, seed:3 }')]),
    it('betetrekesz', 'Bolt – visszaváltható üvegek rekeszben', 'Egymásra rakott rekeszek (n), a legfelsőben zöld, barna és áttetsző üvegek; loose: külön rekesz a földön.', [fv('Három + egy', 'returnCrates'), fv('Egy rekesz', 'returnCrates', '{ n:1, loose:false }')])
  );
})(typeof window !== 'undefined' ? window : globalThis);
