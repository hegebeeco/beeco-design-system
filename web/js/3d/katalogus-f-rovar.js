// ============================================================
//  3D MODELL-KATALÓGUS – F kert lakói (Méz és olíva): rovarok, vadvirágok, őshonos cserjék – a Kert lakói nézegetőhöz (Csicsergősz / Anna kertje)
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS). Builderek: 3d/f-rovar.js, 3d/f-rovar2.js, 3d/f-rovar3.js (szitakötők, nádszál, harmat), 3d/f-kert-novenyek3.js (JAVASLAT).
//  A rovarok valódi méretben 1–3 cm-esek (0,02–0,06 egység): a katalógus nagyítva mutatja őket ({ s:30 } → 1 cm = 0,6 egység; a lepke { s:12 }).
//  A virágok valódi méretűek (~0,5 m = 1 egység); a cserjék 1,2 m magasak (h:2,4).
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-rovar.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F kert lakói (rovar, virág)';
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const it = (id, name, desc, variants) => ({ id:'f-' + id, group:GROUP, style:'F', name, desc, variants });
  const PARTS = ' RÉSZEK { body, wingL, wingR, foot }: a szárny a Z tengely körül csapkod (origó = szárny-zsanér).';

  C.GROUPS.push(GROUP);
  C.LIST.push(
    it('rovar-hazimeh', 'Háziméh (dolgozó)', 'Apis mellifera, kb. 1,2 cm. Borostyán és sötétbarna potroh-gyűrűk, barna tor, könyökös csáp, 2 + 2 áttetsző szárny. Arc nincs: valódi méh, nem a beeco méhecske. pollen: virágporcsomó a hátsó lábon.' + PARTS,
      [fv('Nagyítva (×30)', 'honeybee', '{ s:30 }'), fv('Virágporral', 'honeybee', '{ s:30, pollen:true }')]),
    it('rovar-poszmeh', 'Földi poszméh (dolgozó)', 'Bombus terrestris, kb. 1,5 cm. Zömök, fekete; sárga gallér a tor elején, sárga sáv a potrohon, piszkosfehér potrohvég.' + PARTS,
      [fv('Nagyítva (×30)', 'bumblebee', '{ s:30 }')]),
    it('rovar-falimeh', 'Vörös faliméh (nőstény)', 'Osmia bicornis, kb. 1 cm, magányos méh – a rovarhotel lakója. Fekete fej két kis szarvval, rozsdavörös, szőrös potroh.' + PARTS,
      [fv('Nagyítva (×30)', 'masonBee', '{ s:30 }')]),
    it('rovar-katica', 'Hétpettyes katica', 'Coccinella septempunctata, kb. 7 mm. Piros szárnyfedő 3 + 3 + 1 kiemelkedő fekete pöttyel, fekete előtor fehér sarokfolttal. A szárnyrész itt a két szárnyfedő.' + PARTS,
      [fv('Nagyítva (×30)', 'ladybird', '{ s:30 }')]),
    it('rovar-pavaszem', 'Nappali pávaszem (lepke)', 'Aglais io, kb. 5,5 cm szárnyfesztáv. Rozsdavörös szárny sötét szegéllyel, elöl kék-krém, hátul kék pettyes fekete szemfolt; a szárny alja sötét. fold: 0 kiterítve … 1 felcsukva.' + PARTS,
      [fv('Kiterítve (×12)', 'peacock', '{ s:12 }'), fv('Félig csukva', 'peacock', '{ s:12, fold:0.6 }')]),
    it('rovar-szitakoto', 'Sárga-narancs szitakötő (Sympetrum)', 'Kb. 3,8 cm, szárnyfesztáv kb. 5,5 cm. Felül összeérő, kétszínű összetett szem, okkersárga tor fekete oldalvonalakkal, vékony narancs potroh 10 szelvénnyel (a 8–9. sötét), vízszintesen kiterített szárny: megépített erezet, szárnyjegy, borostyán szárnytő. dew: harmatcseppek.' + PARTS,
      [fv('Nagyítva (×20)', 'darter', '{ s:20 }'), fv('Harmatosan', 'darter', '{ s:20, dew:true }')]),
    it('rovar-rablo', 'Zöld rabló (Lestes)', 'Kb. 4,5 cm. Két oldalt álló szem, fémzöld tor bronz csíkkal, hosszú zöld potroh krém gyűrűkkel; ülve a szárny félig nyitva (a rablók tartása). dew: harmatcseppek.' + PARTS,
      [fv('Nagyítva (×20)', 'damsel', '{ s:20 }'), fv('Harmatosan', 'damsel', '{ s:20, dew:true }')]),
    it('kert-nadszal', 'Nádszál / száraz fűszár (a szitakötő ülőhelye)', 'h cm-ben (alap 90), s nagyítás (a jelenetben a rovarokkal közös lépték). Nád: csomós szár, 4 szalagszerű levél, lila-barna buga; dry: narancsbarna, levél nélküli száraz szár. dew: harmatcseppek a száron.',
      [fv('Nád (×4)', 'reedStem', '{ s:4 }'), fv('Száraz szár, harmatos (×4)', 'reedStem', '{ s:4, dry:true, dew:true }')]),
    it('kert-vadvirag-faj', 'Vadvirág közelről (pipacs, búzavirág, margitvirág)', 'Egy tő, kb. 0,5 m (1 egység): szárak, tőlevelek, két nyílt virág és egy bimbó. A pipacs 4 szirma fekete tőfolttal, a búzavirág tölcséres kék virágai, a margitvirág fehér nyelves virágai sárga koronggal.',
      [fv('Pipacs', 'wildflower', "{ kind:'poppy' }"), fv('Búzavirág', 'wildflower', "{ kind:'cornflower' }"), fv('Margitvirág', 'wildflower', "{ kind:'daisy' }")]),
    it('kert-oshonos-cserje', 'Őshonos cserje (galagonya, kökény, gyepűrózsa)', 'Kb. 1,2 m (h:2,4). tavasz: a galagonya és a kökény fehéren virágzik (a kökény lomb nélkül); nyár: gyepűrózsa-virág, zöld termés; ősz: piros galagonya, hamvas kék kökény, ovális csipkebogyó.',
      [fv('Galagonya – tavasz', 'nativeShrub', "{ kind:'hawthorn', season:'tavasz' }"), fv('Galagonya – ősz', 'nativeShrub', "{ kind:'hawthorn', season:'osz' }"), fv('Kökény – tavasz', 'nativeShrub', "{ kind:'blackthorn', season:'tavasz' }"), fv('Kökény – ősz', 'nativeShrub', "{ kind:'blackthorn', season:'osz' }"),
        fv('Gyepűrózsa – nyár', 'nativeShrub', "{ kind:'dogrose', season:'nyar' }"), fv('Gyepűrózsa – ősz', 'nativeShrub', "{ kind:'dogrose', season:'osz' }")])
  );
})(typeof window !== 'undefined' ? window : globalThis);
