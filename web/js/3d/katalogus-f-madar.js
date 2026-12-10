// ============================================================
//  3D MODELL-KATALÓGUS – F madár (Méz és olíva): MME-odúk, etetők, itató
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS). Builderek: 3d/f-madar.js (odúk – MME-adat), 3d/f-madar2.js (etetők – JAVASLAT-arányok, itató – MME-adat).
//  Lépték: 1 egység = 0,5 m (1 cm = 0,02 egység). Az opciók leírása a builder-fájlok fejléc-kommentjében.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-madar.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F madár (MME)';
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const it = (id, name, desc, variants) => ({ id:'f-' + id, group:GROUP, style:'F', name, desc, variants });
  C.GROUPS.push(GROUP);
  C.LIST.push(
    it('madar-mme-odu', 'MME madárodú (A / B / C / D típus)', 'MME-adat (odútípus-táblázat, „Bújj be!” füzet): belső alap · mélység · röpnyílás – A 10×10 · 21 · ø 2,8 cm; B 12,5×12,5 · 22 · ø 3,4; C félodú 12,5×12,5 · 18 · nyílás 6–11 cm magas; D 15×15 · 32 · ø 6. 2,2 cm-es deszka, 20°-os egyszeres tető, a hátlap felül-alul túlnyúlik, alaplap lyukakkal, hátul zsanér; ülőrúd nincs. Origó: a hátlap hátsó síkjának közepe. opts: type, species, finish (pine | oiled), felt, post (D), guard (D: fém szoknya), open (a tető felnyitva).',
      [fv('A – cinege (ø 2,8)', 'mmeNestBox', "{ type:'A' }"), fv('B – széncinege, veréb (ø 3,4)', 'mmeNestBox', "{ type:'B' }"), fv('C – félodú, rozsdafarkú', 'mmeNestBox', "{ type:'C' }"), fv('C – félodú, ökörszem (11 cm)', 'mmeNestBox', "{ type:'C', species:'wren' }"),
        fv('D – seregély, fém szoknyával', 'mmeNestBox', "{ type:'D' }"), fv('D – karón', 'mmeNestBox', "{ type:'D', post:true, mount:150 }"), fv('D – búbosbanka (20×20×41)', 'mmeNestBox', "{ type:'D', species:'hoopoe' }"),
        fv('B – lenolajos, kátránypapír tető', 'mmeNestBox', "{ type:'B', finish:'oiled', felt:true }"), fv('B – nyitott tető (tisztítás)', 'mmeNestBox', "{ type:'B', open:true }")]),
    it('madar-duce', 'Dúcetető (asztalos-házikós etető) – JAVASLAT-arány', 'Az MME nem ad méretet: a beeco javaslata. Tálca 30×30 cm peremmel, négy tartóléc, nyeregtető, fekete napraforgó-halmok; post:true: 150 cm-es karón (talp y = 0), post:false: felfüggeszthető (y = 0 a tálca alja).', [fv('Karón', 'seedFeeder'), fv('Felfüggesztve', 'seedFeeder', '{ post:false }'), fv('Lenolajos', 'seedFeeder', "{ finish:'oiled' }")]),
    it('madar-silo', 'Önetető (silós) – JAVASLAT-arány', 'ø 11 × 26 cm-es magtartó, alatta kiadó-rés és ø 22 cm-es tálca, kúp-tető, zsinórok. fill 0…1: a magszint a hengeren (alap 0,7). Felakasztható; y = 0 a tálca alja.', [fv('Alap (0,7)', 'siloFeeder'), fv('Tele', 'siloFeeder', '{ fill:1 }'), fv('Majdnem üres', 'siloFeeder', '{ fill:0.15 }')]),
    it('madar-cinkegolyo', 'Cinkegolyó-tartó (nem hálós) – JAVASLAT-arány', 'Rácsos huzalkosár hálós zacskó helyett (MME: „lehetőleg nem hálós”), golyónként 8,6 cm; fölül akasztó. balls 1…3 (alap 2); y = 0 a kosár alja.', [fv('Két golyó', 'suetHolder'), fv('Egy golyó', 'suetHolder', '{ balls:1 }'), fv('Három golyó', 'suetHolder', '{ balls:3 }')]),
    it('madar-botetetok', 'Pásztorbot önetetővel és cinkegolyó-tartóval – JAVASLAT-arány', '2,05 m-es bot, két kar: az egyiken a silós önetető, a másikon a (nem hálós) cinkegolyó-tartó. fill, balls.', [fv('Alap', 'feederHook'), fv('Teli, három golyó', 'feederHook', '{ fill:1, balls:3 }')]),
    it('madar-ablaketeto', 'Ablaketető – JAVASLAT-arány', '32 × 20 cm-es tálca, hátfal az ablak felé (−Z), kis ferde tető elöl két lábbal; y = 0 a tálca alja.', [fv('Alap', 'windowFeeder')]),
    it('madar-itato', 'Madáritató (MME: ø 40–50, 5–10 cm mély)', 'ø 45 × 7 cm-es alátét, a víz kb. 4 cm mély. ice: téli jég két repedéssel; stand: két sor téglára emelve (13 cm); water:false = üres.', [fv('Víz', 'birdDrinker'), fv('Téli jég', 'birdDrinker', '{ ice:true }'), fv('Téglára emelve', 'birdDrinker', '{ stand:true }'), fv('Üres', 'birdDrinker', '{ water:false }')]),
  );
})(typeof window !== 'undefined' ? window : globalThis);
