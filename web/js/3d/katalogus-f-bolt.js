// ============================================================
//  3D MODELL-KATALÓGUS – F bolt (Méz és olíva): a csomagolásmentes bolt homlokzata, héja és berendezése
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS), a katalogus-f-epulet.js mintájára.
//  Builderek: 3d/f-bolt.js (shopFront, shopShell, bulkSilos, tareScale), 3d/f-bolt2.js (jarShelf, refillStation, produceCrates, shopCounter, returnCrates, packagedGoods), 3d/f-bolt3.js (basketStand, jarSwapShelf, spiceRack, gondola), 3d/f-bolt5.js (flourBins, liquidShelf, giftShelf, homeIsland), 3d/f-bolt4.js (householdShelf, breadRack, dairyFridge, sectionBoard). Az opciók leírása a builder-fájlok fejléc-kommentjében.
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
    it('silo', 'Bolt – adagoló-silósor', 'Falitartó deszkán n áttetsző henger száraz árúval (rizs, bab, zab, lencse), tölcsér, kifolyó, kar, tálca-polc. A hátlap a z = 0 síkban. n: 4–6, fills: a tartalmak színe/neve (rice, beans, oats, lentil, nut, coffee, muesli).',
      [fv('Öt silo', 'bulkSilos'), fv('Négy', 'bulkSilos', '{ n:4 }'), fv('Hat', 'bulkSilos', '{ n:6 }'), fv('Hat: gabona, hüvelyes, müzli, dió, kávébab', 'bulkSilos', "{ n:6, fills:['oats', 'lentil', 'beans', 'nut', 'muesli', 'coffee'] }")]),
    it('merleg', 'Bolt – mérleg üvegedénnyel', 'Pultra tehető: alap, mérőtálca, kijelző (üres folt), gombok, rizses üvegedény.', [fv('Alap', 'tareScale')]),
    it('befottespolc', 'Bolt – befőttes-polc', 'Négy deszka, hátlap; teli (rizs, bab, lencse) és üres befőttesüvegek, vászonzsákok (eladó saját edények). full: a teli üvegek aránya, seed.',
      [fv('Alap', 'jarShelf'), fv('Többnyire üres', 'jarShelf', '{ full:0.2, seed:9 }'), fv('Többnyire teli', 'jarShelf', '{ full:0.9, seed:2 }')]),
    it('utantolto', 'Bolt – tisztítószer-utántöltő', 'Állvány, n nagy kanna csappal, hátul üres krétatábla-folt, csepptálca, flakon a csap alatt. n: 3–4.', [fv('Négy kanna', 'refillStation'), fv('Három', 'refillStation', '{ n:3 }')]),
    it('zoldsegladak', 'Bolt – idényzöldség-ládák', 'Háromlépcsős állvány, hat fa láda: alma, krumpli, sárgarépa, körte, tök. Címketáblákkal.', [fv('Alap', 'produceCrates')]),
    it('pult', 'Bolt – eladópult', 'Deszkás test, világos fa lap, kassza (üres kijelző-folt), vászonzsákok papírzacskó helyett. w.', [fv('Alap (2,0)', 'shopCounter'), fv('Hosszabb (2,6)', 'shopCounter', '{ w:2.6 }')]),
    it('csomagolt', 'Bolt – előre csomagolt áru (állvány)', 'Hagyományos állapot: három polcos fémállvány, rajta színes műanyag zacskók és kartondobozok (kék, piros, zöld) – eldobható csomagolás. w, h, seed.', [fv('Alap', 'packagedGoods'), fv('Keskenyebb (0,8)', 'packagedGoods', '{ w:0.8, seed:3 }')]),
    it('betetrekesz', 'Bolt – visszaváltható üvegek rekeszben', 'Egymásra rakott rekeszek (n), a legfelsőben zöld, barna és áttetsző üvegek; loose: külön rekesz a földön.', [fv('Három + egy', 'returnCrates'), fv('Egy rekesz', 'returnCrates', '{ n:1, loose:false }')])
    ,
    it('kosarallvany', 'Bolt – kosár- és zsákállvány', 'Bejárat: fa állvány, két hordfüles vesszőkosár, összehajtott vászonzsákok, alul két nagy kosár zsákokkal – kölcsönzésre. w.', [fv('Alap', 'basketStand')]),
    it('uvegcsere', 'Bolt – üvegcsere-polc', 'Alacsony polc: hozd be / vidd el a tiszta befőttesüveget – három szinten vegyes üres üvegek, alul fa láda, üres cédula-folt. w.', [fv('Alap', 'jarSwapShelf')]),
    it('fuszerpolc', 'Bolt – fűszer- és teapolc', 'Falipolc: sok kis fűszeres üvegcse, teásdobozok, papírzacskó-tartó, fém kanalak kampón, alul zsákok. w.', [fv('Alap', 'spiceRack')]),
    it('sziget', 'Bolt – kínáló sziget (konyha / fürdő)', 'Kétoldalas, alacsony sziget fa tálcákban/ládákban, krétatábla-jelzővel. kitchen: üvegek, méhviaszos kendők, kulacsok, ételhordók, hálózsákok, fa evőeszköz. bath: samponszappan, szilárd dezodor, bambusz fogkefe, fogpor, mosható korongok, borotva, fa fésű. theme, w, sign.',
      [fv('Konyha és tárolás', 'gondola', '{ theme:\'kitchen\' }'), fv('Fürdőszoba', 'gondola', '{ theme:\'bath\' }'), fv('Konyha, jelző nélkül', 'gondola', '{ theme:\'kitchen\', sign:false }')]),
    it('haztartaspolc', 'Bolt – háztartási polc', 'Falipolc: szilárd mosogatószappan, mosogatókefék, luffa-szivacs, textil törlőkendők, szódabikarbóna és citromsav üvegben, ecet palackban, alul kannák. w.', [fv('Alap', 'householdShelf')]),
    it('kenyerallvany', 'Bolt – kenyérállvány', 'Háromszintes falállvány, kosarakban kenyér (cipó, bagett) és péksütemény; tetején vászonzsákok. w.', [fv('Alap', 'breadRack')]),
    it('hutopult', 'Bolt – hűtőpult (nyitott ajtókerettel)', 'Az ajtókeretben tej és joghurt visszaváltós üvegben, tojás tálcán, vaj, sajt. w.', [fv('Alap', 'dairyFridge')]),
    it('tabla', 'Bolt – részleg-tábla', 'Falra akasztott krétatábla-jelző, üres sötétzöld mező szöveg nélküli piktogrammal. kind: wheat, drop, bread, toothbrush, jar, gift; w, y.',
      [fv('Búza', 'sectionBoard', '{ kind:\'wheat\' }'), fv('Csepp', 'sectionBoard', '{ kind:\'drop\' }'), fv('Kenyér', 'sectionBoard', '{ kind:\'bread\' }'), fv('Fogkefe', 'sectionBoard', '{ kind:\'toothbrush\' }'), fv('Ajándék', 'sectionBoard', '{ kind:\'gift\' }')]),
    it('kimerohordo', 'Bolt – kimérő hordók (liszt, dara, tészta, só–cukor)', 'A silósor alá tehető: négy nyitott fa hordó – liszt (fehér kúp, lapát), dara (kerek drapp kupac), tészta (penne, masni, kiálló spagetti), só és cukor osztott hordóban (kockacukor-piramis). n: 3–5.', [fv('Négy hordó', 'flourBins'), fv('Három', 'flourBins', '{ n:3 }')]),
    it('folyekonypolc', 'Bolt – folyékony kimérő falipolc (magkrém, szörp)', 'Falipolc: pumpás magkrém-üvegek, szörpös palackok, két szörp-adagoló csappal, lent két fekvő hordó csappal és üres csatos üvegek. w.', [fv('Alap', 'liquidShelf')]),
    it('ajandekpolc', 'Bolt – ajándéksarok (gyertya, könyv, utalvány)', 'Falipolc: gyertyák (üveg, henger, szál, bádogdoboz), könyvek üres gerinccel, ajándékutalvány-kártyák kosárban, boríték, masnis ajándékdobozok. w.', [fv('Alap', 'giftShelf')]),
    it('kiegeszitosziget', 'Bolt – kiegészítő sziget (testápolás, intim, szívószál, papír)', 'Kétoldalas sziget. Egyik oldal: arc- és testápolás, menstruációs kehely és mosható betét. Másik oldal: szívószál, tárolótasak, újrahasznosított papír (WC-papír, zsebkendő, papírtörlő). w. (A jelző – sign:true – a 2000 △ fölé visz, ezért a katalógusban nincs.)', [fv('Alap', 'homeIsland')])
  );
})(typeof window !== 'undefined' ? window : globalThis);
