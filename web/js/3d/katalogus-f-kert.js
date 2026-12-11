// ============================================================
//  3D MODELL-KATALÓGUS – F kert (Méz és olíva): a Fenntartható otthonom kertjének modelljei
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS) – így a katalogus.js nem nő tovább.
//  Builderek: 3d/f-kert-novenyek.js, f-kert-novenyek2.js, f-kert-elohely.js, f-kert-viz.js, f-kert-ko.js, f-kert-butor.js, f-kert-targyak.js, f-kert-tarolas.js, f-kert-allatok.js
//  (JAVASLAT – docs/jatek-iranyelvek.md 4–4a., 7.). A tétel formája és a fv() ugyanaz, mint a katalogus.js-ben; az opciók leírása a builder-fájlok fejléc-kommentjében.
//  Betöltés: böngészőben a katalogus.js után (web/modellek.html), Node-ban a require maga is behúzza a katalogus.js-t (tests/check-3d.js).
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-kert.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F kert (Méz és olíva)', SEASONS = [['tavasz', 'Tavasz'], ['nyar', 'Nyár'], ['osz', 'Ősz'], ['tel', 'Tél']];
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const it = (id, name, desc, variants) => ({ id:'f-' + id, group:GROUP, style:'F', name, desc, variants });
  const seasons = (label, name, o) => SEASONS.map(([s, l]) => fv(label + ' – ' + l, name, `{ ${o ? o + ', ' : ''}season:'${s}' }`));

  C.GROUPS.push(GROUP);
  C.LIST.push(
    // ---------------- Növények I. (f-kert-novenyek.js) ----------------
    it('kert-gyumolcsfa', 'Gyümölcsfa (fajta + évszak)', 'Magasság 4,2, koronasugár 1,9 (haz.json gtree_m). kind: alma, körte, szilva, cseresznye; season: tavasz (rózsaszín-krém virágzó korona), nyár/ősz (gyümölccsel; ősszel áthangolt lomb), tél (csupasz ágak). fruit:false elhagyja a termést.',
      [...seasons('Alma', 'fruitTree', "kind:'apple'"), fv('Alma, termés nélkül', 'fruitTree', "{ kind:'apple', season:'nyar', fruit:false }"), fv('Körte – nyár', 'fruitTree', "{ kind:'pear', season:'nyar' }"), fv('Szilva – nyár', 'fruitTree', "{ kind:'plum', season:'nyar' }"), fv('Cseresznye – nyár', 'fruitTree', "{ kind:'cherry', season:'nyar' }"), fv('Cseresznye – tavasz', 'fruitTree', "{ kind:'cherry', season:'tavasz' }")]),
    it('kert-arnyekfa', 'Árnyékfa (fajta + évszak)', 'Magasság 6, koronasugár 2,7. kind: tölgy, hársfa, dió, nyír; season: tavasz, nyár, ősz, tél (csupasz ágak).',
      [...seasons('Tölgy', 'shadeTree', "kind:'oak'"), fv('Hársfa – nyár', 'shadeTree', "{ kind:'linden', season:'nyar' }"), fv('Dió – nyár', 'shadeTree', "{ kind:'walnut', season:'nyar' }"), fv('Nyír – nyár', 'shadeTree', "{ kind:'birch', season:'nyar' }"), fv('Nyír – ősz', 'shadeTree', "{ kind:'birch', season:'osz' }")]),
    it('kert-soveny', 'Sövény / kerítés (állapot a tárgyon)', 'Hossz 13,5 (X), magasság 1,5, vastagság Z (a játékban ry 90°). state: fence = csupasz léckerítés; native = a kerítés előtt őshonos, bogyós cserjék, virág és bogyó („ősi sövény” lépés).',
      [fv('Csupasz léckerítés', 'hedge', "{ state:'fence' }"), fv('Őshonos sövény', 'hedge', "{ state:'native' }"), fv('Rövid őshonos sövény', 'hedge', "{ state:'native', length:6 }")]),
    it('kert-bokor', 'Bokor (zöld / rózsa / bogyós)', '1,2 × 1,0 × 1,0 (haz.json bush). kind: green, rose (virágokkal), berry (bogyókkal); season: tavasz, nyár, ősz, tél.',
      [fv('Zöld – nyár', 'shrub', "{ kind:'green', season:'nyar' }"), fv('Rózsa – nyár', 'shrub', "{ kind:'rose', season:'nyar' }"), fv('Bogyós – ősz', 'shrub', "{ kind:'berry', season:'osz' }"), fv('Zöld – tél', 'shrub', "{ kind:'green', season:'tel' }")]),
    it('kert-levendula', 'Levendula', 'Kis tő virágzó fürtökkel (méhlegelő). color: ibolya (alap), kék, lila; size: méretező.',
      [fv('Ibolya', 'lavender'), fv('Kék', 'lavender', "{ color:'blue' }"), fv('Lila', 'lavender', "{ color:'lilac' }"), fv('Nagy tő', 'lavender', '{ size:1.5 }')]),
    // ---------------- Növények II. (f-kert-novenyek2.js) ----------------
    it('kert-malnasor', 'Málnasor (karós, drótos)', 'Hossz 3 (X), magasság 1,5: két cövek-sor, két drót, a vesszők levéllel és piros bogyóval.', [fv('Alap', 'raspberryTrellis'), fv('Hosszú sor', 'raspberryTrellis', '{ length:4.5 }')]),
    it('kert-gyep', 'Gyep / vadrét (állapot a tárgyon)', 'Alap 4 × 3. state: lawn = rövidre nyírt, sávos gyep; wild = magasabb fű, vadvirág-foltok (krém, pipacspiros, lila, rózsaszín) – a „vadrét” lépés. A sűrűség 40 fűcsomónál és 18 virágnál megáll.',
      [fv('Nyírt gyep', 'meadow', "{ state:'lawn' }"), fv('Vadrét', 'meadow', "{ state:'wild' }"), fv('Nagy vadrét', 'meadow', "{ state:'wild', w:6, d:4 }")]),
    it('kert-vadvirag', 'Vadvirág-csokor', 'Kis csokor a szórás és a darabszám szerint (count 5, spread 0,35).', [fv('Alap', 'wildflowers'), fv('Sűrűbb', 'wildflowers', '{ count:9, spread:0.5 }')]),
    it('kert-lomb', 'Lombkupac', 'Száraz levélkupac szétszórt levelekkel; size: méretező (a „lomb marad” lépés).', [fv('Alap', 'leafPile'), fv('Nagy', 'leafPile', '{ size:1.6 }')]),
    it('kert-magasagyas', 'Magaságyás (üres / beültetett)', '3 × 1,2 × 0,6 (haz.json veggie). state: empty = a kert kihasználatlan sarka (föld, rögök, fűcsomók); planted = saláta, karós paradicsom, sárgarépa.',
      [fv('Üres', 'raisedBed', "{ state:'empty' }"), fv('Beültetett', 'raisedBed', "{ state:'planted' }")]),
    it('kert-fuszerspiral', 'Fűszerspirál', '2,5 × 2,5 × 1,1 (haz.json herbspiral): kőfal csigavonalban, a föld a kövek mögött, fűszernövények, tetején rozmaring.', [fv('Alap', 'herbSpiral')]),
    // ---------------- Élőhely I. (f-kert-elohely.js) ----------------
    it('kert-itato', 'Madáritató (száraz / friss víz)', 'ø 1,2 × 0,92: talp, oszlop, sekély tál. water:false = üres, száraz tál két száraz levéllel; water:true = friss, világos vízfelszín.', [fv('Száraz', 'birdBath', '{ water:false }'), fv('Friss víz', 'birdBath', '{ water:true }')]),
    it('kert-etetove', 'Madáretető', '1,3 × 2,85 × 1,2: oszlop, deszkatálca magokkal, négy tartóléc, piros-barna tető.', [fv('Alap', 'birdFeeder')]),
    it('kert-fuggoetetove', 'Függő etető (magoszlop + faggyúgolyó)', '1,5 × 2,67 × 0,42: karó, kereszt-kar; az egyiken magoszlop, a másikon faggyúgolyó hálóban.', [fv('Alap', 'hangingFeeder')]),
    it('kert-ulog', 'Madár ülőág', '1,4 × 1,52 × 0,52: ágas ülőág köves talpon, vízszintes ülőrúddal.', [fv('Alap', 'birdPerch')]),
    it('kert-odu', 'Madárodú (falra / fára)', '0,62 × 0,92 × 0,67 (a tetővel): az origó a hátlap közepe (fára szerelhető).', [fv('Alap', 'nestBox')]),
    it('kert-madar', 'Madár (cinege / veréb)', '0,48 hosszú × 0,29 magas × 0,18 széles, talp y = 0. kind: tit (széncinege) | sparrow (házi veréb). parts:true → { body, wingL, wingR, pivots } a szárnycsapáshoz.',
      [fv('Széncinege', 'bird', "{ kind:'tit' }"), fv('Veréb', 'bird', "{ kind:'sparrow' }"), fv('Cinege, részekre bontva', 'bird', "{ kind:'tit', parts:true }")]),
    // ---------------- Víz és komposzt (f-kert-viz.js) ----------------
    it('kert-to', 'Kerti tó', 'Alap 5,5 × 5,5 (w, d), perem 0,14, nád 1,5-ig: két földsáv, sekély és mély víz, kövek, nád, tavirózsa-levelek, egy fehér virág. A „nincs tó” állapot a sima gyep (azt a játék adja).', [fv('Alap', 'pond'), fv('Kisebb, hosszúkás', 'pond', '{ w:4, d:3 }')]),
    it('kert-esovizhordo', 'Esővízgyűjtő hordó', '1,15 × 1,31 × 1,27 a csappal: fa hordó vasabroncsokkal, nyitott tetején látszik a víz. hose: locsolótömlő piros szórófejjel; level 0…1: vízszint (alap 0,7).',
      [fv('Alap', 'rainBarrel'), fv('Tömlővel', 'rainBarrel', '{ hose:true }'), fv('Üres hordó', 'rainBarrel', '{ level:0.1 }'), fv('Tele', 'rainBarrel', '{ level:1 }')]),
    it('kert-komposztlada', 'Komposztláda (zárt / nyitott)', '1,48 × 1,26 × 1,49: szekrényes láda, elöl alul bebúvó nyílás (a sünnek), felső ajtólap, fedél. open: a fedél felnyitva, látszik a komposzt.', [fv('Zárt', 'compostBox'), fv('Nyitott', 'compostBox', '{ open:true }')]),
    it('kert-komposzt3', 'Hármas komposztáló', '3,6 × 1,1 × 1,16: balra friss (zöld + héj), középen érő (fedéllel), jobbra kész komposzt (sötét morzsa).', [fv('Alap', 'compost3')]),
    // ---------------- Élőhely II. (f-kert-ko.js) ----------------
    it('kert-rovarhotel', 'Rovarhotel', '1,44 × 1,95 × 0,67 (a tetővel): két láb, négy rekesz (nádszál, fúrt fahasáb, szalma, lyukas tégla), lejtős tető.', [fv('Alap', 'insectHotel')]),
    it('kert-sunhaz', 'Sünház', '1,12 × 0,65 × 1,09 (a folyosóval): deszkaház, elöl rövid bebúvó folyosó, a tetején lombtakaró és ágak.', [fv('Alap', 'hedgehogHouse')]),
    it('kert-kofal', 'Száraz kőfal', 'n × 0,5 hosszú (X), 0,44 vastag, 0,52 magas; három sor, eltolt hézagokkal, kis mohafolt a tetején. n: 1…6 (alap 3).', [fv('3 egység', 'stoneWall'), fv('1 egység', 'stoneWall', '{ n:1 }'), fv('6 egység', 'stoneWall', '{ n:6 }')]),
    it('kert-korakas', 'Kőrakás', '1,37 × 0,99 × 1,14: négy nagy tizenkét lapú tömb, a tetején mohafolt.', [fv('Alap', 'stonePile')]),
    it('kert-ronkkupac', 'Rönkkupac', '1,3 × 0,87 × 0,91: 4 + 3 + 2 rönk, a vágáslap +Z felé néz, két aládúc.', [fv('Alap', 'logPile')]),
    it('kert-homokfurdo', 'Homokfürdő', '1,44 × 0,16 × 1,25 (a kövekkel): világos homok, kissé mélyebb fürdőmélyedés, körben kövek.', [fv('Alap', 'sandPatch')]),
    // ---------------- Bútor (f-kert-butor.js) ----------------
    it('kert-asztal', 'Kerti asztal', '1,6 × 0,75 × 1,0: sötét váz, a lap öt világos lécből, középen a napernyő-lyuk gyűrűje.', [fv('Alap', 'gardenTable')]),
    it('kert-szek', 'Kerti szék', '0,56 × 1,3 × 0,56 (az ülés eleje +Z; a játékban face → ry): váz, léc, krém párna.', [fv('Alap', 'gardenChair')]),
    it('kert-pad', 'Kerti pad', '1,6 × 0,9 × 0,5 (a háttámla −Z).', [fv('Alap', 'bench')]),
    it('kert-napernyo', 'Napernyő (nyitva / csukva)', 'ø 3,2 × 3,9. open (alapból true): nyitva kupola és szoknya; csukva összehajtott kúp a rúd körül.', [fv('Nyitva', 'parasol'), fv('Csukva', 'parasol', '{ open:false }')]),
    it('kert-terasz', 'Terasz (fa burkolat)', 'Alap 4,2 × 3 (w, d), magasság 0,12; közepes tónusú deszkák.', [fv('Alap', 'terrace'), fv('Széles', 'terrace', '{ w:6, d:3 }')]),
    // ---------------- Épületek és egyéb tárgyak (f-kert-targyak.js) ----------------
    it('kert-uveghaz', 'Üvegház', '3,4 × 2,6 × 2,6 (a gerinc a Z mentén, az ajtó elöl): áttetsző lapok, sötét váz, bent pad és palánták.', [fv('Alap', 'greenhouse')]),
    it('kert-szerszamos', 'Szerszámos kamra', '2,6 × 2,8 × 3,1 (elöl a lépcső; az ajtó elöl, a játékban face → ry).', [fv('Alap', 'shed')]),
    it('kert-ruhaszarito', 'Ruhaszárító (üres / ruhákkal)', 'Ø 2,6 × 3,4: forgó szárító. laundry: ruhák a köteleken (a „szabadban szárítás” lépés).', [fv('Üres', 'clothesDryer'), fv('Ruhákkal', 'clothesDryer', '{ laundry:true }')]),
    it('kert-tomlodob', 'Tömlődob', '0,7 × 0,8 × 0,5 (a dob tengelye Z).', [fv('Alap', 'hoseReel')]),
    it('kert-aknafedel', 'Aknafedél', '1,4 × 0,14 × 1,4: lapos, nem ütközik.', [fv('Alap', 'manhole')]),
    it('kert-lampa', 'Kerti lámpa (ki / be)', '0,25 × 1,3. on: a gömb lágy krém fénye + fényfolt a fűn (nem méz; a lámpa nem ütközik).', [fv('Kikapcsolva', 'gardenLamp'), fv('Bekapcsolva', 'gardenLamp', '{ on:true }')]),
    it('kert-postalada', 'Postaláda', '0,5 × 1,6 × 0,5 (oszlopon; a nyílás elöl).', [fv('Alap', 'mailbox')]),
    it('kert-kukak', 'Kukák (három kuka)', '2,3 × 1,75 × 1,0: balról kommunális (sötét), szelektív (tompa kék, sárga fedél), bio (barna-zöld); a jelük krém hatszög.', [fv('Alap', 'wheelieBins')]),
    // ---------------- Kerékpár, tárolás, burkolat, víz (f-kert-tarolas.js) ----------------
    it('kert-bicikli', 'Kerékpár (jó / lapos kerék)', '1,4 × 1,05 × 0,4 (a hosszán X, első kerék +X). flat: a hátsó kerék lapos; color: színszerep (water alap, red, leaf).',
      [fv('Alap (kék)', 'bike'), fv('Lapos hátsó kerék', 'bike', '{ flat:true }'), fv('Piros', 'bike', "{ color:'red' }"), fv('Zöld', 'bike', "{ color:'leaf' }")]),
    it('kert-biciklitarolo', 'Kerékpártároló (fedett, zárható)', '1,9 × 1,9 × 3,0: hátfal −X, a nyitott oldal +X; három kerékpár fér be Z mentén sorban.', [fv('Alap', 'bikeRack')]),
    it('kert-fatarolo', 'Tűzifa-tároló (ponyva / fészer)', '2,0 × 1,5 × 1,0. state: tarp = fa a földön, ponyva alatt; shed = fedett, oldalt nyitott, elemelt tároló, rendezett hasábokkal („tuzifa_szaraz”).', [fv('Ponyva alatt', 'woodStore', "{ state:'tarp' }"), fv('Fedett tároló', 'woodStore', "{ state:'shed' }")]),
    it('kert-burkolat', 'Burkolat (tömör / vízáteresztő)', 'Alap 3,2 × 3,2 (w, d). state: concrete = tömör lap, csak lefolyórés; permeable = hézagos lapok, fű a hézagban.', [fv('Tömör beton', 'paving', "{ state:'concrete' }"), fv('Vízáteresztő', 'paving', "{ state:'permeable' }")]),
    it('kert-esocso', 'Esőcsatorna-lefolyó (falra)', 'FALRA szerelt, az origó a hátlap közepe, y −2,0 (talaj) … +1,75 (ereszcsatorna). state: drain = a betonlapra vezet; lawn = a zöld felé fordított könyök, kavicságy.', [fv('Betonra vezet', 'downpipe', "{ state:'drain' }"), fv('Gyepre vezet', 'downpipe', "{ state:'lawn' }")]),
    it('kert-lepoko', 'Lépőkő', 'Ø 0,65 × 0,09. v: 0 = hatszög, 1 = négyszög, 2 = lapított kő.', [fv('Hatszög', 'pathStone', '{ v:0 }'), fv('Négyszög', 'pathStone', '{ v:1 }'), fv('Lapított kő', 'pathStone', '{ v:2 }')]),    // ---------------- Állatok (f-kert-allatok.js) ----------------
    it('kert-sun', 'Sün (áll / összegömbölyödve)', 'Valós méret: 0,24 hosszú × 0,12 magas (a gömb ≈ 0,12–0,14). Sötétbarna tüske-gúlák világosabb csúccsal, világos pofa, sötét orr-pötty. curl: true = összegömbölyödve. Egytömb.', [fv('Áll', 'hedgehog'), fv('Összegömbölyödve', 'hedgehog', '{ curl:true }')]),
    it('kert-beka', 'Béka (ülő)', 'Valós méret: 0,10 hosszú × 0,058 magas. Zöld hát, világos has, szemdudor. parts: true → { body, legs, pivots:{ legs } } (a hátsó lábpár a csípő-pivothoz mérve, X körül forgatható).', [fv('Alap', 'frog')]),
    it('kert-meh', 'Háziméh', 'Valós méret: 0,016 hosszú × 0,027 szárnyfesztáv. Okker–grafit csíkos potroh, szőrös tor, áttetsző szárnyak. parts: true → { body, wingL, wingR, pivots } (Z körül csapkodtatható).', [fv('Alap', 'bee')]),
    it('kert-lepke', 'Nappali lepke (négy faj)', 'Szárnyfesztáv ≈ 0,057, laposan kitárt. kind: admiral (atalanta), brimstone (citromlepke), blue (boglárka), white (káposztalepke). parts: true → { body, wingL, wingR, pivots }.',
      [fv('Atalanta', 'butterfly', "{ kind:'admiral' }"), fv('Citromlepke', 'butterfly', "{ kind:'brimstone' }"), fv('Boglárka', 'butterfly', "{ kind:'blue' }"), fv('Káposztalepke', 'butterfly', "{ kind:'white' }")])
  );
})(typeof window !== 'undefined' ? window : globalThis);
