// ============================================================
//  3D MODELL-KATALÓGUS – F pince (Méz és olíva): kazánház, mosókonyha, tároló
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS). Builderek: 3d/f-pince.js (kazánház), 3d/f-pince2.js (mosókonyha), 3d/f-pince3.js (tároló).
//  Lépték: 1 egység = 0,5 m. Falra szerelt tárgyaknál az origó a hátlap közepe; az opciók leírása a builder-fájlok fejléc-kommentjében.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-pince.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F pince (Méz és olíva)';
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const it = (id, name, desc, variants) => ({ id:'f-' + id, group:GROUP, style:'F', name, desc, variants });
  C.GROUPS.push(GROUP);
  C.LIST.push(
    it('gasboiler', 'Gázkazán (régi ↔ kondenzációs)', '0,8 × 0,45 × 1,2 (falra szerelt, origó = a hátlap közepe). Régi: sárgás doboz, huzatmegszakító és kürtő, nyomásmérő, tűzajtó. Kondenzációs: fehér, kijelzős, rövid füstcső, kondenzvíz-tömlő. doorOpen: izzó tűztér; trash: szemét a padlón (mount = a test közepének magassága, alap 1,6). Díszlet + játéktárgy (melegviz_mod, kazan_nem_szemetes).',
      [fv('Régi, légköri', 'gasBoiler'), fv('Régi, nyitott ajtó + szemét', 'gasBoiler', '{ doorOpen:true, trash:true }'), fv('Kondenzációs', 'gasBoiler', '{ condensing:true }')]),
    it('hotwatertank', 'Melegvíz-tároló (csupasz ↔ szigetelt ↔ napkollektoros)', 'ø 0,7 × 1,4 (talp y = 0). Csupasz acéltartály; szigetelt: vastag krém köpeny zöld sávval; solar: szivattyúcsoport, két cső fölfelé (kék, narancs) és tágulási edény. Játéktárgy (melegviz_mod).',
      [fv('Csupasz', 'hotWaterTank'), fv('Szigetelt', 'hotWaterTank', '{ insulated:true }'), fv('Szigetelt + napkollektoros kör', 'hotWaterTank', '{ insulated:true, solar:true }')]),
    it('gasmeter', 'Gázóra (hagyományos ↔ okos)', '0,8 × 0,4 × 0,7 (falra szerelt, origó = a hátlap közepe): két cső könyökkel, kerek számlálóablak, szelep. smart: fekete kijelzős modul zöld jelzőfénnyel és antennával. Játéktárgy (gazora).',
      [fv('Hagyományos', 'gasMeter'), fv('Okos', 'gasMeter', '{ smart:true }')]),
    it('codetector', 'Szén-monoxid-érzékelő (van ↔ nincs)', '0,22 × 0,08 × 0,22 (falra szerelt, origó = a hátlap közepe): fehér kupolás ház résekkel és zöld ledvel; present:false = csak az üres tartólap két csavarral. Játéktárgy (co_erzekelo).',
      [fv('Felszerelve', 'coDetector'), fv('Hiányzik (üres tartó)', 'coDetector', '{ present:false }')]),
    it('washingmachine', 'Mosógép (hagyományos ↔ eco, póló a dobban)', '1,2 × 1,2 × 1,6, talp y = 0, eleje +Z: fehér test, sötét kezelősáv, kerek ablak. eco: zöld címke és a jobb oldalra akasztott szűrőzsák (x +0,6 … +0,83); shirt: műszálas póló a dobban. Játéktárgy (mosas, mikromuanyag_mosas).',
      [fv('Hagyományos', 'washingMachine'), fv('Eco + szűrőzsák', 'washingMachine', '{ eco:true }'), fv('Póló a dobban', 'washingMachine', '{ shirt:true }'), fv('Eco + póló', 'washingMachine', '{ eco:true, shirt:true }')]),
    it('tumbledryer', 'Szárítógép (ki ↔ be)', '1,2 × 1,2 × 1,6: krémfehér test, programgomb, kondenzvíz-fiók, hátul kifúvó cső (z −0,6 … −0,85). on: izzó dob, forgó ruhák, narancs jelzőfény. Játéktárgy (szarito).',
      [fv('Kikapcsolva', 'tumbleDryer'), fv('Bekapcsolva', 'tumbleDryer', '{ on:true }')]),
    it('dryingrack', 'Szárítóállvány / kötél (ingyenes szárítás)', '1,4 × 0,7 × 1,4: összecsukható állvány két A-lábbal, öt rúddal és négy ruhával. line: két oszlop közt kifeszített kötél (2,4 × 0,2 × 1,9) ugyanazokkal a ruhákkal. Játéktárgy (szarito: kotel).',
      [fv('Állvány', 'dryingRack'), fv('Kötél', 'dryingRack', '{ line:true }')]),
    it('laundrycounter', 'Közműpult mosogatóval (papír ↔ textil törlő)', '2 × 0,9 × 1,5 (a pult teteje y = 1,5; a csap y ≈ 1,85; face:\'s\' → ry 180°): világos fa test dupla ajtóval, krém lap, süllyesztett mosogató. towel: papírtekercs tartón vagy rúdra akasztott textilkendők a jobb végén. Díszlet + játéktárgy (textil_kendo).',
      [fv('Alap', 'laundryCounter'), fv('Papírtörlő', 'laundryCounter', "{ towel:'paper' }"), fv('Textil kendő', 'laundryCounter', "{ towel:'cloth' }")]),
    it('detergentshelf', 'Mosószeres polc (túladagolt ↔ eco)', '1,4 × 0,4 × 0,75, falra szerelt (origó = a hátlap közepe, y = 0 a deszka teteje). many: két nagy kanna, kicsöpögött folt, öblítő- és illatosító-flakon; eco: adagolópohár és két töltő üveg. Játéktárgy (mososzer_adag, oblito_illatosito).',
      [fv('Sok szer, túladagolva', 'detergentShelf'), fv('Adagolópohár, töltő üvegek', 'detergentShelf', "{ mode:'eco' }")]),
    it('chestfreezer', 'Fagyasztóláda (zárva ↔ nyitva)', '1,6 × 0,8 × 1 (zárva): fehér láda, szellőzőrések, zöld üzemjelző, fogantyús fedél. open: a fedél 105°-ra hátrabillen (y legfeljebb 1,75), látszik a belső és három fagyasztott doboz. Díszlet.',
      [fv('Zárva', 'chestFreezer'), fv('Nyitva', 'chestFreezer', '{ open:true }')]),
    it('cellarshelf', 'Pince-polc (üres ↔ éléskamra)', '2 × 0,9 × 2,4 (a játékban w 0,9 × d 2 → ry 90°): nyitott fa polc négy deszkával. full: hat befőttes üveg a második deszkán, alul burgonyás és almás rekesz. Díszlet + játéktárgy (pince_eleskamra).',
      [fv('Üres', 'cellarShelf'), fv('Éléskamra', 'cellarShelf', '{ full:true }')]),
    it('cellardoor', 'Pinceajtó (huzatos rés ↔ tömített)', '1,6 × 0,1 × 4 (keret 1,6 × 4,1): zsálya ajtólap sötét fakeretben. Rés: az ajtólap alatt fénycsík és fényfolt a padlón; sealed: sötét tömítőcsík zárja. Játéktárgy (pinceajto).',
      [fv('Huzatos rés', 'cellarDoor'), fv('Tömítve', 'cellarDoor', '{ sealed:true }')]),
    it('utilitycabinet', 'Közműszekrény', '1,2 × 0,9 × 1,2: sötét lábazat, világos fa test, két ajtólap és fogantyú, krém lap. Díszlet.', [fv('Alap', 'utilityCabinet')]),
    it('workbench', 'Barkácspad (satuval, fiókokkal)', '3 × 1,4 × 1,8 (háta a falnál z = −0,6; a satu fogantyúja z +0,87-ig): világos lap, négy láb, alsó polc, fiókos szekrény, balra satu, a lapon kalapács, vízmérték, szögesdoboz. Díszlet.', [fv('Alap', 'workbench')]),
    it('pegboard', 'Szerszámtábla (falra szerelt)', '2,4 × 0,14 × 1,6 (hátlap a z = 0 falon, y = 0 a tábla közepe): sötét tábla, kalapács, fűrész, franciakulcs, fogó, két csavarhúzó, mérőszalag. Díszlet.', [fv('Alap', 'pegboard')]),
    it('ladder', 'Létra (falnak döntve)', '0,95 × 1 × 4,4 (a felső vége a falnál z ≈ 0,05, y = 4,4; a talp z = +1,0): világos fa, nyolc fok. Díszlet.', [fv('Alap', 'ladder')]),
    it('gardentools', 'Kerti szerszámok + locsolócső', '2,9 × 1,1 × 3,9 (a nyelek a falnak dőlnek: felső vég z ≈ 0,05; a talp z ≈ 0,7): ásó, gereblye, kapa; a padlón feltekert zöld cső narancs szórófejjel (x +0,8 … +1,8). Díszlet.', [fv('Alap', 'gardenTools')]),
    it('tyrestack', 'Téli gumik (torony)', 'ø 1,4 × 0,38 · n + 0,1 (talp y = 0), n alap 4, 1–6; a felső gumiban acél felni. Díszlet.', [fv('4 gumi', 'tyreStack'), fv('2 gumi', 'tyreStack', '{ n:2 }')]),
    it('paintcans', 'Festékesdobozok, ecset, festőhenger', '2,8 × 0,8 × 0,6: három fémdoboz (az egyik nyitva, piros festékkel, ecsettel a peremén), festőhenger fehér tálcában. Díszlet.', [fv('Alap', 'paintCans')]),
    it('winerack', 'Borospolc (palackokkal)', '1,4 × 0,8 × 1,6: világos fa polc, három sor × három fekvő palack (nyak +Z felé). Díszlet.', [fv('Alap', 'wineRack')]),
    it('barrel', 'Káposztás hordó (tányérral és kővel)', 'ø 1,24 × 1,94: nyolcszög-donga, négy vas abroncs, krém lefogó tányér, szürke kő. Díszlet.', [fv('Alap', 'barrel')]),
    it('demijohn', 'Fonott demizson (1 ↔ 2)', 'ø 0,9 × 1,3: zöld üvegballon, világos fonott alj, dugó. opts.n 1–2 (a második x +0,95-nél, 90%-os). Díszlet.', [fv('Egy', 'demijohn'), fv('Kettő', 'demijohn', '{ n:2 }')]),
    it('sodacrate', 'Szódásüveg-rekesz', '0,84 × 0,58 × 0,78: kék rekesz, hat halvány szifonos üveg (2 × 3) sötét fejjel. Díszlet.', [fv('Alap', 'sodaCrate')]),
    it('jarplank', 'Befőttes polcdeszka (falra szerelt)', '2 × 0,5 × 0,9 (hátlap a z = 0 falon; y = 0 a deszka felső síkja, a deszka y −0,06 … 0, a konzol y −0,42-ig): sötét deszka két konzolon, öt befőttes üveg. Díszlet.', [fv('Alap', 'jarPlank')]),
  );
})(typeof window !== 'undefined' ? window : globalThis);
