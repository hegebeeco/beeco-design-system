// ============================================================
//  F KONYHA – a konyha nagygépei és berendezése az F stílusban (low poly, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom konyha-mintaszelete (docs/jatek-iranyelvek.md 4a. és 11a.). Első tárgy: a hűtő,
//  ez dönti el a nagy háztartási gépek formáját (Kristóf jóváhagyására vár).
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z.
//  Lépték: 1 egység ≈ 0,5 m (az „Otthon” léptéke) – a hűtő 3,4 magas, 1,2 széles.
//  A méz a kiemelésé (4a.): a hűtőn nincs méz. opts.color: a szekrény színe (szerep vagy szám), alapból tört fehér.
//  Állapot a tárgyon (7. pont): opts.open 0…1 (az ajtó nyitva), opts.on (belső fény), opts.note (cédula az ajtón), opts.hot (meleg lábas bent).
//  Mozgatáshoz: opts.parts → { body, door, pivots } – az ajtó a saját zsanérjához mérve épül; tedd a pivots.door helyre, és Y körül forgasd.
//  További gépek: mosogatógép, főzőlap, sütő (itt); lábas, vízforraló, bögre, páraelszívó, mikró, kávéfőző, mosogató-pult: 3d/f-konyha-gepek.js;
//  a szoba díszlete (pult, felsőszekrény, csempefal, asztal, szék, radiátor, redőny): 3d/f-konyha-butor.js. Méretek (egység, a játék szerint): mosogatógép 0,9 × 1,38 × 1,0,
//  sütő 1,2 × 1,4 × 1,0, főzőlap 1,2 × 0,06 × 0,95 (a pult tetejére: y = 1,5).
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-konyha.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, color, shift, up, block, rod } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const light = (c, k) => F().mix(c, F().CREAM, k == null ? 0.4 : k);
  const offWhite = P => F().mix(P.white, P.cream, 0.6);                                             // a tiszta fehér kiég a fényben (10. pont)

  // ================= HŰTŐ =================
  // hűtő-fagyasztó: letört élű szekrény, fönt a hűtőajtó, lent a fagyasztó fiókja, függőleges fogantyú, kis kijelző, cédula,
  // hátul a hűtőrács. Elemszám (3. pont, nyitható gép): kívül 24, belül 12 (meleg lábassal 15). Az Otthonban zöld (Kristóf, 2026-12-07), tompítva: { color:F_MODELS.FRIDGE_GREEN } (2026-12-08). opts.open 0…1: a hűtőajtó a bal zsanéron kinyílik, bent polcok, palack, doboz, tojástartó
  // (opts.hot: meleg lábas a polcon, fölötte gőz); opts.on: a belső fény világít (nyitott ajtónál magától is); opts.note:false = cédula nélkül.
  // opts.age:'old' = régi gép (sárgult krém, vaskos fogantyú, tekerőgomb kijelző helyett); opts.frost (csak régin): jégpáncél a fagyasztón, jégcsapok.
  // A játék három állapota: régi jeges { age:'old', frost:true } · régi beállítva { age:'old' } · új {}. Az Otthon zöldje tompított: FRIDGE_GREEN (Kristóf, 2026-12-08).
  function fridge(K, o){
    o = o || {}; const P = pal(K, o), old = o.age === 'old', m = K.model();
    const c = color(P, o.color, null) || (old ? F().mix(P.cream, P.wood, 0.3) : offWhite(P)), ice = F().mix(P.water, P.cream, 0.45);
    const W = 1.2, H = 3.4, D = 1.25, split = 1.18, gap = 0.035, fz = D / 2, t = 0.1;   // a fagyasztó 1,18 magas, az ajtó 0,1 vastag
    const open = Math.max(0, Math.min(1, o.open || 0)), lit = open > 0.05 || !!o.on, inside = light(P.water, 0.75);
    // szekrény: elöl nyitott doboz (hátfal, két oldal, tető, alj), hogy nyitott ajtónál belelássunk
    m.add(block(K, W, 0.14, D - t, 0.03), { color:c, t:[0, 0.04, -t / 2] });
    m.add(slab(K, 0.08, H - 0.1, D - t), { color:c, t:[-W / 2 + 0.04, 0.08, -t / 2] }); m.add(slab(K, 0.08, H - 0.1, D - t), { color:c, t:[W / 2 - 0.04, 0.08, -t / 2] });
    m.add(block(K, W, 0.1, D - t, 0.03), { color:c, t:[0, H - 0.1, -t / 2] }); m.add(slab(K, W - 0.16, H - 0.18, 0.06), { color:inside, t:[0, 0.12, -D / 2 + 0.03] });
    m.add(slab(K, W - 0.16, 0.06, D - t - 0.08), { color:lit ? P.cream : inside, t:[0, split + 0.02, -t / 2] });
    for(const y of [1.85, 2.45]) m.add(slab(K, W - 0.18, 0.035, D - t - 0.14), { color:inside, t:[0, y, -t / 2 - 0.04] });
    // bent: palack, tejesdoboz, tojástartó (vagy meleg lábas) – csak nyitott ajtónál számít, de mindig ott van
    m.add(up(K, 0.09, 0.09, 0.32, 6), { color:P.water, t:[-0.3, 1.25, -0.05] }); m.add(up(K, 0.035, 0.06, 0.1, 6), { color:P.water, t:[-0.3, 1.57, -0.05] });
    m.add(block(K, 0.2, 0.36, 0.2, 0.02), { color:P.cream, t:[0.05, 1.25, -0.15] }); m.add(slab(K, 0.2, 0.08, 0.205), { color:P.water, t:[0.05, 1.4, -0.15] });
    if(o.hot){ m.add(up(K, 0.22, 0.2, 0.2, 8), { color:P.red, t:[0.18, 1.89, -0.1] }); m.add(up(K, 0.23, 0.23, 0.03, 8), { color:P.graphite, t:[0.18, 2.09, -0.1] });
      for(const [x, y] of [[0.1, 2.2], [0.24, 2.3]]) m.add(FM.shape.up(K, 0.025, 0.045, 0.12, 6), { color:P.cream, t:[x, y, -0.1] }); }
    else m.add(block(K, 0.4, 0.12, 0.26, 0.02), { color:P.orange, t:[0.1, 1.89, -0.1] });
    m.add(slab(K, W - 0.06, 0.09, 0.03), { color:P.graphite, t:[0, split - gap - 0.02, fz - 0.05] });                                // árnyékvonal a fiók és az ajtó között
    m.add(slab(K, W - 0.1, 0.1, 0.02), { color:P.graphite, t:[0, 0.06, fz - t + 0.01] }); for(const y of [0.085, 0.125]) m.add(slab(K, W - 0.32, 0.014, 0.024), { color:c, t:[0, y, fz - t + 0.011] });   // lábazati szellőzőrács
    // fagyasztó fiókja elöl, fogantyúval; lábak
    m.add(block(K, W - 0.02, split - 0.2 - gap, t, 0.03), { color:c, t:[0, 0.18, fz - t / 2] });
    m.add(slab(K, W - 0.3, 0.06, 0.06), { color:P.graphite, t:[0, split - 0.2, fz + 0.02] });
    for(const x of [-W / 2 + 0.15, W / 2 - 0.15]) m.add(slab(K, 0.16, 0.06, 0.16), { color:P.graphite, t:[x, 0, fz - 0.18] });
    if(old && o.frost){                                                                                   // jégpáncél: kitüremkedő jég a fiók résén, két jégcsap, dér a fiókon
      m.add(block(K, W - 0.06, 0.15, 0.12, 0.03), { color:ice, t:[0, split - 0.17, fz + 0.04] });
      for(const x of [-0.28, 0.12]) m.add(up(K, 0.01, 0.08, 0.28, 6), { color:ice, t:[x, split - 0.45, fz + 0.07] });
      m.add(slab(K, 0.8, 0.42, 0.02), { color:ice, t:[-0.08, 0.3, fz + 0.008] }); }
    // hátul a hűtőrács: hat vízszintes cső két függőleges tartón
    const zb = -D / 2 - 0.07;
    for(let i = 0; i < 6; i++){ const y = 0.6 + i * 0.44; rod(m, K, [-0.42, y, zb], [0.42, y, zb], 0.03, 5, P.graphite); }
    for(const x of [-0.25, 0.25]) m.add(slab(K, 0.05, 2.45, 0.03), { color:P.graphite, t:[x, 0.5, zb + 0.035] });

    // hűtőajtó a saját zsanérjához mérve: a zsanér a bal első él, az ajtó +X felé nyúlik
    const door = K.model(), dw = W - 0.02, dh = H - split - gap - 0.02;
    door.add(block(K, dw, dh, t, 0.03), { color:c, t:[dw / 2, 0, -t / 2] });
    door.add(slab(K, dw - 0.24, dh - 0.4, 0.04), { color:inside, t:[dw / 2, 0.2, -t - 0.02] });                 // belső ajtólap
    for(const y of [0.35, 0.95]) door.add(slab(K, dw - 0.3, 0.12, 0.14), { color:inside, t:[dw / 2, y, -t - 0.08] });   // ajtópolcok
    if(old){ door.add(block(K, 0.12, 0.5, 0.12, 0.03), { color:P.graphite, t:[dw - 0.14, 0.75, 0.06] });   // régi: rövid, vaskos fogantyú
      door.add(up(K, 0.08, 0.08, 0.05, 8), { color:P.graphite, r:[90, 0, 0], t:[0.32, dh - 0.32, 0.03] }); }         // tekerőgomb kijelző helyett
    else { door.add(block(K, 0.08, 1.0, 0.09, 0.02), { color:P.graphite, t:[dw - 0.12, 0.45, 0.045] });           // fogantyú
      door.add(slab(K, 0.3, 0.14, 0.02), { color:P.graphite, t:[0.32, dh - 0.4, 0.005] });                       // kijelző
      door.add(slab(K, 0.06, 0.05, 0.02), { color:lit ? P.leafLight : P.graphite, t:[0.4, dh - 0.355, 0.012] }); }
    if(o.note !== false){ door.add(slab(K, 0.34, 0.42, 0.015), { color:P.cream, t:[0.42, 0.7, 0.005] });          // bevásárlólista a mágnessel
      for(const y of [0.96, 0.85]) door.add(slab(K, 0.22, 0.02, 0.01), { color:P.graphite, t:[0.42, y, 0.014] });
      door.add(up(K, 0.05, 0.05, 0.03, 6), { color:P.red, r:[90, 0, 0], t:[0.42, 1.06, 0.03] }); }
    const pivots = { door:[-W / 2 + 0.01, split + gap, fz] };
    if(o.parts) return { body:m, door, pivots };
    return m.merge(door, { r:[0, -105 * open, 0], t:pivots.door });
  }

  FM.FRIDGE_GREEN = F().mix(F().mix(F().BASE.leafLight, F().BASE.leaf, 0.45), F().BASE.cream, 0.2);     // az Otthon hűtőjének tompított zöldje
  const cl = v => Math.max(0, Math.min(1, +v || 0));
  const steel = (P, k) => F().mix(offWhite(P), P.graphite, k == null ? 0.25 : k);                   // rozsdamentes szürke: soha nem tiszta fehér

  // ================= MOSOGATÓGÉP =================
  // beépíthető mosogatógép (0,9 × 1,38 × 1,0): elöl az ajtó kezelősávval, két nyomógombbal, lámpával és fogantyúval; alul a lábazat. opts.open 0…1: az ajtó alul zsanérozva
  // előre lehajlik, bent két kosár látszik; opts.full 0…1 (alapból 0,6): hány tányér van a kosarakban; opts.on: a lámpa világít. opts.parts → { body, door, pivots } (a pivots.door körül X-en forgasd, +90° = nyitva).
  // Elemszám: kívül 11 (lábazat, 2 oldal, tető, ajtó, sáv, fogantyú, 2 gomb, lámpa, belső ajtólap), belül 5 (hátfal, padló, 2 kosár, szórókar) + tányérok (legfeljebb 10) = 15.
  function dishwasher(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || offWhite(P), m = K.model(), g = steel(P);
    const W = 0.9, H = 1.38, D = 1.0, t = 0.08, pl = 0.14, fz = D / 2, open = cl(o.open), full = cl(o.full == null ? 0.6 : o.full), dh = H - pl - 0.07;
    m.add(slab(K, W - 0.06, pl, D - 0.2), { color:P.graphite, t:[0, 0, -0.04] });                                      // lábazat
    for(const x of [-1, 1]) m.add(slab(K, 0.05, H - pl, D - t), { color:c, t:[x * (W / 2 - 0.025), pl, -t / 2] });     // oldalak
    m.add(block(K, W, 0.07, D - t, 0.02), { color:c, t:[0, H - 0.07, -t / 2] });                                        // tető
    m.add(slab(K, W - 0.1, H - pl - 0.07, 0.05), { color:g, t:[0, pl, -D / 2 + 0.025] }); m.add(slab(K, W - 0.1, 0.05, D - t - 0.05), { color:g, t:[0, pl, -t / 2 - 0.02] });   // hátfal, padló
    for(const y of [0.22, 0.72]) m.add(slab(K, W - 0.16, 0.03, D - 0.3), { color:P.graphite, t:[0, pl + y, -0.12] });   // alsó és felső kosár
    m.add(slab(K, 0.5, 0.025, 0.07), { color:P.graphite, t:[0, pl + 0.06, -0.12] });                                    // alsó szórókar
    const nL = Math.round(full * 6), nU = Math.round(full * 4);
    for(let i = 0; i < nL; i++) m.add(up(K, 0.17, 0.17, 0.03, 8), { color:i % 3 === 2 ? F().mix(P.water, P.cream, 0.3) : P.cream, r:[90, 0, 0], t:[-0.1, pl + 0.42, -0.37 + i * 0.13] });
    for(let i = 0; i < nU; i++) m.add(up(K, 0.12, 0.12, 0.03, 8), { color:i % 2 ? F().mix(P.water, P.cream, 0.3) : P.cream, r:[90, 0, 0], t:[0.12, pl + 0.86, -0.33 + i * 0.16] });
    const door = K.model();                                                                                             // az ajtó a saját alsó zsanérjához mérve, +Y fölfelé
    door.add(block(K, W - 0.02, dh, t, 0.03), { color:c, t:[0, 0, -t / 2] }); door.add(slab(K, W - 0.2, dh - 0.3, 0.03), { color:g, t:[0, 0.12, -t - 0.012] });
    door.add(slab(K, W - 0.2, 0.15, 0.02), { color:P.graphite, t:[0, dh - 0.25, 0.005] }); door.add(slab(K, W - 0.34, 0.05, 0.07), { color:g, t:[0, dh - 0.5, 0.04] });
    for(const x of [-0.12, 0.02]) door.add(slab(K, 0.06, 0.04, 0.02), { color:P.cream, t:[x, dh - 0.215, 0.015] });
    door.add(slab(K, 0.06, 0.04, 0.02), { color:o.on ? P.leafLight : P.graphite, t:[0.3, dh - 0.215, 0.015] });
    const pivots = { door:[0, pl, fz] };
    if(o.parts) return { body:m, door, pivots };
    return m.merge(door, { r:[90 * open, 0, 0], t:pivots.door });
  }

  // ================= FŐZŐLAP =================
  // beépíthető főzőlap (1,2 × 0,06 × 0,95): grafit üveglap, négy főzőzóna, elöl négy gomb. opts.on: true = egy zóna izzik, 1…4 = ennyi (elöl-balról, elöl-jobbról, hátul-balról, hátul-jobbról); az izzó zóna narancs, a gombja is.
  // Elemszám: 9 (lap, 4 zóna, 4 gomb). A pult tetejére kerül (y = 1,5).
  function cooktop(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), n = o.on === true ? 1 : Math.max(0, Math.min(4, Math.round(+o.on || 0)));
    m.add(block(K, 1.2, 0.06, 0.95, 0.015), { color:color(P, o.color, 'graphite'), t:[0, 0, 0] });
    [[-0.3, 0.12, 0.2, -0.45], [0.3, 0.12, 0.15, 0.45], [-0.3, -0.22, 0.17, -0.15], [0.3, -0.22, 0.17, 0.15]].forEach(([x, z, r, kx], i) => {
      const lit = i < n; m.add(up(K, r, r, 0.02, 8), { color:lit ? P.orange : steel(P, 0.55), t:[x, 0.06, z] });
      m.add(up(K, 0.045, 0.05, 0.035, 8), { color:lit ? P.orange : P.cream, t:[kx, 0.06, 0.34] }); });
    return m;
  }

  // ================= SÜTŐ =================
  // beépíthető sütő (1,2 × 1,4 × 1,0): lábazat, ajtó üvegablakkal és fogantyúval, fönt kezelősáv három gombbal és kijelzővel. opts.open 0…1: az ajtó alul zsanérozva előre lehajlik, bent rács és tepsi;
  // opts.on: a belső tér és az ablak meleg fényű, a kijelző és az első gomb narancs. opts.parts → { body, door, pivots } (pivots.door körül X-en, +90° = nyitva).
  // Elemszám: kívül 13 (lábazat, 2 oldal, tető, sáv, 3 gomb, kijelző, ajtólap, ablak, fogantyú, belső ajtólap), belül 4 (hátfal, padló, rács, tepsi).
  function oven(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || offWhite(P), m = K.model(), g = steel(P), on = !!o.on, open = cl(o.open);
    const W = 1.2, H = 1.4, D = 1.0, t = 0.1, pl = 0.14, fz = D / 2, dh = 0.9, warm = F().mix(P.orange, P.cream, 0.45);
    m.add(slab(K, W - 0.06, pl, D - 0.2), { color:P.graphite, t:[0, 0, -0.04] });
    for(const x of [-1, 1]) m.add(slab(K, 0.06, H - pl, D - t), { color:c, t:[x * (W / 2 - 0.03), pl, -t / 2] });
    m.add(block(K, W, 0.07, D - t, 0.02), { color:c, t:[0, H - 0.07, -t / 2] });
    m.add(slab(K, W - 0.12, 0.05, D - t - 0.05), { color:g, t:[0, pl, -t / 2 - 0.02] }); m.add(slab(K, W - 0.12, 0.92, 0.04), { color:on ? warm : P.graphite, t:[0, pl, -D / 2 + 0.02] });
    m.add(slab(K, W - 0.2, 0.025, D - 0.3), { color:g, t:[0, pl + 0.5, -0.12] }); m.add(slab(K, W - 0.3, 0.035, D - 0.4), { color:P.graphite, t:[0, pl + 0.18, -0.12] });
    m.add(block(K, W - 0.12, 0.3, t, 0.03), { color:c, t:[0, 1.03, fz - t / 2] });                                      // kezelősáv
    [-0.45, -0.27, 0.45].forEach((x, i) => m.add(up(K, 0.05, 0.055, 0.05, 8), { color:i === 0 && on ? P.orange : P.graphite, r:[90, 0, 0], t:[x, 1.18, fz + 0.025] }));
    m.add(slab(K, 0.3, 0.1, 0.02), { color:on ? P.orange : P.graphite, t:[0.1, 1.13, fz + 0.005] });
    const door = K.model();                                                                                             // az ajtó a saját alsó zsanérjához mérve
    door.add(block(K, W - 0.12, dh, t, 0.03), { color:c, t:[0, 0, -t / 2] }); door.add(slab(K, W - 0.36, dh - 0.3, 0.03), { color:on ? warm : F().mix(P.graphite, P.water, 0.15), t:[0, 0.12, 0.005] });
    door.add(block(K, W - 0.4, 0.07, 0.1, 0.02), { color:g, t:[0, dh - 0.1, 0.07] }); door.add(slab(K, W - 0.3, dh - 0.2, 0.03), { color:g, t:[0, 0.1, -t - 0.012] });
    const pivots = { door:[0, pl + 0.02, fz] };
    if(o.parts) return { body:m, door, pivots };
    return m.merge(door, { r:[90 * open, 0, 0], t:pivots.door });
  }

  Object.assign(FM, { fridge, dishwasher, cooktop, oven });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
