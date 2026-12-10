// ============================================================
//  F MADÁR II. – ETETŐK ÉS ITATÓ – dúcetető, önetető (siló), cinkegolyó-tartó, ablaketető, madáritató (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT. AZ ETETŐK ARÁNYAI A BEECO JAVASLATAI – az MME nem ad méretet az etetőkre (csak a típusokat nevezi meg: dúcetető, függő etető, cinkegolyó, ablaketető; tény-lap: „HIÁNYZIK”).
//  Az itató mérete MME-adat: ø 40–50 cm, 5–10 cm mély alátét (mme.hu/az_eteto_fontos_kiegeszitoje_az_itato) – itt ø 45 × 7 cm.
//  LÉPTÉK: 1 egység = 0,5 m → 1 cm = 0,02 egység. A méretek a kódban cm-ben vannak, a modell egységben (×0,02). Az MME-elvek: a nagyobb befogadóképesség jobb; a zsiradék „lehetőleg nem hálós”; fekete napraforgó.
//  Új builderek; a régi birdFeeder / hangingFeeder / birdBath (f-kert-elohely.js) VÁLTOZATLANOK. Helyi tengelyek: Y fel, az eleje +Z. Közös opció: finish 'pine' (alap) | 'oiled'.
//  seedFeeder (dúcetető / asztalos-házikó, JAVASLAT): tálca 30 × 30 cm, 2,5 cm-es peremmel, négy 2 × 2 cm-es tartóléc (20 cm), nyeregtető (38 × 36, taréj +11 cm), a tálcán fekete napraforgó-halmok.
//   opts.post (alap true): 7 × 7 cm-es karó, a tálca a talajtól 150 cm-en; talp y = 0. post:false → felfüggeszthető: két zsinór a taréj végeitől a karikáig; y = 0 a tálca alja.
//  siloFeeder (önetető, JAVASLAT): ø 11 cm-es magtartó 26 cm magas, alatta 1,7 cm-es kiadó-rés a ø 22 cm-es tálca fölött, kúp-tető, három zsinór a karikáig; y = 0 a tálca alja.
//   opts.fill 0…1 (alap 0,7): a magszint a hengeren látszik (a mag vastagabb sáv, fölötte üres, világos üveg-hatású rész). A mag szintjét NEM textúra, hanem a sáv magassága adja.
//  suetHolder (cinkegolyó-tartó, JAVASLAT): rácsos huzalkosár (6 függőleges huzal, vízszintes gyűrűk) ø 10,4 cm, golyónként 8,6 cm; a golyó ø 8,4 cm; fölül akasztó. NEM hálós (MME). opts.balls 1…3 (alap 2); y = 0 a kosár alja.
//  windowFeeder (ablaketető, JAVASLAT): tálca 32 × 20 cm, 2,5 cm-es perem elöl-oldalt, 14 cm-es hátfal (az ablak felé, −Z), kis ferde tető elöl két 2 × 2 cm-es lábbal; y = 0 a tálca alja.
//  birdDrinker (itató, MME-adat): ø 45 × 7 cm-es alátét (1 cm falvastag), a víz 5 cm-ig (kb. 4 cm mély). opts.ice: téli jégréteg a víz tetején, két repedéssel · opts.stand: két sor tégla (2 × 2, 13 cm) alatta · opts.water false = üres.
//  feederHook (pásztorbot, JAVASLAT): 2,05 m-es bot két karral; az egyik karon siloFeeder (opts.fill), a másikon suetHolder (opts.balls) – a „függő etető” kerti helye. Talp y = 0.
//  Korlát: ≤ 2000 háromszög, ≤ 8 szín; nincs textúra, kontúr, méz.   Betöltési sorrend: 3d/f-modellek.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-madar2.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, bake, ico, rod } = FM.shape, mix = (a, b, k) => F().mix(a, b, k), cm = v => v * 0.02;
  const kit = (K, oy) => ({ oy,
    cube: (x0, x1, y0, y1, z0, z1) => shift(K.box(cm(x1 - x0), cm(y1 - y0), cm(z1 - z0)), cm((x0 + x1) / 2), cm((y0 + y1) / 2 - oy), cm((z0 + z1) / 2)),
    prism: (x0, x1, prof) => K.hull([x0, x1].flatMap(x => prof.map(([z, y]) => [cm(x), cm(y - oy), cm(z)]))),
    cyl: (rt, rb, h, seg, x, y, z) => bake(K, K.cylinder(cm(rt), cm(rb), cm(h), seg), { t:[cm(x), cm(y + h / 2 - oy), cm(z)] }),   // álló henger, alja y-on
    rod: (m, a, b, r, seg, c) => rod(m, K, a.map(cm), b.map(cm), cm(r), seg, c),
  });
  const cols = (K, o) => { const P = pal(K, o || {}), wood = o && o.finish === 'oiled' ? mix(P.wood, P.soil, 0.5) : mix(P.wood, P.cream, 0.32);
    return { P, wood, dark:mix(wood, P.soil, 0.32), roof:mix(P.red, P.soil, 0.5), seed:mix(P.trunk, F().INK, 0.55), seed2:mix(P.graphite, P.cream, 0.12), steel:mix(P.graphite, P.cream, 0.18), glass:mix(P.water, P.white, 0.72), bark:mix(P.wood, P.trunk, 0.6) }; };
  const seedMound = (K, k, c, m, x, y, z, s) => m.add([[0, 0, 0, 1], [-s * 0.45, s * 0.1, s * 0.3, 0.7], [s * 0.4, s * 0.06, -s * 0.25, 0.65]].map(([dx, dy, dz, q]) => bake(K, ico(K, cm(s * q), 0), { s:[1.2, 0.45, 1.2], t:[cm(x + dx), cm(y + dy - k.oy), cm(z + dz)] })).flat(), { color:c });

  // ================= DÚCETETŐ =================
  function seedFeeder(K, o){
    o = o || {}; const C = cols(K, o), post = o.post !== false, hb = post ? 150 : 0, k = kit(K, 0), m = K.model();
    if(post) m.add(kit(K, 0).cube(-3.5, 3.5, 0, hb, -3.5, 3.5), { color:C.bark });
    m.add(k.cube(-15, 15, hb, hb + 2, -15, 15), { color:C.dark });
    m.add([k.cube(-15, 15, hb + 2, hb + 4.5, 12.8, 15), k.cube(-15, 15, hb + 2, hb + 4.5, -15, -12.8), k.cube(-15, -12.8, hb + 2, hb + 4.5, -12.8, 12.8), k.cube(12.8, 15, hb + 2, hb + 4.5, -12.8, 12.8)].flat(), { color:C.wood });
    m.add([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => k.cube(a * 12.5 - 1, a * 12.5 + 1, hb + 2, hb + 22, b * 12.5 - 1, b * 12.5 + 1)).flat(), { color:C.wood });
    m.add(k.prism(-19, 19, [[-18, hb + 22], [18, hb + 22], [0, hb + 33]]), { color:C.roof });
    seedMound(K, k, C.seed, m, 0, hb + 2.5, 0, 6.5); seedMound(K, k, C.seed2, m, 5, hb + 2.5, 6, 3.2);
    if(!post){ const top = hb + 62; k.rod(m, [-17, hb + 33, 0], [0, top, 0], 0.3, 4, C.steel); k.rod(m, [17, hb + 33, 0], [0, top, 0], 0.3, 4, C.steel); m.add(bake(K, K.torus(cm(2.4), cm(0.6), 8, 4), { r:[90, 0, 0], t:[0, cm(top + 2.2), 0] }), { color:C.steel }); }
    return m;
  }

  // ================= ÖNETETŐ (SILÓ) =================
  function siloFeeder(K, o){
    o = o || {}; const C = cols(K, o), k = kit(K, 0), m = K.model(), fill = o.fill == null ? 0.7 : Math.max(0, Math.min(1, o.fill)), gy = 3.0, hs = 26;
    m.add(K.lathe([[0, 0], [cm(11), 0], [cm(11), cm(2.8)], [cm(10), cm(2.8)], [cm(10), cm(1.3)], [0, cm(1.3)]], 12), { color:C.dark });
    m.add([0, 1, 2, 3].map(i => k.cyl(0.9, 0.9, 1.7, 5, Math.cos(i * Math.PI / 2) * 5.2, 1.3, Math.sin(i * Math.PI / 2) * 5.2)).flat(), { color:C.wood });   // a magtartó négy lába: a rés a kiadónyílás
    m.add(k.cyl(5.5, 5.5, hs, 12, 0, gy, 0), { color:C.glass });
    if(fill > 0.02) m.add(k.cyl(5.8, 5.8, fill * hs, 12, 0, gy, 0), { color:C.seed });
    m.add(k.cyl(5.9, 5.9, 1.6, 12, 0, gy + hs - 1.6, 0), { color:C.steel });
    m.add(k.cyl(1.5, 9.5, 6, 12, 0, gy + hs, 0), { color:C.roof });
    seedMound(K, k, C.seed, m, 0, 2.8, 0, 5.2);
    const top = gy + hs + 34; for(const a of [0, 120, 240]) k.rod(m, [Math.sin(a * Math.PI / 180) * 6.5, gy + hs + 3.2, Math.cos(a * Math.PI / 180) * 6.5], [0, top, 0], 0.3, 4, C.steel);
    m.add(bake(K, K.torus(cm(2.4), cm(0.6), 8, 4), { r:[90, 0, 0], t:[0, cm(top + 2.2), 0] }), { color:C.steel });
    return m;
  }

  // ================= CINKEGOLYÓ-TARTÓ (NEM HÁLÓS) =================
  function suetHolder(K, o){
    o = o || {}; const C = cols(K, o), k = kit(K, 0), m = K.model(), n = Math.max(1, Math.min(3, o.balls || 2)), R = 5.2, hh = n * 8.6 + 1.0, ball = mix(C.P.cream, C.P.wood, 0.3);
    m.add([0, 1, 2, 3, 4, 5].map(i => k.cyl(0.25, 0.25, hh, 4, Math.sin(i * Math.PI / 3) * R, 0, Math.cos(i * Math.PI / 3) * R)).flat(), { color:C.steel });
    m.add([0, ...Array.from({ length:n }, (_, i) => (i + 1) * 8.6 + 0.5)].map(y => bake(K, K.torus(cm(R), cm(0.32), 10, 3), { t:[0, cm(y), 0] })).flat(), { color:C.steel });
    for(let i = 0; i < n; i++){ const y = 0.5 + 4.3 + i * 8.6; m.add(bake(K, ico(K, cm(4.2), 1), { t:[0, cm(y), 0] }), { color:ball });
      m.add([[0.8, 0.5], [-0.9, 0.6], [0.3, -0.9], [-0.5, -0.6]].map(([a, b], j) => bake(K, ico(K, cm(0.7), 0), { t:[cm(Math.sin(j * 1.7) * 3.6), cm(y + (j % 2 ? 1.5 : -1.2)), cm(Math.cos(j * 1.7) * 3.6)] })).flat(), { color:C.seed }); }
    const top = hh + 8; for(const a of [0, 120, 240]) k.rod(m, [Math.sin(a * Math.PI / 180) * R, hh, Math.cos(a * Math.PI / 180) * R], [0, top, 0], 0.25, 4, C.steel);
    m.add(bake(K, K.torus(cm(1.6), cm(0.3), 8, 3), { r:[90, 0, 0], t:[0, cm(top + 1.3), 0] }), { color:C.steel });
    return m;
  }

  // ================= ABLAKETETŐ =================
  function windowFeeder(K, o){
    o = o || {}; const C = cols(K, o), k = kit(K, 0), m = K.model();
    m.add(k.cube(-16, 16, 0, 2, -10, 10), { color:C.dark });
    m.add([k.cube(-16, 16, 2, 4.5, 8, 10), k.cube(-16, -14, 2, 4.5, -8, 8), k.cube(14, 16, 2, 4.5, -8, 8)].flat(), { color:C.wood });
    m.add(k.cube(-16, 16, 2, 14, -10, -8), { color:C.wood });
    m.add([-1, 1].map(s => k.cube(s * 14.5 - 1, s * 14.5 + 1, 2, 12, 6, 8)).flat(), { color:C.wood });
    m.add(k.prism(-18, 18, [[-11, 16], [12, 12.2], [12, 14.2], [-11, 18]]), { color:C.roof });
    seedMound(K, k, C.seed, m, 0, 2, 1, 5.5); seedMound(K, k, C.seed2, m, -7, 2, 3, 3);
    return m;
  }

  // ================= ITATÓ =================
  function birdDrinker(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), stand = !!o.stand, oy = stand ? 13 : 0;
    const dish = mix(P.graphite, P.water, 0.3), water = mix(P.water, F().INK, 0.3), ice = mix(P.water, P.white, 0.78), crack = mix(P.water, P.white, 0.42), brick = mix(P.red, P.soil, 0.3);
    if(stand) for(const [dx, dz, lay] of [[-1, 0, 0], [1, 0, 0], [0, -1, 1], [0, 1, 1]]){ const y0 = lay * 6.5, x = lay ? dx * 0 : dx * 6.5, z = lay ? dz * 6.5 : 0;
      m.add(lay ? kit(K, 0).cube(x - 5, x + 5, y0, y0 + 6.5, z - 10, z + 10) : kit(K, 0).cube(x - 10, x + 10, y0, y0 + 6.5, z - 5, z + 5), { color:brick }); }
    m.add(K.lathe([[0, 0], [cm(17), 0], [cm(22.5), cm(7)], [cm(21.5), cm(7)], [cm(16.5), cm(1.2)], [0, cm(1.2)]], 14), { color:dish, t:[0, cm(oy), 0] });
    if(o.water !== false) m.add(K.cylinder(cm(19.5), cm(16.3), cm(3.8), 14), { color:water, t:[0, cm(oy + 1.2 + 1.9), 0] });
    if(o.ice){ m.add(K.cylinder(cm(19.7), cm(19.7), cm(0.7), 14), { color:ice, t:[0, cm(oy + 5.0 + 0.35), 0] });
      for(const [x0, z0, x1, z1] of [[-12, -4, 9, 6], [-3, -14, 4, 12]]) rod(m, K, [cm(x0), cm(oy + 5.8), cm(z0)], [cm(x1), cm(oy + 5.8), cm(z1)], 0.006, 4, crack); }
    return m;
  }
  // ================= PÁSZTORBOT-TARTÓ (önetető + cinkegolyó) =================
  // feederHook (JAVASLAT): 2,05 m-es pásztorbot, két kar; jobbra a siloFeeder (opts.fill), balra a suetHolder (opts.balls). Talp y = 0.
  function feederHook(K, o){
    o = o || {}; const C = cols(K, o), k = kit(K, 0), m = K.model(), top = 205;
    k.rod(m, [0, 0, 0], [0, top, 0], 1.4, 5, C.steel); k.rod(m, [-30, top, 0], [34, top, 0], 1.0, 4, C.steel);
    m.merge(siloFeeder(K, { fill:o.fill }), { t:[cm(34), cm(top - 1 - 65.2), 0] });
    m.merge(suetHolder(K, { balls:o.balls || 2 }), { t:[cm(-30), cm(top - 1 - 27.5), 0] });
    return m;
  }
  Object.assign(FM, { seedFeeder, siloFeeder, suetHolder, windowFeeder, birdDrinker, feederHook });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
