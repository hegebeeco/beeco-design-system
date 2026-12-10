// ============================================================
//  3D MODELL-KATALÓGUS – F padlás (Méz és olíva): szarufa-váz, födém, feljáró, tetőablak, lom, égő, inverter
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS), a katalogus-f-bolt.js mintájára.
//  Builderek: 3d/f-padlas.js (atticFrame, atticFloorInsulation, atticHatch, roofWindow, solarInverter), 3d/f-padlas2.js (boxStack, suitcase, xmasBox, clothesRack, atticShelf), 3d/f-padlas3.js (sled, toyChest, atticCabinet, bareBulb, junkPile).
//  Lépték: 1 egység ≈ 0,5 m (a 1,75 m-es ember 3,5 egység). Az opciók leírása a builder-fájlok fejléc-kommentjében. JAVASLAT – a Fenntartható otthonom padlása.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-padlas.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F padlás (Méz és olíva)';
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const it = (id, name, desc, variants) => ({ id:'f-' + id, group:GROUP, style:'F', name, desc, variants });
  C.GROUPS.push(GROUP);
  C.LIST.push(
    it('attic-frame', 'Tetőváz belülről (kontyolt, 45°)', 'Kb. 18,9 × 18,9 × 9,8; origó = a padlás padlójának közepe (y = 0), 1 egység ≈ 0,5 m. Négyzetalapú piramistető 45°-on: négy élszarufa, szarufák 1,8-enként, talpszelemen a térdvonalon (a falnál 0,7 magas), szelemen-gyűrű négy oszlopon (a középtől 4,5-re), fogópárok 5,2 magasan; a kéménynél (−3,2; −3) rés, két csonkfő-gerendával. y(c) = rise·(1 − c/(half + 0,9)) − 0,2. opts: half, rise, post, spacing, chimney. Díszlet.', [fv('Alap', 'atticFrame'), fv('Kémény nélkül', 'atticFrame', '{ chimney:false }')]),
    it('attic-floor', 'Padlásfödém-folt (csupasz / szigetelt) – „padlas”', '3 × 2,4 (X × Z), talp y = 0, tetején 0,41; origó a közepe (opts: w, d). Csupasz: gerendák, köztük sötét üreg, három kopott, hézagos deszka. Szigetelt: ásványgyapot-paplanok (világos, meleg sárgásszürke) a gerendák közt + deszka-járda. Játéktárgy (hagyományos = szigeteletlen, okos = szigetelt).', [fv('Szigeteletlen', 'atticFloorInsulation', '{ insulated:false }'), fv('Szigetelt', 'atticFloorInsulation', '{ insulated:true }')]),
    it('attic-hatch', 'Padlásfeljáró (deszka-fedél / szigetelt, tömített) – „padlasfeljaro”', '1,4 × 1,0, origó a nyílás közepe, y = 0 a padló; a zsanér hátul (−Z). Régi: vékony deszka-fedél, körben látható rés a sötét nyílásra (huzat). Szigetelt: vastag fedél szigetelőlappal, körben tömítőcsík. open: a fedél 72°-ra felnyitva, a lehajtható létra lemegy y = −3,1-ig. Játéktárgy.', [fv('Régi, rés (zárt)', 'atticHatch'), fv('Szigetelt, tömített (zárt)', 'atticHatch', '{ insulated:true }'), fv('Régi, nyitva létrával', 'atticHatch', '{ open:true }'), fv('Szigetelt, nyitva', 'atticHatch', '{ insulated:true, open:true }')]),
    it('roof-window', 'Tetőablak (a 45°-os síkra)', '1,5 × 2,2 × 0,14 (X × Z × Y; a kávaszegéllyel 2,0 × 2,7); origó a közepe, az XZ síkban fekszik – a játék a tetősíkra dönti (45°). Fa keret, osztó, áttetsző üveg, cinklemez szegély. Díszlet.', [fv('Alap', 'roofWindow')]),
    it('attic-boxes', 'Dobozkupac', 'Kartondobozok halma, szalaggal; n 1…6 (szintenként 1 · 2 · 2+1 · 2+1+1 · 3+2 · 3+2+1), seed. 1 doboz 0,8 × 0,8 × 0,65; 4 doboz 1,8 × 0,8 × 1,9; 6 doboz 2,8 × 0,8 × 1,8. Díszlet / apróság.', [fv('4 doboz', 'boxStack'), fv('1 doboz', 'boxStack', '{ n:1, seed:5 }'), fv('6 doboz', 'boxStack', '{ n:6, seed:3 }')]),
    it('attic-suitcase', 'Bőrönd', '1,1 × 0,46 × 0,9 (X × Z × Y): világos barna test, sötét lábak és pántok, fogó, két csat. Apróság.', [fv('Alap', 'suitcase')]),
    it('attic-xmas-box', 'Karácsonyi doboz (girlanddal)', '1,26 × 0,96 × 0,9: kartondoboz felhajtott fülekkel, kilóg belőle a girland, két piros és egy krém gömb. Apróság.', [fv('Alap', 'xmasBox')]),
    it('attic-clothes-rack', 'Ruhafogas ruhazsákokkal', '1,7 × 0,78 × 3,0 (X × Z × Y): kétoldali A-láb, a rúdon öt ruhazsák (zsálya / krém / világoskék) és egy sötét kabát. Díszlet.', [fv('Alap', 'clothesRack')]),
    it('attic-shelf', 'Padlás-polc (dobozok, befőttek)', '2 × 0,9 × 2,4 (X × Z × Y; a haz.json 0,9 × 2-es talpához ry = 90°): négy deszka, dobozok, befőttesüvegek piros fedéllel, kosár, összehajtott takaró. Díszlet.', [fv('Alap', 'atticShelf')]),
    it('attic-sled', 'Szán', '0,8 × 1,6 × 0,55: fa szán vas talpakkal, felkunkorodó orral, kormányrúddal és kötéllel; az eleje +Z. Apróság.', [fv('Alap', 'sled')]),
    it('attic-toy-chest', 'Játékláda', '1 × 0,8 × 0,73: zsálya láda vasalt pántokkal, a fedele résnyire nyitva; maci, labda, fakocka kandikál. Apróság.', [fv('Alap', 'toyChest')]),
    it('attic-cabinet', 'Régi szekrény', '1,26 × 1,0 × 1,2: sötét fa, négy láb, két kazettás ajtó, gombok, párkány; az eleje +Z. Díszlet.', [fv('Alap', 'atticCabinet')]),
    it('attic-bulb', 'Lógó égő (régi izzó / LED) – „égő”', 'Origó = a mennyezeti rózsa (y = 0), lefelé lóg 1,55-ig (LED: 1,45). Régi izzó: körte alakú üveg hevítőszállal; LED: matt gömb, bordás alu talp, zöld gyűrű. on: a bura krém-fehéren (LED: fehéren) világít. Játéktárgy.', [fv('Régi izzó, ki', 'bareBulb'), fv('Régi izzó, ég', 'bareBulb', '{ on:true }'), fv('LED, ki', 'bareBulb', '{ led:true }'), fv('LED, ég', 'bareBulb', '{ led:true, on:true }')]),
    it('attic-junk', 'A lom a padláson – „lom_padlason”', 'Rendetlen: törött szék, két szemeteszsák, feltekert szőnyeg, dobozok, maci, labda, kockák (kb. 2,9 × 2,0 × 0,75). Rendezett: három doboz-kupac (zsálya pánt = javítanivaló, kék = továbbadható, grafit = hulladék; üres címke-lap) + a megjavított szék (kb. 2,9 × 0,7 × 1,0). Játéktárgy.', [fv('Rendetlen (hagyományos)', 'junkPile'), fv('Rendezett (három kupac)', 'junkPile', '{ tidy:true }')]),
    it('solar-inverter', 'Napelem-inverter (falra) – JAVASLAT', 'JAVASLAT: nincs a játék tárgylistájában. 0,8 × 1,6 × 0,54 (X × Y × Z), origó a hátlap közepe, talp y = 0, a fal +Z oldalán: test, hűtőbordák, előlap, kábelcsatorna lefelé, két kábel, állapotfény. on: zöld fény; ki: sötét.', [fv('Be', 'solarInverter', '{ on:true }'), fv('Ki', 'solarInverter', '{ on:false }')]),
  );
})(typeof window !== 'undefined' ? window : globalThis);
