// ============================================================
//  F HÁZTARTÁS – 15 háztartási gép az F stílusban (low poly, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT (docs/javaslatok/44-f-stilus-3d.md). Szabályok: docs/3d-vilag.md 9. pont; a számok: F_STYLE.RULES.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z.
//  Lépték: 1 egység ≈ 0,5 m (az „Otthon” játék léptéke: a hűtő 3,4 magas) – a kenyérpirító 0,56, az okoskonnektor 0,13 széles.
//  Állapot a tárgyon: opts.on = true → világít, ami bekapcsolva látszik (izzó fűtőszál, képernyő, jelzőfény, billenőkapcsoló); alapból ki van kapcsolva.
//  opts.color = a ház színe, ahol van értelme (színszerep: 'honey', 'red', 'orange', 'binBlue', 'white'… vagy szám).
//  Az origó a fő test talpának közepe: a porszívó csöve +Z felé, az asztali gép gépháza +X felé, az elosztó kábele oldalra túlnyúlik rajta. A hajszárító fekszik, a fúvókája +X felé néz.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-haztartas.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, color, shift, up, block, rod } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const grey = (P, k) => F().mix(P.white, P.graphite, k), dark = (c, k) => F().mix(c, F().INK, k == null ? 0.2 : k);
  const lamp = (P, o, c) => o && o.on ? F().BASE[c] : grey(P, 0.55);                                // jelzőfény: bekapcsolva színes (évszaktól független), kikapcsolva szürke
  const chain = (m, K, pts, r, c) => { for(let i = 0; i < pts.length - 1; i++) rod(m, K, pts[i], pts[i + 1], r, 6, c); };   // tört vonalú cső / kábel / fogantyú

  // ================= TAKARÍTÁS, VASALÁS, HAJ =================
  // szánkós porszívó: test két nagy kerékkel, gégecső, szívócső, szívófej
  function vacuum(K, o){
    const P = pal(K, o), c = color(P, o && o.color, 'honey'), m = K.model(), g = P.graphite, tube = grey(P, 0.3);
    m.add(block(K, 0.6, 0.44, 0.9, 0.12), { color:c, t:[0, 0.06, 0] }); m.add(block(K, 0.4, 0.1, 0.46, 0.04), { color:dark(c), t:[0, 0.47, -0.12] });   // test + fedél
    m.add(block(K, 0.62, 0.1, 0.3, 0.03), { color:g, t:[0, 0.12, 0.31] });                                                                             // ütközősáv elöl
    chain(m, K, [[0, 0.55, -0.32], [0, 0.67, -0.22], [0, 0.67, 0.0], [0, 0.55, 0.08]], 0.028, g);                                                      // hordfül
    for(let i = 0; i < 3; i++) m.add(K.box(0.2, 0.012, 0.028), { color:g, t:[-0.07, 0.574, -0.31 + i * 0.06] });                                       // kifúvórács
    m.add(up(K, 0.045, 0.045, 0.025, 6), { color:P.red, t:[0.12, 0.57, 0.02] });                                                                       // bekapcsológomb
    for(const x of [-0.32, 0.32]){ m.add(K.cylinder(0.2, 0.2, 0.08, 8), { color:g, r:[0, 0, 90], t:[x, 0.2, -0.2] }); m.add(K.cylinder(0.09, 0.09, 0.084, 6), { color:tube, r:[0, 0, 90], t:[x, 0.2, -0.2] }); }   // kerék + dísztárcsa
    m.add(K.cylinder(0.06, 0.06, 0.08, 6), { color:g, r:[0, 0, 90], t:[0, 0.06, 0.3] });
    rod(m, K, [0, 0.3, 0.4], [0, 0.4, 0.48], 0.075, 6, tube);                                                                                          // tömlőcsatlakozó
    chain(m, K, [[0, 0.32, 0.42], [0, 0.7, 0.72], [0, 1.25, 0.9], [0, 1.6, 1.02]], 0.055, g);                                                          // gégecső
    rod(m, K, [0, 1.58, 1.02], [0, 1.4, 1.14], 0.05, 6, dark(c)); rod(m, K, [0, 1.4, 1.14], [0, 0.8, 1.46], 0.042, 6, tube); rod(m, K, [0, 0.8, 1.46], [0, 0.07, 1.86], 0.032, 6, tube);   // markolat + kétrészes szívócső
    rod(m, K, [0, 0.84, 1.44], [0, 0.76, 1.48], 0.05, 6, g);                                                                                           // a toldás gyűrűje
    m.add(block(K, 0.56, 0.08, 0.2, 0.02), { color:g, t:[0, 0, 1.9] }); m.add(block(K, 0.14, 0.1, 0.14, 0.02), { color:tube, t:[0, 0.02, 1.84] });   // szívófej + csukló
    m.add(K.box(0.5, 0.02, 0.012), { color:tube, t:[0, 0.05, 2.0] });                                                                                 // a szívófej első csíkja
    return m;
  }
  // robotporszívó: lapos korong ütközőperemmel és lézeres toronnyal; on → zöld jelzőfény
  function robotVacuum(K, o){
    const P = pal(K, o), m = K.model();
    m.add(up(K, 0.36, 0.36, 0.1, 8), { color:P.graphite }); m.add(up(K, 0.32, 0.345, 0.16, 8), { color:color(P, o && o.color, 'white'), t:[0, 0.02, 0] });
    m.add(up(K, 0.11, 0.12, 0.05, 8), { color:P.graphite, t:[0, 0.18, -0.08] }); m.add(up(K, 0.045, 0.045, 0.014, 6), { color:lamp(P, o, 'leafLight'), t:[0, 0.18, 0.19] });
    return m;
  }
  // vasaló: hegyes orrú talp, színes ház, ívelt fogantyú, hőfokszabályzó, kábelcsonk
  function iron(K, o){
    const P = pal(K, o), c = color(P, o && o.color, 'binBlue'), m = K.model(), sole = [[-0.13, -0.28], [0.13, -0.28], [0.13, 0.08], [0, 0.3], [-0.13, 0.08]];
    const wedge = (k0, y0, k1, y1) => K.hull([...sole.map(([x, z]) => [x * k0, y0, z * k0]), ...sole.map(([x, z]) => [x * k1, y1, z * k1])]);
    m.add(wedge(1, 0, 1, 0.03), { color:grey(P, 0.3) }); m.add(wedge(0.96, 0.03, 0.7, 0.17), { color:c });
    chain(m, K, [[0, 0.14, -0.17], [0, 0.34, -0.19], [0, 0.36, 0.05], [0, 0.15, 0.13]], 0.035, dark(c, 0.3));
    m.add(up(K, 0.045, 0.045, 0.03, 8), { color:P.honey, t:[0, 0.165, -0.04] }); rod(m, K, [0, 0.12, -0.18], [0, 0.22, -0.36], 0.02, 5, P.graphite);
    return m;
  }
  // hajszárító (fektetve): ház +X felé szűkülő fúvókával, hátul rács, nyél +Z felé kapcsolóval és kábelcsonkkal
  function hairDryer(K, o){
    const P = pal(K, o), c = color(P, o && o.color, 'orange'), m = K.model(), X = [0, 0, -90];
    m.add(K.cylinder(0.11, 0.125, 0.3, 8), { color:c, r:X, t:[0, 0.125, 0] }); m.add(K.cylinder(0.065, 0.09, 0.2, 8), { color:P.graphite, r:X, t:[0.25, 0.125, 0] });
    m.add(K.cylinder(0.1, 0.1, 0.03, 8), { color:P.graphite, r:X, t:[-0.165, 0.125, 0] });
    m.add(K.cylinder(0.05, 0.06, 0.4, 6), { color:c, r:[90, -8, 0], t:[-0.07, 0.065, 0.27] }); m.add(slab(K, 0.035, 0.02, 0.09), { color:P.honey, t:[-0.06, 0.112, 0.2] });
    rod(m, K, [-0.1, 0.05, 0.46], [-0.16, 0.02, 0.63], 0.018, 5, P.graphite);
    return m;
  }

  // ================= FŰTÉS ÉS LEVEGŐ =================
  // hősugárzó: krémszínű ház két talpon, elöl három fűtőszál; on → a szálak izzanak, a kapcsoló piros
  function heater(K, o){
    const P = pal(K, o), on = !!(o && o.on), m = K.model();
    m.add(block(K, 0.6, 0.74, 0.24, 0.05), { color:P.cream, t:[0, 0.06, 0] }); m.add(slab(K, 0.46, 0.44, 0.03), { color:dark(P.graphite, 0.25), t:[0, 0.2, 0.11] });
    for(let i = 0; i < 3; i++) m.add(slab(K, 0.4, 0.05, 0.03), { color:on ? (i === 1 ? P.honey : P.orange) : grey(P, 0.5), t:[0, 0.26 + i * 0.13, 0.125] });
    for(const x of [-0.2, 0.2]) m.add(slab(K, 0.08, 0.06, 0.38), { color:P.graphite, t:[x, 0, 0] });
    m.add(slab(K, 0.26, 0.04, 0.06), { color:P.graphite, t:[-0.08, 0.8, 0] }); m.add(up(K, 0.045, 0.045, 0.03, 8), { color:on ? P.red : P.graphite, t:[0.2, 0.8, 0] });
    return m;
  }
  // páramentesítő: álló fehér doboz, elöl légrács és víztartály vízszinttel, fönt kezelőpanel; on → jelzőfény
  function dehumidifier(K, o){
    const S = F(), P = pal(K, o), m = K.model();
    m.add(block(K, 0.6, 1.1, 0.44, 0.06), { color:P.white, t:[0, 0.04, 0] });
    m.add(slab(K, 0.5, 0.4, 0.03), { color:S.mix(P.water, P.white, 0.4), t:[0, 0.12, 0.215] }); m.add(slab(K, 0.48, 0.17, 0.04), { color:P.binBlue, t:[0, 0.12, 0.215] });
    for(let i = 0; i < 4; i++) m.add(slab(K, 0.44, 0.035, 0.03), { color:grey(P, 0.6), t:[0, 0.66 + i * 0.08, 0.21] });
    m.add(slab(K, 0.32, 0.02, 0.18), { color:P.graphite, t:[0, 1.14, 0] }); m.add(up(K, 0.03, 0.03, 0.02, 6), { color:lamp(P, o, 'leafLight'), t:[0.09, 1.16, 0] });
    for(const x of [-0.22, 0.22]) for(const z of [-0.14, 0.14]) m.add(K.cylinder(0.04, 0.04, 0.05, 6), { color:P.graphite, r:[0, 0, 90], t:[x, 0.04, z] });
    return m;
  }

  // ================= KONYHAI KISGÉPEK =================
  // kenyérpirító: színes ház, két nyílás, oldalt lenyomó kar és forgatógomb; opts.toast:false = pirítós nélkül
  function toaster(K, o){
    const S = F(), P = pal(K, o), c = color(P, o && o.color, 'red'), m = K.model();
    m.add(slab(K, 0.5, 0.03, 0.26), { color:P.graphite }); m.add(block(K, 0.56, 0.36, 0.3, 0.07), { color:c, t:[0, 0.02, 0] });
    for(const z of [-0.06, 0.06]){ m.add(slab(K, 0.4, 0.012, 0.05), { color:dark(P.graphite, 0.3), t:[0, 0.375, z] });
      if(!o || o.toast !== false) m.add(block(K, 0.3, 0.2, 0.035, 0.012), { color:S.mix(P.wood, P.cream, 0.3), t:[0, 0.3, z] }); }
    m.add(slab(K, 0.04, 0.05, 0.08), { color:P.graphite, t:[0.295, 0.24, 0] }); m.add(K.cylinder(0.04, 0.04, 0.03, 8), { color:P.honey, r:[0, 0, -90], t:[0.29, 0.1, 0] });
    return m;
  }
  // turmixgép: motoros talp forgatógombbal, fölfelé szélesedő kehely (alul a turmix, fölül üres), fedél, fül. opts.color = a turmix színe
  function blender(K, o){
    const S = F(), P = pal(K, o), m = K.model(), glass = S.mix(P.water, P.white, 0.5);
    m.add(up(K, 0.14, 0.19, 0.24, 8), { color:P.graphite }); m.add(K.cylinder(0.04, 0.04, 0.03, 8), { color:P.honey, r:[90, 0, 0], t:[0, 0.1, 0.165] });
    m.add(up(K, 0.15, 0.1, 0.22, 8), { color:color(S.BASE, o && o.color, 'leafLight'), t:[0, 0.24, 0] }); m.add(up(K, 0.18, 0.15, 0.2, 8), { color:glass, t:[0, 0.46, 0] });
    m.add(up(K, 0.19, 0.19, 0.04, 8), { color:P.graphite, t:[0, 0.66, 0] }); m.add(up(K, 0.06, 0.07, 0.04, 8), { color:P.honey, t:[0, 0.7, 0] });
    chain(m, K, [[0.15, 0.6, 0], [0.3, 0.57, 0], [0.3, 0.36, 0], [0.12, 0.32, 0]], 0.025, P.graphite);
    return m;
  }
  // forrólevegős sütő: nyolcszögű, fölül szűkülő test, elöl kihúzható kosár fogantyúval, forgatógomb, kijelző (on → világít)
  function airFryer(K, o){
    const P = pal(K, o), c = color(P, o && o.color, 'graphite'), m = K.model();
    m.add(K.lathe([[0.26, 0], [0.3, 0.05], [0.3, 0.5], [0.24, 0.66], [0.12, 0.7]], 8), { color:c, r:[0, 22.5, 0] });
    m.add(block(K, 0.22, 0.3, 0.04, 0.012), { color:grey(P, 0.45), t:[0, 0.06, 0.27] }); m.add(block(K, 0.09, 0.05, 0.16, 0.015), { color:grey(P, 0.25), t:[0, 0.2, 0.35] });
    m.add(K.cylinder(0.045, 0.045, 0.03, 8), { color:P.honey, r:[90, 0, 0], t:[0.06, 0.43, 0.285] }); m.add(slab(K, 0.08, 0.05, 0.02), { color:lamp(P, o, 'water'), t:[-0.06, 0.405, 0.28] });
    return m;
  }
  // szódagép: talp, torony (benne a patron), előrenyúló fej nyomógombbal, alatta palack vízzel
  function sodaMaker(K, o){
    const S = F(), P = pal(K, o), c = color(P, o && o.color, 'white'), m = K.model(), glass = S.mix(P.water, P.white, 0.5), z = 0.09;
    m.add(block(K, 0.3, 0.06, 0.46, 0.02), { color:P.graphite }); m.add(block(K, 0.26, 0.86, 0.2, 0.04), { color:c, t:[0, 0, -0.12] });
    m.add(block(K, 0.26, 0.16, 0.4, 0.04), { color:c, t:[0, 0.72, -0.02] }); m.add(up(K, 0.07, 0.07, 0.03, 8), { color:P.honey, t:[0, 0.88, 0.07] });
    m.add(up(K, 0.085, 0.085, 0.26, 8), { color:P.water, t:[0, 0.06, z] }); m.add(up(K, 0.085, 0.085, 0.14, 8), { color:glass, t:[0, 0.32, z] });
    m.add(up(K, 0.035, 0.085, 0.14, 8), { color:glass, t:[0, 0.46, z] }); m.add(up(K, 0.035, 0.035, 0.12, 8), { color:glass, t:[0, 0.6, z] });
    return m;
  }

  // ================= GÉPEK AZ ÍRÓASZTALON ÉS A NAPPALIBAN =================
  // asztali gép monitorral: gépház, monitor talpon, billentyűzet, egér; on → világos kép két ablakkal és zöld jelzőfény
  function desktopPc(K, o){
    const P = pal(K, o), on = !!(o && o.on), m = K.model(), g = grey(P, 0.2), x = -0.2;
    m.add(block(K, 0.4, 0.86, 0.84, 0.03), { color:P.graphite, t:[0.86, 0, -0.1] }); m.add(slab(K, 0.3, 0.36, 0.02), { color:grey(P, 0.75), t:[0.86, 0.08, 0.315] });
    m.add(slab(K, 0.05, 0.05, 0.02), { color:lamp(P, o, 'leafLight'), t:[0.86, 0.7, 0.32] });
    m.add(block(K, 0.36, 0.03, 0.26, 0.01), { color:g, t:[x, 0, -0.1] }); m.add(slab(K, 0.06, 0.3, 0.05), { color:g, t:[x, 0.03, -0.14] });
    m.add(block(K, 1.1, 0.66, 0.06, 0.02), { color:P.graphite, t:[x, 0.26, -0.1] }); m.add(slab(K, 1.02, 0.58, 0.02), { color:on ? F().BASE.sky : dark(P.graphite, 0.35), t:[x, 0.3, -0.065] });
    if(on){ m.add(slab(K, 0.42, 0.28, 0.02), { color:P.white, t:[x - 0.24, 0.52, -0.06] }); m.add(slab(K, 0.32, 0.18, 0.02), { color:P.honey, t:[x + 0.26, 0.38, -0.06] }); }
    m.add(block(K, 0.86, 0.035, 0.28, 0.01), { color:g, t:[x - 0.05, 0, 0.42] }); m.add(block(K, 0.1, 0.05, 0.16, 0.02), { color:g, t:[0.44, 0, 0.42] });
    return m;
  }
  // nyomtató: fehér ház, fönt sötét fedél, hátul papíradagoló lapokkal, elöl kiadótálca egy lappal, kezelőpanel (on → jelzőfény)
  function printer(K, o){
    const P = pal(K, o), m = K.model();
    m.add(block(K, 0.86, 0.3, 0.64, 0.04), { color:P.white }); m.add(block(K, 0.8, 0.05, 0.5, 0.015), { color:grey(P, 0.75), t:[0, 0.3, 0.04] });
    m.add(slab(K, 0.64, 0.36, 0.03), { color:P.graphite, r:[-16, 0, 0], t:[0, 0.26, -0.29] }); m.add(slab(K, 0.56, 0.4, 0.02), { color:P.cream, r:[-16, 0, 0], t:[0, 0.28, -0.27] });
    m.add(slab(K, 0.62, 0.06, 0.02), { color:dark(P.graphite, 0.3), t:[0, 0.08, 0.315] }); m.add(slab(K, 0.6, 0.02, 0.28), { color:grey(P, 0.5), t:[0, 0.06, 0.42] });
    m.add(slab(K, 0.5, 0.012, 0.3), { color:P.cream, t:[0, 0.08, 0.4] });
    m.add(slab(K, 0.16, 0.07, 0.02), { color:P.graphite, t:[0.3, 0.19, 0.32] }); m.add(slab(K, 0.04, 0.03, 0.02), { color:lamp(P, o, 'leafLight'), t:[0.34, 0.21, 0.328] });
    return m;
  }
  // játékkonzol: lapos doboz sötét sávval és lemeznyílással, előtte kontroller két karral; on → kék jelzőfény
  function gameConsole(K, o){
    const P = pal(K, o), m = K.model(), g = grey(P, 0.2);
    m.add(block(K, 0.64, 0.13, 0.46, 0.03), { color:color(P, o && o.color, 'white') }); m.add(slab(K, 0.655, 0.035, 0.475), { color:P.graphite, t:[0, 0.048, 0] });
    m.add(slab(K, 0.26, 0.012, 0.02), { color:dark(P.graphite, 0.3), t:[-0.1, 0.098, 0.225] }); m.add(slab(K, 0.1, 0.018, 0.02), { color:lamp(P, o, 'binBlue'), t:[0.2, 0.095, 0.225] });
    m.add(block(K, 0.3, 0.05, 0.13, 0.02), { color:g, t:[0, 0, 0.5] });
    for(const s of [-1, 1]){ m.add(K.cylinder(0.03, 0.036, 0.14, 6), { color:g, r:[90, s * 14, 0], t:[s * 0.13, 0.038, 0.59] }); m.add(up(K, 0.025, 0.028, 0.03, 6), { color:P.graphite, t:[s * 0.06, 0.05, 0.515] }); }
    m.add(up(K, 0.02, 0.02, 0.012, 6), { color:P.honey, t:[0.11, 0.05, 0.47] }); m.add(up(K, 0.02, 0.02, 0.012, 6), { color:P.red, t:[-0.11, 0.05, 0.47] });
    return m;
  }

  // ================= ÁRAM =================
  // kapcsolós elosztó: fehér sáv négy aljzattal, a végén billenőkapcsoló (on → piros és átbillen), kábel; opts.plugs = bedugott dugók száma (alapból 1)
  function powerStrip(K, o){
    const P = pal(K, o), on = !!(o && o.on), m = K.model(), plugs = o && o.plugs != null ? o.plugs : 1;
    m.add(block(K, 0.8, 0.09, 0.14, 0.02), { color:P.white });
    for(let i = 0; i < 4; i++){ const x = -0.2 + i * 0.16; m.add(up(K, 0.05, 0.05, 0.012, 8), { color:grey(P, 0.35), t:[x, 0.09, 0] });
      if(i >= 4 - plugs){ m.add(up(K, 0.042, 0.046, 0.07, 8), { color:P.graphite, t:[x, 0.09, 0] }); chain(m, K, [[x, 0.14, 0], [x, 0.14, -0.14], [x + 0.03, 0.016, -0.26], [x + 0.12, 0.016, -0.5]], 0.016, P.graphite); } }
    m.add(block(K, 0.07, 0.035, 0.09, 0.01), { color:on ? P.red : dark(P.red, 0.45), r:[0, 0, on ? -9 : 9], t:[-0.33, 0.082, 0] });
    chain(m, K, [[-0.4, 0.045, 0], [-0.52, 0.02, 0], [-0.62, 0.02, 0.1], [-0.6, 0.02, 0.26]], 0.02, P.graphite);
    return m;
  }
  // okoskonnektor: fehér kocka, elöl aljzat két lyukkal és fölötte jelzőfény (on → zöld), hátul két csatlakozótüske
  function smartPlug(K, o){
    const P = pal(K, o), m = K.model();
    m.add(block(K, 0.13, 0.13, 0.1, 0.02), { color:P.white }); m.add(K.cylinder(0.045, 0.045, 0.008, 8), { color:grey(P, 0.3), r:[90, 0, 0], t:[0, 0.06, 0.052] });
    for(const x of [-0.019, 0.019]) m.add(K.cylinder(0.008, 0.008, 0.004, 6), { color:P.graphite, r:[90, 0, 0], t:[x, 0.06, 0.058] });
    for(const x of [-0.022, 0.022]) m.add(K.cylinder(0.009, 0.009, 0.05, 6), { color:grey(P, 0.6), r:[90, 0, 0], t:[x, 0.065, -0.074] });
    m.add(slab(K, 0.05, 0.012, 0.008), { color:lamp(P, o, 'leafLight'), t:[0, 0.108, 0.05] });
    return m;
  }

  Object.assign(FM, { vacuum, robotVacuum, iron, hairDryer, heater, dehumidifier, toaster, blender, airFryer, sodaMaker, desktopPc, printer, gameConsole, powerStrip, smartPlug });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
