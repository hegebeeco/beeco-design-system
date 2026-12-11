// ============================================================
//  3D MODELL-KATALÓGUS – F gyerekszoba (Méz és olíva): gyerekágy, kisággy, íróasztal, forgószék, laptop, polc, játékláda, földgömb
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS). Builderek: 3d/f-gyerek.js (kidsBed, toddlerBed, kidsShelf), 3d/f-gyerek2.js (desk, officeChair, laptop),
//  3d/f-gyerek3.js (toyChestRig, globe). Lépték: 1 egység = 0,5 m; az eleje +Z, a fal a −Z oldalon. A mozgó részek (rig) szerződése a builder-fájlok fejléc-kommentjében.
//  A „Részek” nézet minden részt a saját pivotjához mérve, a „Nyitva” nézet a rig teljes elmozdulásánál mutat.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-gyerek.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F gyerekszoba (Méz és olíva)';
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const at = (label, rig, k) => ({ label, call:'F_MODELS.shape.kidsRigAt(F_STYLE.K, F_MODELS.' + rig + '(F_STYLE.K), ' + k + ')', build:() => FM().shape.kidsRigAt(FK(), FM()[rig](FK()), k) });
  const parts = (label, rig) => ({ label, call:'F_MODELS.shape.kidsRigParts(F_MODELS.' + rig + '(F_STYLE.K))', build:() => FM().shape.kidsRigParts(FM()[rig](FK())) });
  const it = (id, name, desc, variants) => ({ id:'f-' + id, group:GROUP, style:'F', name, desc, variants });
  C.GROUPS.push(GROUP);
  C.LIST.push(
    it('kids-bed', 'Gyerekágy (plüssmackóval)', '2,6 × 3,6 × 1,6 (X × Z × Y): egyszemélyes gyerekágy, a magas fejvég a −Z falnál, lábvég 1,0, matrac teteje 0,9; terrakotta paplan krém hajtókával, zsálya párna, plüssmackó. opts: color (váz), blanket. Díszlet / játéktárgy, nem mozog.',
      [fv('Alap', 'kidsBed'), fv('Zsálya váz, krém paplan', 'kidsBed', "{ color:'cream', blanket:'leafLight' }")]),
    it('toddler-bed', 'Kisággy (rácsos oldalú)', '1,5 × 3,0 × 1,2: rácsos oldalak (2 × 8 pálca), tömör fejvég (−Z), alacsony lábvég, zsálya takaró, terrakotta párna. opts: color, blanket. Díszlet, nem mozog.', [fv('Alap', 'toddlerBed')]),
    it('desk', 'Íróasztal (kihúzható fiókkal)', '1,9 × 0,95 × 1,2: világos tölgy, balra két láb, jobbra fiókos tömb (terrakotta frontok, olíva gomb); a lapon ceruzatartó és füzet. Rig: a felső fiók slide +Z 0,5 (id drawer, pivot [0,625 · 0,86 · 0]); nyitva jegyzettömb és kártya látszik benne.',
      [fv('Alap', 'desk'), at('Nyitva (fiók kint)', 'deskRig', 1), parts('Részek', 'deskRig')]),
    it('office-chair', 'Gyerek forgószék', '0,8 × 0,8 × 1,4: sötét ötágú talp görgőkkel, acél gázrugó, terrakotta ülés és háttámla. Rig: id seat (ülés + háttámla), pivot [0 · 0,6 · 0], spin y, to 1 (egy fordulat).',
      [fv('Alap', 'officeChair'), at('Negyed fordulat', 'officeChairRig', 0.25), parts('Részek', 'officeChairRig')]),
    it('laptop', 'Laptop (nyitva ↔ csukva)', '0,55 × 0,48 × 0,4 (talp y = 0, az asztalra): acélszürke test, sötét billentyűzet, nyitott (105°) fedél világos, felirat nélküli képernyővel. Rig: id lid, pivot [0 · 0,055 · −0,12], rot x, to +105 – kattintásra lecsukódik.',
      [fv('Nyitva', 'laptop'), at('Csukva', 'laptopRig', 1), parts('Részek', 'laptopRig')]),
    it('kids-shelf', 'Gyerek-könyvespolc', '1,43 × 0,56 × 2,4: zsálya polc, négy rekesz: lent játékdoboz kockákkal, két sor színes könyv, fent cserepes növény. opts: color, seed. Díszlet, nem mozog.', [fv('Alap', 'kidsShelf'), fv('Más könyvsorrend', 'kidsShelf', '{ seed:2 }')]),
    it('toy-chest-rig', 'Játékláda (nyíló fedéllel)', '1 × 0,8 × 0,73: ugyanaz a forma, mint az „attic-toy-chest”, a fedél külön részként; belül sötét betét és elrejtett kockák. Rig: id lid, pivot [0 · 0,42 · −0,4], rot x, to −53 (a nyugalmi −22°-ról −75°-ra nyílik).',
      [at('Alap (résnyire nyitva)', 'toyChestRig', 0), at('Nyitva', 'toyChestRig', 1), parts('Részek', 'toyChestRig')]),
    it('globe', 'Földgömb állvánnyal', '0,4 × 0,4 × 0,5 (talp y = 0): dió talp és csésze, kék tengerű gömb zöld/olíva szárazföld-foltokkal és jégsapkával. Rig: id sphere, pivot [0 · 0,3 · 0], spin y, to 1 – egyenes függőleges tengely.',
      [fv('Alap', 'globe'), at('Negyed fordulat', 'globeRig', 0.25), parts('Részek', 'globeRig')]),
  );
})(typeof window !== 'undefined' ? window : globalThis);
