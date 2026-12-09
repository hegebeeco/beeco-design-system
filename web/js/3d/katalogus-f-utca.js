// ============================================================
//  3D MODELL-KATALÓGUS – F utca (Méz és olíva): a Fenntartható otthonom utcájának tárgyai
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS), a katalogus-f-epulet.js mintájára.
//  Builderek: 3d/f-utca.js (car, streetTree, streetLamp, powerPole, streetTones), 3d/f-utca2.js (picketFence, gatePier, kerbRun). Az opciók leírása a builder-fájlok fejléc-kommentjében.
//  (JAVASLAT – docs/jatek-iranyelvek.md 4–4a., 7.). Az út és a járda felülete a játékban lapos doboz marad: ahhoz F_MODELS.streetTones(F_STYLE.K) ad színt.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-utca.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F utca (Méz és olíva)';
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const it = (id, name, desc, variants) => ({ id:'f-' + id, group:GROUP, style:'F', name, desc, variants });

  C.GROUPS.push(GROUP);
  C.LIST.push(
    it('utca-auto', 'Autó (szedán / ferdehátú)', '3,4 × 2,6 × 8,2 (w × h × d, a haz.json autója). color: hex, a palettához tompítva; a tónus az úttesttől ≥ 15 L*-gal elválik (ha közel esne, krém / tinta felé tolódik). kind: sedan | hatch. Kerék + felni, sötét kerékív, ablaksáv, lámpák, rács, lökhárítók. Az eleje +Z.',
      [fv('Szedán, kék (#5d7a96)', 'car', "{ color:'#5d7a96' }"), fv('Ferdehátú, kék', 'car', "{ color:'#5d7a96', kind:'hatch' }"), fv('Szedán, világos szürke (#c9c4ba)', 'car', "{ color:'#c9c4ba' }"), fv('Ferdehátú, mélyvörös (#8c3b36)', 'car', "{ color:'#8c3b36', kind:'hatch' }"), fv('Szedán, zsálya', 'car', "{ color:'#7e9a72' }")]),
    it('utca-fa', 'Nagy utcai fa (évszakokkal)', 'h 18, crown 8 (a lomb átmérője, mint a haz.json). Fa-rács a talpán, kiszélesedő törzs, négy ág, kilenc lombtömb. season: tavasz (virágzás) | nyar | osz | tel (csupasz ágak). seed: a tömbök forgása.',
      [fv('Nyár (alap)', 'streetTree'), fv('Tavasz', 'streetTree', "{ season:'tavasz' }"), fv('Ősz', 'streetTree', "{ season:'osz' }"), fv('Tél', 'streetTree', "{ season:'tel' }"), fv('Kisebb (h 12, crown 6)', 'streetTree', '{ h:12, crown:6, seed:5 }')]),
    it('utca-lampa', 'Utcai lámpaoszlop (ki / be)', 'h 2,6 (a haz.json „lamppost”): lépcsős talapzat, kúpos szár, gallérok, hatszög-tetős lámpás. on: meleg krém búra (nem méz) + halvány fényfolt a talajon · ki: tompa búra.',
      [fv('Kikapcsolva', 'streetLamp'), fv('Bekapcsolva', 'streetLamp', '{ on:true }'), fv('Magasabb (4), be', 'streetLamp', '{ h:4, on:true }')]),
    it('utca-villanyoszlop', 'Villanyoszlop', 'h 3,6 (a haz.json „pole”): betonlábazat, kúpos acélszár, bilincsek, kapcsolódoboz, fa kereszttartó, két merevítő, szigetelők, sapka.',
      [fv('Alap (3,6)', 'powerPole'), fv('Magas (5)', 'powerPole', '{ h:5 }')]),
    it('utca-leckerites', 'Léckerítés-szakasz', 'X mentén fekszik. length, h (1,0), color: wood (alap, tompított palettafa) | cream | sage | hex, gap: rés a közepén (kapuoszlopokkal). Hegyes tetejű lécek, két heveder, oszlopok. ≤ 2000 háromszög kb. 20 m-ig – hosszabbat a hívó darabol.',
      [fv('4 m, fa', 'picketFence'), fv('20 m, fa (a keret határa)', 'picketFence', '{ length:20 }'), fv('20 m, 5,5 m kapurés', 'picketFence', '{ length:20, gap:5.5 }'), fv('6 m, zsálya, 1,4 magas', 'picketFence', "{ length:6, color:'sage', h:1.4 }"), fv('6 m, krém', 'picketFence', "{ length:6, color:'cream' }")]),
    it('utca-kapupillér', 'Kapupillér', 'h 2,2, w 0,4 (a haz.json gyalogkapu-oszlopa 0,36 × 2,2): lábazat, törzs két fugasávval, kiülő fedlap, kis gúla. Kő, tompa.',
      [fv('Alap (2,2)', 'gatePier'), fv('Alacsony (1,6)', 'gatePier', '{ h:1.6 }')]),
    it('utca-szegely', 'Járdaszegély-szakasz', 'X mentén. length, h (0,2), w (0,3). 1,5 m-es tagok 3 cm-es réssel, két közeli tónusban. Az út és járda lapját a játék rajzolja: színük F_MODELS.streetTones(F_STYLE.K) (út L* 38, járda 61, felfestés 94–96).',
      [fv('4 m', 'kerbRun'), fv('30 m', 'kerbRun', '{ length:30 }')])
  );
})(typeof window !== 'undefined' ? window : globalThis);
