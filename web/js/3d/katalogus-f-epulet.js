// ============================================================
//  3D MODELL-KATALÓGUS – F épületek (Méz és olíva): a Fenntartható otthonom házai, beállója, napelemje, homlokzat-foltja
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS), a katalogus-f-kert.js mintájára.
//  Builderek: 3d/f-epulet.js (neighbourHouse, panelBlock, chimney), 3d/f-epulet2.js (carport, solarArray, facadePatch). Az opciók leírása a builder-fájlok fejléc-kommentjében.
//  (JAVASLAT – docs/jatek-iranyelvek.md 4–4a., 7.). A saját ház héja (houseShell) nincs itt: az adatból épül a játékban.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-epulet.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F épületek (Méz és olíva)';
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const it = (id, name, desc, variants) => ({ id:'f-' + id, group:GROUP, style:'F', name, desc, variants });

  C.GROUPS.push(GROUP);
  C.LIST.push(
    it('epulet-szomszedhaz', 'Szomszéd ház (nyereg- és kontyolt tető)', '14 × 11 × 17 (w × h × d, haz.json szomszedok). wall, roof: szín (a palettához keveredik); roofType: gable | hip; seed: ablakok, kémény, bejárat. Bejárat a +Z oldalon, a kémény a gerinc mellett.',
      [fv('Nyeregtető, krém fal, téglatető', 'neighbourHouse', "{ w:14, d:17, h:11, wall:'#e8dcc0', roof:'#8f4a3a', roofType:'gable', seed:1 }"), fv('Kontyolt, szürkés fal, pala', 'neighbourHouse', "{ w:14, d:17, h:11, wall:'#dfe5e4', roof:'#5b6068', roofType:'hip', seed:2 }"),
       fv('Nyereg, barna tető', 'neighbourHouse', "{ w:14, d:17, h:11, wall:'#efe1cf', roof:'#7a5a48', roofType:'gable', seed:3 }"), fv('Nyereg, cserépszín (w > d: X-gerinc)', 'neighbourHouse', "{ w:16, d:13, h:11, wall:'#e6d3bd', roof:'#a8503c', roofType:'gable', seed:4 }"),
       fv('Kontyolt 12 × 12', 'neighbourHouse', "{ w:12, d:12, h:11, wall:'#e6d3bd', roof:'#7a5a48', roofType:'hip', seed:5 }"), fv('Alacsony, egy sor ablak', 'neighbourHouse', '{ w:10, d:10, h:8, seed:6 }')]),
    it('epulet-panelhaz', 'Panelház', '52 × 22 × 14 (haz.json blokk). Ablaksávok emeletenként, panelhézagok, három lépcsőház-sáv, erkélyek elöl, peremfal, gépház. seed: erkélyek ritmusa, a gépház oldala.',
      [fv('Alap (52 × 14 × 22)', 'panelBlock'), fv('Másik ritmus', 'panelBlock', '{ seed:2 }'), fv('Kisebb (30 × 12 × 15)', 'panelBlock', '{ w:30, d:12, h:15, seed:3 }')]),
    it('epulet-carport', 'Autóbeálló', '5,5 × 3,2 × 10,6: négyzetes oszlopok oldalanként (posts), két hosszgerenda, szarufák, lapos lemeztető. A magasság a tető tetejéig.',
      [fv('Három oszlop oldalanként', 'carport'), fv('Két oszlop', 'carport', '{ posts:2 }'), fv('Öt oszlop, hosszabb', 'carport', '{ posts:5, d:14 }')]),
    it('epulet-kemeny', 'Kémény', 'Tégla törzs, világos gyűrű, fedlap, füstcső. h: a fedlapig.', [fv('Alap (2,2)', 'chimney'), fv('Magas (4)', 'chimney', '{ h:4 }')]),
    it('epulet-napelem', 'Tetőre szerelt napelem-mező (ki / be)', 'Modul 2,0 × 1,4; cols × rows, tilt = a tető dőlése (rad). on: mélykék cellák, világos keret · ki: tompa cellák, sötét keret. Az alsó éle y = 0.',
      [fv('Kikapcsolva 3 × 2', 'solarArray'), fv('Bekapcsolva 3 × 2', 'solarArray', '{ on:true }'), fv('Döntve (0,45 rad) 4 × 3, be', 'solarArray', '{ cols:4, rows:3, tilt:0.45, on:true }'), fv('Egy sor 5 × 1', 'solarArray', '{ cols:5, rows:1, on:true }')]),
    it('epulet-homlokzatfolt', 'Homlokzat-folt (repedezett / szigetelt)', 'FALRA szerelt, az origó a hátlap közepe, z = 0 a fal síkja. cracked: vékony, foltos, repedezett, téglás kopások, lepergett darabok · insulated: 0,12 vastag, sima, friss, lábazati sínnel. w, h méretez.',
      [fv('Repedezett', 'facadePatch', "{ state:'cracked' }"), fv('Szigetelt', 'facadePatch', "{ state:'insulated' }"), fv('Repedezett, széles', 'facadePatch', "{ state:'cracked', w:8, h:4 }"), fv('Szigetelt, széles', 'facadePatch', "{ state:'insulated', w:8, h:4 }")])
  );
})(typeof window !== 'undefined' ? window : globalThis);
