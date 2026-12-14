// ============================================================
//  F BOLT VI. – élethű termékrészletek a polcokra (F_MODELS.bolt.prod) + bemutató-párok: a termék öko változata ÉS a mellé tett szokásos alternatíva, kézbe fogható méretben (F stílus, Méz és olíva).
//
//  Állapot: JAVASLAT – Kristóf kérése: „legyenek élethűbbek a termékek”. A polcok (f-bolt3 gondola, f-bolt5 flourBins / liquidShelf / homeIsland) a közös részleteket innen kérik (B.prod, a hívás pillanatában); a bemutató-párok a kártya „színpad”-nézetéhez valók (a világban nem állnak).
//  Lépték: 1 egység = 1 méter, Y fel, talp y = 0, az eleje +Z. Felirat, logó, márkanév, méz-sárga, textúra, kontúr nincs: a címke üres színfolt, a fényes műanyagot világosabb lap (csillanás-sáv) jelzi, az üveg a 'glass:1' szerep (látható tartalommal és szinttel).
//  productPair(K, { id, side }) – id: teszta | sampon | fogapolas | szorp | szivoszal | papir | kulacs | szalveta | kehely | zsak | szappan; side: 'eco' | 'usual' | 'both' (alap: both; both esetén a két tárgy 0,12 m résnyire áll egymástól, a pár közepe az origó).
//    teszta     eco: befőttesüveg kimért pennével + fa kimérő-lapát · usual: áttetsző műanyag tasak, hegesztett varrat, színes címkefolt, penne-vel
//    sampon     eco: szilárd samponszappan fém tégelyben (a fedő mellé támasztva, papírcímkével) · usual: műanyag flakon pattintós kupakkal, címkével
//    fogapolas  eco: bambusz fogkefék pohárban (19 cm, sörte-tömb) · usual: kétszínű műanyag fogkefe buborékcsomagolásban, kartonlappal
//    szorp      eco: csatos (billenőfedeles) üveg kimért szörppel · usual: PET palack csavarkupakkal, biztonsági gyűrűvel, címkegyűrűvel
//    szivoszal  eco: két fém szívószál + tisztítókefe vászontasakban · usual: egyszer használatos csíkos papírszívószál-csomag kartondobozban
//    papir      eco: papírba csomagolt (hajtogatott), kissé szürkés újrahasznosított WC-papír + egy bontott tekercs · usual: fehér tekercsek fóliában (8-as csomag, fényes)
//    kulacs     eco: két rozsdamentes kulacs (0,5 l és 0,35 l, festett markolatsáv, hordfüles kupak) · usual: két PET-palackos ásványvíz (0,5 l, címkegyűrű, csavarkupak, biztonsági gyűrű)
//    szalveta   eco: három összehajtott textilszalvéta + egy szalvétagyűrűbe fogott, feltekert · usual: két papírszalvéta-csomag fóliában (hegesztett végek, színes címkesáv)
//    kehely     eco: két menstruációs kehely (kehely-forma, üreges) + vászon tárolótasak húzózsinórral · usual: eldobható betétek kartondobozban, kinyitott fedéllel, egyedi csomagolású betétek kilógnak
//    zsak       eco: zsinóros textil bevásárlózsák (fehér-drapp), benne almák · usual: vékony nejlonzacskó-tekercs, kihúzott fólia, gyűrött zacskó
//    szappan    eco: szilárd szappan fa, rácsos szappantartón + egy másik szappan · usual: tusfürdő műanyag flakonban, pattintós kupakkal, üres címkével
//  streetBoard(K, { kind }) – utcai A-tábla (krétás állótábla): két felül csuklós, fa keretes 0,6 × 0,9 m-es lap, sötétzöld krétamező mindkét oldalon, szöveg nélküli piktogrammal. kind: pin (térképtű + 4 pötty, alap) | wheat | drop | bread | toothbrush | jar | gift | bolt. Talp y = 0, az A közepe az origó, a két lap ±Z felé néz; kb. 0,6 × 0,9 × 0,5 m.
//  Mért háromszög (alap, both): lásd a katalógus (check-3d) – mind ≤ 2000. Közös részletek (F_MODELS.bolt.prod): penne, fusilli, bottle (szörpös üveg), bar (samponszappan), brush (bambusz fogkefe), straw (fém szívószál), roll (WC-papír tekercs, hüvellyel).
//  Betöltési sorrend: 3d/f-modellek.js, f-epulet.js, f-bolt.js, f-bolt3.js UTÁN (f-bolt5 után). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-bolt6.js: előbb a 3d/f-modellek.js töltődjön be');
  if(!(FM.bolt && FM.bolt.tones3) && node) require('./f-bolt3.js');
  const { pal, shift, up, rng, block, ico } = FM.shape, B = FM.bolt, { cyl, G, pile, tones3, rotX, rotY, rotZ, scaled, carry, sack } = B;
  const mix = (a, b, k) => F().mix(a, b, k), H = Math.PI / 2;
  // forgástest a (x, y, z) talppontra, opcionálisan lapítva; részek-lista (szín, háromszögek) elforgatva (X, majd Y körül) és letéve; kúpos lap-hasáb gyűrűkből [y, fél-szél, fél-mély]
  const lat = (K, p, c, prof, seg, x, y, z, sx, sz) => p.tris(c, shift(sx || sz ? scaled(K.lathe(prof, seg), sx || 1, 1, sz || 1) : K.lathe(prof, seg), x, y, z));
  const place = (p, parts, ax, ay, x, y, z) => { for(const [c, t] of parts) p.tris(c, shift(rotY(rotX(t, ax || 0, 0, 0), ay || 0, 0, 0), x, y, z)); return p; };
  const taper = (K, rings) => K.hull(rings.flatMap(([y, hw, hd]) => [[-hw, y, -hd], [hw, y, -hd], [-hw, y, hd], [hw, y, hd]]));
  const tones6 = P => { const T = tones3(P); return Object.assign({}, T, { silver:mix(T.steel, P.white, 0.5), white:mix(P.cream, P.white, 0.7), grey:mix(P.cream, T.steel, 0.3), blue:P.binBlue, blueLight:mix(P.binBlue, P.white, 0.45),
    orange:mix(P.red, P.orange, 0.2), red:P.red, syrup:mix(P.red, P.soil, 0.15), pasta:T.kraft, foil:mix(P.white, T.steel, 0.12), linen:mix(P.cream, T.kraft, 0.22), apple:mix(P.red, P.graphite, 0.2), appleGreen:mix(P.leaf, P.cream, 0.2) }); };

  // ================= KÖZÖS TERMÉKRÉSZLETEK (a polcok is ezt használják) =================
  const prod = {
    penne(K, p, c, x, y, z, az, ay){ const L = 0.046, r = 0.0085, t = shift(up(K, r, r, L, 5), 0, -L / 2, 0).map(tr => tr.map(q => [q[0], q[1] + q[0] * 0.9, q[2]]));                // cső, ferdén vágott végekkel
      return p.tris(c, shift(rotY(rotZ(t, H + (az || 0), 0, 0), ay || 0, 0, 0), x, y, z)); },
    fusilli(K, p, c, x, y, z, az, ay){ const r = 0.0105, h = 0.013, t = []; for(let i = 0; i < 3; i++) t.push(...rotY(shift(up(K, r, r, h, 3), 0, (i - 1.5) * h, 0), i * 0.75, 0, 0));   // három, egymáshoz képest elcsavart háromszög-hasáb
      return p.tris(c, shift(rotY(rotZ(t, H + (az || 0), 0, 0), ay || 0, 0, 0), x, y, z)); },
    bottle(K, p, T, x, y, z, r, h, liq, cap, seg){ seg = seg || 6;                                                                                                                      // szörpös üveg: alul a szörp (szint ~50%), fölötte áttetsző váll és nyak, kupak, üres címkesáv
      lat(K, p, liq, [[r * 0.96, 0.004], [r * 0.96, h * 0.5]], seg, x, y, z); lat(K, p, G, [[r, h * 0.5], [r, h * 0.6], [r * 0.42, h * 0.8], [r * 0.4, h - 0.016]], seg, x, y, z);
      cyl(K, p, cap, r * 0.46, r * 0.46, x, y + h - 0.016, z, 0.034, 5); return lat(K, p, T.cream, [[r * 1.03, h * 0.07], [r * 1.03, h * 0.3]], seg, x, y, z); },
    bar(K, p, c, x, y, z, yaw){ return p.tris(c, shift(rotY(scaled(K.lathe([[0.024, 0], [0.024, 0.014], [0.016, 0.025], [0, 0.027]], 6), 1.4, 1, 1), yaw || 0, 0, 0), x, y, z)); },       // ovális samponszappan (6,7 × 4,8 × 2,7 cm)
    brushParts(K, hc, bc){ return [[hc, taper(K, [[0, 0.006, 0.0035], [0.11, 0.0075, 0.0032], [0.16, 0.0045, 0.003]])], [hc, shift(K.box(0.011, 0.03, 0.006), 0, 0.175, 0)], [bc, shift(K.box(0.0085, 0.026, 0.007), 0, 0.177, 0.0065)]]; },   // 19 cm: nyél, fej, sörte-tömb
    brush(K, p, hc, bc, ax, ay, x, y, z){ return place(p, prod.brushParts(K, hc, bc), ax, ay, x, y, z); },
    straw(K, p, c, x, y, z, ax, ay, len){ return p.tris(c, shift(rotY(rotX(up(K, 0.0042, 0.0042, len || 0.2155, 5), ax || 0, 0, 0), ay || 0, 0, 0), x, y, z)); },                           // fém szívószál (21,5 cm, Ø 8 mm)
    roll(K, p, c, hole, x, y, z){ cyl(K, p, c, 0.055, 0.055, x, y, z, 0.1, 6); return p.box(hole, x - 0.015, x + 0.015, y, y + 0.1006, z - 0.015, z + 0.015); }                           // WC-papír tekercs 10 cm, belső hüvellyel
  };
  B.prod = prod;

  // ================= BEMUTATÓ-PÁROK =================
  const V = {};   // id → { eco, usual: (K, q, T) → felrajzolás az origóra (talp y = 0); hw: [eco, usual] fél-szélesség (a tárgyak mérete szerint) }
  V.teszta = { hw:[0.125, 0.105],
    eco(K, q, T){ const r = 0.052, R = rng(3);                                                                                                                                  // befőttesüveg kimért pennével, fa kimérő-lapát
      lat(K, q, T.pasta, [[r * 0.97, 0.004], [r * 0.97, 0.108]], 8, 0, 0, 0); lat(K, q, G, [[r, 0], [r, 0.135], [r * 0.9, 0.146]], 8, 0, 0, 0); cyl(K, q, T.timber, r * 0.94, r * 0.94, 0, 0.146, 0, 0.014, 8);
      for(let k = 0; k < 4; k++) prod.penne(K, q, T.pasta, (R() - 0.5) * 0.07, 0.1165, (R() - 0.5) * 0.07, R() * 3, R() * 3);                                                      // a kupac teteje az üvegen át
      q.box(T.cream, -0.026, 0.026, 0.045, 0.092, r * 0.97, r + 0.004);                                                                                                           // üres papírcímke
      q.box(T.timberLight, 0.097, 0.113, 0, 0.007, -0.09, 0.06); q.box(T.timberLight, 0.086, 0.124, 0, 0.016, 0.06, 0.11); for(const [x, z, b] of [[0.1, 0.075, 0.4], [0.108, 0.092, 1.9]]) prod.penne(K, q, T.pasta, x, 0.0165, z, 0, b);   // fekvő lapát, benne penne
      for(const [x, z, a, b] of [[-0.095, 0.07, 0.4, 0.4], [-0.07, 0.092, 0, 2.0], [-0.11, 0.03, 0.3, 1.1]]) prod.penne(K, q, T.pasta, x, 0.0085, z, a, b); },                  // néhány kiborult penne az asztalon
    usual(K, q, T){ const rings = [[0, 0.095, 0.012], [0.03, 0.099, 0.031], [0.14, 0.101, 0.04], [0.25, 0.097, 0.03], [0.27, 0.09, 0.012]];                                       // áttetsző párnatasak: hegesztett (fodros) fej- és talpvarrat, színes címkefolt
      q.tris(G, taper(K, rings)); q.tris(T.pasta, K.hull([[-0.085, 0.03, -0.028], [0.085, 0.03, -0.028], [-0.085, 0.03, 0.028], [0.085, 0.03, 0.028], [-0.09, 0.15, -0.034], [0.09, 0.15, -0.034], [-0.09, 0.15, 0.034], [0.09, 0.15, 0.034], [-0.082, 0.205, -0.024], [0.082, 0.205, -0.024], [-0.082, 0.205, 0.024], [0.082, 0.205, 0.024]]));
      for(const y of [0.25, 0]){ q.box(G, -0.1, 0.1, y, y + 0.028, -0.005, 0.005); for(const x of [-0.06, -0.02, 0.02, 0.06]) q.box(T.white, x - 0.006, x + 0.006, y + 0.003, y + 0.025, 0.0045, 0.0065); }   // varrat + fodrok
      q.box(T.olive, -0.05, 0.05, 0.06, 0.135, 0.0415, 0.0455); q.box(T.cream, -0.036, 0.036, 0.068, 0.092, 0.0455, 0.0485); q.box(T.white, -0.088, -0.078, 0.04, 0.2, 0.0415, 0.0435);   // színes címkefolt + üres szövegmező, csillanás
      const R = rng(5); for(let k = 0; k < 6; k++) prod.penne(K, q, T.pasta, -0.062 + (k % 3) * 0.062, 0.05 + Math.floor(k / 3) * 0.06 + R() * 0.02, 0.0345, R() * 0.8 - 0.4, 0); } };   // a tasak elején kilátszó penne-k
  V.sampon = { hw:[0.115, 0.04],
    eco(K, q, T){ lat(K, q, T.silver, [[0, 0], [0.045, 0], [0.045, 0.03], [0.04, 0.03], [0.04, 0.005], [0, 0.005]], 8, 0, 0, 0);                                                    // nyitott fémtégely: fenék, fal, perem, belső fal
      prod.bar(K, q, T.soapGreen, 0, 0.005, 0, 0.5); q.box(T.cream, -0.008, 0.008, 0.0315, 0.0345, -0.022, 0.022);                                                                  // a szappan, papírcímke-csík
      place(q, [[T.silver, shift(K.cylinder(0.046, 0.046, 0.008, 8), 0, 0.004, 0)], [T.cream, shift(K.cylinder(0.026, 0.026, 0.002, 6), 0, 0.009, 0)]], 0.3, 0, 0, 0.0176, 0.089);              // a fedő a tégelynek támasztva, üres címkefolttal
      prod.bar(K, q, T.soapRose, 0.088, 0, 0, 0.3); prod.bar(K, q, T.cream, 0.088, 0.027, 0.004, -0.4); },
    usual(K, q, T){ const prof = [[0.026, 0], [0.034, 0.012], [0.034, 0.112], [0.03, 0.137], [0.017, 0.15], [0.017, 0.16]];                                                      // lapított flakon: váll, nyak; pattintós kupak (zsanér, billenő fedél)
      lat(K, q, T.blue, prof, 8, 0, 0, 0, 1, 0.62); lat(K, q, T.cream, [[0.0353, 0.035], [0.0353, 0.105]], 8, 0, 0, 0, 1, 0.62); q.box(T.orange, -0.016, 0.016, 0.062, 0.092, 0.0215, 0.0235); q.box(T.cream, -0.011, 0.011, 0.044, 0.056, 0.0215, 0.0235);
      q.box(T.blueLight, -0.026, -0.021, 0.02, 0.12, 0.0204, 0.0222); lat(K, q, T.cream, [[0.021, 0.16], [0.021, 0.18], [0.018, 0.19]], 8, 0, 0, 0, 1, 0.8); q.box(T.silver, -0.012, 0.012, 0.162, 0.17, -0.019, -0.012); q.box(T.silver, -0.008, 0.008, 0.188, 0.192, 0, 0.019); } };
  V.fogapolas = { hw:[0.04, 0.045],
    eco(K, q, T){ lat(K, q, G, [[0.03, 0], [0.036, 0.1]], 6, 0, 0, 0);                                                                                                            // pohár + két bambusz fogkefe (19 cm: nyél, fej, sörte-tömb)
      prod.brush(K, q, T.timberLight, T.olive, -0.12, 0.3, -0.008, 0.006, 0.004); prod.brush(K, q, T.timberLight, T.cream, 0.18, -0.6, 0.012, 0.006, -0.004); },
    usual(K, q, T){ const parts = [[T.white, shift(K.box(0.075, 0.2, 0.004), 0, 0.1, 0)], [T.orange, shift(K.box(0.075, 0.034, 0.0048), 0, 0.182, 0.0004)], [T.cream, shift(K.box(0.05, 0.016, 0.0048), 0, 0.15, 0.0004)],       // kartonlap, színes sáv, üres címkefolt
        [G, shift(K.box(0.052, 0.146, 0.012), 0, 0.077, 0.0075)], [T.blue, taper(K, [[0.014, 0.0095, 0.006], [0.1, 0.0085, 0.005], [0.126, 0.0055, 0.0045]]).map(t => t.map(c => [c[0], c[1], c[2] + 0.0105]))],  // buborék + a kétszínű nyél
        [T.orange, shift(K.box(0.012, 0.05, 0.007), 0, 0.075, 0.0105)], [T.blue, shift(K.box(0.014, 0.036, 0.009), 0, 0.147, 0.0105)], [T.cream, shift(K.box(0.012, 0.03, 0.004), 0, 0.15, 0.0125)]];
      place(q, parts, -0.2, 0, 0, 0, -0.01); } };
  V.szorp = { hw:[0.037, 0.034],
    eco(K, q, T){ const r = 0.037; lat(K, q, T.syrup, [[r * 0.96, 0.004], [r * 0.96, 0.135]], 8, 0, 0, 0); lat(K, q, G, [[r, 0], [r, 0.14], [r * 0.55, 0.19], [r * 0.4, 0.2], [r * 0.4, 0.215]], 8, 0, 0, 0);   // csatos üveg: a szörp szintje a vállnál
      lat(K, q, T.cream, [[r * 1.02, 0.03], [r * 1.02, 0.1]], 8, 0, 0, 0); cyl(K, q, T.cream, 0.02, 0.018, 0, 0.21, 0, 0.034, 6);                                                     // üres címkesáv, kerámia dugó
      q.box(T.silver, -0.0185, 0.0185, 0.246, 0.25, -0.0025, 0.0025); for(const s of [-1, 1]) q.box(T.silver, s * 0.0185 - 0.002, s * 0.0185 + 0.002, 0.19, 0.25, -0.0025, 0.0025); q.box(T.silver, -0.026, 0.026, 0.196, 0.2, -0.0025, 0.0025); },   // a billenő drótkengyel
    usual(K, q, T){ const r = 0.033; lat(K, q, T.syrup, [[r * 0.94, 0.012], [r * 0.94, 0.14]], 8, 0, 0, 0); lat(K, q, G, [[0.026, 0], [r, 0.014], [r, 0.14], [0.027, 0.17], [0.014, 0.195], [0.0135, 0.208]], 8, 0, 0, 0);   // PET: áttetsző, kis lábakra állva
      lat(K, q, T.red, [[r * 1.05, 0.045], [r * 1.05, 0.115]], 8, 0, 0, 0); q.box(T.cream, -0.02, 0.02, 0.06, 0.1, r * 1.05 + 0.0008, r * 1.05 + 0.003); q.box(T.white, -0.025, -0.02, 0.02, 0.14, r * 1.0 + 0.0014, r * 1.0 + 0.0034);   // színes címkegyűrű, üres folt, csillanás
      cyl(K, q, T.olive, 0.0165, 0.0165, 0, 0.2, 0, 0.026, 6); cyl(K, q, G, 0.019, 0.019, 0, 0.177, 0, 0.004, 6); cyl(K, q, T.olive, 0.0145, 0.0145, 0, 0.19, 0, 0.012, 6); } };
  V.szivoszal = { hw:[0.065, 0.06],
    eco(K, q, T){ lat(K, q, T.cream, [[0.05, 0], [0.062, 0.02], [0.062, 0.09], [0.052, 0.125], [0.032, 0.138], [0.04, 0.165]], 8, 0, 0, 0); cyl(K, q, T.olive, 0.04, 0.04, 0, 0.128, 0, 0.012, 8); q.box(T.olive, -0.03, 0.03, 0.035, 0.047, 0.0605, 0.0635);   // vászontasak, húzózsinór-gyűrű, üres folt
      prod.straw(K, q, T.silver, -0.012, 0.06, 0, 0.1, 0); prod.straw(K, q, T.silver, 0.014, 0.06, 0.002, -0.06, 0); prod.straw(K, q, T.silver, 0.014, 0.2752, -0.0109, 1.1, 0, 0.034);        // egyenes és hajlított fém szívószál
      q.box(T.metal, -0.0016, 0.0016, 0.06, 0.26, 0.0184, 0.0216); lat(K, q, T.board, [[0.002, 0.255], [0.007, 0.262], [0.007, 0.31], [0.002, 0.318]], 5, 0, 0, 0.02); },                       // tisztítókefe: drót + sörte-tömb
    usual(K, q, T){ q.box(T.kraft, -0.034, 0.034, 0, 0.12, -0.024, 0.024); q.box(T.cream, -0.022, 0.022, 0.025, 0.065, 0.024, 0.0265);                                                // kartondoboz, üres címkefolt
      for(let i = 0; i < 12; i++){ const x = -0.0255 + (i % 4) * 0.017, z = -0.016 + Math.floor(i / 4) * 0.016;                                                                       // 12 csíkos papírszívószál (piros–krém)
        for(let k = 0; k < 4; k++) q.tris(k % 2 ? T.cream : T.rose, shift(up(K, 0.0045, 0.0045, 0.02, 4), x, 0.12 + 0.02 * k, z)); } } };
  V.papir = { hw:[0.115, 0.26],
    eco(K, q, T){ const w = 0.115, h = 0.1;                                                                                                                                          // 2 × 2 tekercs papír-csomagolásban (hajtás, ragasztott varrat, üres papír-gyűrű) + egy bontott tekercs hüvellyel
      q.tris(T.kraft, block(K, w * 2, h, w * 2, 0.008)); q.box(T.timberLight, -0.1, 0.1, h - 0.0015, h + 0.0015, -0.004, 0.004); for(const s of [-1, 1]) q.box(T.timberLight, s * w - 0.0015, s * w + 0.0015, 0.02, 0.08, -0.05, 0.05);
      q.box(T.cream, -0.03, 0.03, 0.001, h + 0.0015, -w - 0.0015, w + 0.0015); prod.roll(K, q, T.grey, T.board, -0.05, h, -0.04); },
    usual(K, q, T){ const w = 0.115, h = 0.1;                                                                                                                                        // 8-as csomag: 4 × 2 fehér tekercs, fényes fólia, hegesztett végek, színes címke
      for(let i = 0; i < 4; i++) for(let j = 0; j < 2; j++) prod.roll(K, q, T.white, T.grey, (i - 1.5) * w, 0.002, (j - 0.5) * w);
      q.tris(G, block(K, w * 4 + 0.012, h + 0.004, w * 2 + 0.012, 0.01)); for(const s of [-1, 1]){ q.box(G, s * (w * 2 + 0.006), s * (w * 2 + 0.026), 0.012, 0.09, -0.07, 0.07); for(const z of [-0.05, -0.016, 0.016, 0.05]) q.box(T.white, s * (w * 2 + 0.012) - 0.002, s * (w * 2 + 0.022) + 0.002, 0.014, 0.088, z - 0.004, z + 0.004); }
      q.box(T.blue, -0.12, 0.12, 0.018, 0.082, w + 0.0065, w + 0.009); q.box(T.cream, -0.07, 0.07, 0.03, 0.054, w + 0.009, w + 0.011); q.box(T.white, -0.22, -0.2, 0.01, 0.092, w + 0.0065, w + 0.0085); } };

  // fekvő henger az x tengely mentén (középpontja x, y, z), opcionálisan elforgatva az Y tengely körül
  const lieX = (K, p, c, r, L, x, y, z, seg, ay) => p.tris(c, shift(rotY(rotZ(K.cylinder(r, r, L, seg || 6), H, 0, 0), ay || 0, 0, 0), x, y, z));
  // letört élű lap-hasáb, talpa y-on, elforgatva az Y tengely körül
  const slab = (K, p, c, w, h, d, ch, x, y, z, ay) => p.tris(c, shift(rotY(block(K, w, h, d, ch), ay || 0, 0, 0), x, y, z));

  V.kulacs = { hw:[0.072, 0.072],
    eco(K, q, T){ const bot = (x, r, h, band, cap) => {                                                                                                                         // rozsdamentes kulacs: test, váll, nyak; festett markolatsáv (üres színfolt), hordfüles kupak
        lat(K, q, T.silver, [[r * 0.74, 0], [r, 0.008], [r, h], [r * 0.86, h + 0.02], [r * 0.43, h + 0.034], [r * 0.43, h + 0.04]], 8, x, 0, 0); lat(K, q, band, [[r * 1.03, 0.012], [r * 1.03, h * 0.42]], 8, x, 0, 0);
        cyl(K, q, cap, r * 0.5, r * 0.5, x, h + 0.034, 0, 0.026, 8); for(const s of [-1, 1]) q.box(cap, x + s * r * 0.45 - 0.002, x + s * r * 0.45 + 0.002, h + 0.06, h + 0.082, -0.003, 0.003); q.box(cap, x - r * 0.45, x + r * 0.45, h + 0.078, h + 0.086, -0.003, 0.003); };
      bot(-0.035, 0.035, 0.15, T.olive, T.olive); bot(0.04, 0.03, 0.115, T.cream, T.cream); },
    usual(K, q, T){ const pet = (x, r, h, label) => {                                                                                                                          // PET-palack: áttetsző test, benne víz, címkegyűrű + üres folt, bordák, csavarkupak biztonsági gyűrűvel
        lat(K, q, T.blueLight, [[r * 0.93, 0.012], [r * 0.93, h * 0.9]], 8, x, 0, 0); lat(K, q, G, [[r * 0.78, 0], [r, 0.014], [r, h], [r * 0.82, h + 0.025], [r * 0.42, h + 0.044], [r * 0.4, h + 0.05]], 8, x, 0, 0);
        lat(K, q, label, [[r * 1.04, h * 0.3], [r * 1.04, h * 0.62]], 8, x, 0, 0); q.box(T.cream, x - 0.016, x + 0.016, h * 0.38, h * 0.54, r * 1.04 + 0.0008, r * 1.04 + 0.003); q.box(T.white, x - r * 0.8, x - r * 0.6, h * 0.66, h * 0.9, r * 0.98, r * 0.98 + 0.002);
        for(const y of [h * 0.1, h * 0.8]) lat(K, q, G, [[r * 1.035, y], [r * 1.035, y + 0.006]], 8, x, 0, 0);
        cyl(K, q, label, r * 0.42, r * 0.42, x, h + 0.044, 0, 0.022, 6); cyl(K, q, G, r * 0.5, r * 0.5, x, h + 0.038, 0, 0.004, 6); };
      pet(-0.036, 0.033, 0.14, T.blue); pet(0.037, 0.033, 0.14, T.soapGreen); } };

  V.szalveta = { hw:[0.12, 0.11],
    eco(K, q, T){ [[T.cream, 0.0, 0.0, 0.2, 0.12, 0.05], [T.soapGreen, 0.004, 0.012, 0.195, 0.118, -0.04], [T.soapRose, -0.003, 0.024, 0.2, 0.12, 0.09]].forEach(([c, x, y, w, d, a]) => slab(K, q, c, w, 0.012, d, 0.003, x, y, -0.03, a));   // három összehajtott textilszalvéta
      q.box(T.olive, -0.09, 0.09, 0.0365, 0.0395, -0.036, -0.032); lieX(K, q, T.cream, 0.0195, 0.12, 0, 0.0195, 0.095, 6); lieX(K, q, T.olive, 0.0255, 0.03, 0, 0.0255, 0.095, 6);               // szegő-csík a tetején; szalvétagyűrűbe fogott, feltekert szalvéta
      for(const s of [-1, 1]) lieX(K, q, T.soapGreen, 0.0165, 0.004, s * 0.062, 0.0195, 0.095, 6); },
    usual(K, q, T){ const pack = (c, x, y, z, a) => { const w = 0.17, h = 0.065, d = 0.17;                                                                                              // papírszalvéta-csomag fóliában: fehér paplap, áttetsző fólia, hegesztett (bordázott) végek, színes sáv + üres folt
        q.tris(T.white, shift(rotY(block(K, w - 0.004, h - 0.006, d - 0.004, 0.004), a, 0, 0), x, y + 0.003, z)); q.tris(G, shift(rotY(block(K, w + 0.008, h, d + 0.008, 0.006), a, 0, 0), x, y, z));
        for(const s of [-1, 1]){ q.tris(G, shift(rotY(K.box(0.02, h * 0.8, d * 0.7), a, 0, 0), x + Math.cos(a) * s * (w / 2 + 0.014), y + h / 2, z - Math.sin(a) * s * (w / 2 + 0.014)));
          for(const k of [-2, -1, 0, 1, 2]) q.tris(T.white, shift(rotY(K.box(0.0022, h * 0.7, 0.004), a, 0, 0), x + Math.cos(a) * s * (w / 2 + 0.014) + Math.sin(a) * k * 0.022, y + h / 2, z - Math.sin(a) * s * (w / 2 + 0.014) + Math.cos(a) * k * 0.022)); }
        q.tris(c, shift(rotY(K.box(0.15, 0.002, 0.07), a, 0, 0), x, y + h + 0.0008, z)); q.tris(T.cream, shift(rotY(K.box(0.07, 0.002, 0.032), a, 0, 0), x, y + h + 0.0022, z)); };
      pack(T.soapRose, 0, 0, 0.012, 0.08); pack(T.soapGreen, 0.004, 0.066, -0.01, -0.14); } };

  V.kehely = { hw:[0.105, 0.1],
    eco(K, q, T){ const cup = (c, x, z, s) => lat(K, q, c, [[0.013, 0], [0.0045, 0.011], [0.0045, 0.02], [0.013, 0.032], [0.022, 0.046], [0.022, 0.062], [0.0195, 0.062], [0.0195, 0.047], [0.007, 0.03], [0, 0.028]].map(([r, y]) => [r * s, y * s]), 8, x, 0, z);   // menstruációs kehely: talp-szár, harang, üreges, vastag perem
      cup(T.soapRose, 0.04, 0.07, 1.1); cup(T.soapGreen, 0.085, 0.04, 0.95); cup(T.soapGreen, 0.06, 0.1, 0.95);
      q.tris(T.cream, shift(taper(K, [[0, 0.048, 0.02], [0.055, 0.052, 0.024], [0.088, 0.046, 0.021], [0.108, 0.023, 0.015]]), -0.05, 0, -0.01)); q.tris(T.linen, shift(taper(K, [[0.108, 0.023, 0.015], [0.12, 0.029, 0.02], [0.135, 0.034, 0.024]]), -0.05, 0, -0.01));   // vászon tárolótasak: hasas test, összehúzott nyak, szétnyíló száj
      q.box(T.olive, -0.07, -0.03, 0.04, 0.066, 0.0235, 0.0265); for(const z of [-1, 1]) q.box(T.olive, -0.073, -0.027, 0.104, 0.11, -0.01 + z * 0.0165 - 0.0015, -0.01 + z * 0.0165 + 0.0015); for(const x of [-1, 1]) q.box(T.olive, -0.05 + x * 0.0245 - 0.0015, -0.05 + x * 0.0245 + 0.0015, 0.104, 0.11, -0.0265, 0.0065);   // húzózsinór, üres folt
      q.box(T.olive, -0.038, -0.034, 0.07, 0.106, 0.0055, 0.0085); q.box(T.olive, -0.06, -0.056, 0.074, 0.106, 0.0055, 0.0085); },                                              // a zsinór lógó végei
    usual(K, q, T){ const w = 0.19, h = 0.06, d = 0.115;                                                                                                                         // eldobható betét: karton doboz (fehér, rózsaszín sáv + üres folt), nyitott fedél, egyedi csomagolású betétek kilógnak
      q.tris(T.white, block(K, w, h, d, 0.004)); q.box(T.soapRose, -w / 2 - 0.0005, w / 2 + 0.0005, 0.012, 0.04, d / 2 - 0.0008, d / 2 + 0.0016); q.box(T.cream, -0.05, 0.05, 0.018, 0.034, d / 2 + 0.0016, d / 2 + 0.0034);
      q.box(T.grey, -w / 2 + 0.006, w / 2 - 0.006, h - 0.002, h + 0.0005, -d / 2 + 0.006, d / 2 - 0.006);
      [[-0.066, T.soapRose], [-0.036, T.white], [-0.006, T.soapGreen], [0.024, T.soapRose], [0.054, T.white]].forEach(([x, c], i) => { q.box(c, x - 0.0075, x + 0.0075, h - 0.004, h + 0.034 + (i % 2) * 0.008, -0.03, 0.03); q.box(T.cream, x - 0.0085, x + 0.0085, h + 0.012, h + 0.024, -0.012, 0.012); });
      q.tris(T.white, shift(rotX(shift(K.box(w, 0.006, d), 0, 0.003, d / 2), -1.7, h, -d / 2), 0, 0, 0)); q.tris(T.soapRose, shift(rotX(shift(K.box(w, 0.0062, 0.03), 0, 0.003, 0.0), -1.7, h, -d / 2 + 0.0), 0, 0, 0)); } };

  V.zsak = { hw:[0.14, 0.13],
    eco(K, q, T){ q.tris(T.linen, taper(K, [[0, 0.13, 0.055], [0.15, 0.14, 0.065], [0.24, 0.125, 0.056], [0.3, 0.062, 0.04]])); q.tris(T.cream, taper(K, [[0.3, 0.062, 0.04], [0.33, 0.078, 0.054], [0.37, 0.092, 0.064]]));   // textil bevásárlózsák: hasas test, összehúzott nyak, szétnyíló, gyűrt száj
      q.box(T.board, -0.086, 0.086, 0.369, 0.372, -0.058, 0.058); q.box(T.olive, -0.045, 0.045, 0.1, 0.17, 0.0615, 0.068);                                                                  // sötét belső + üres színfolt a zsák elején
      for(const z of [-1, 1]) q.box(T.olive, -0.07, 0.07, 0.296, 0.306, z * 0.0445 - 0.003, z * 0.0445 + 0.003); for(const x of [-1, 1]) q.box(T.olive, x * 0.0665 - 0.003, x * 0.0665 + 0.003, 0.296, 0.306, -0.0445, 0.0445);   // húzózsinór a nyaknál
      q.box(T.olive, 0.02, 0.026, 0.2, 0.3, 0.0445, 0.049); q.box(T.olive, 0.036, 0.042, 0.21, 0.3, 0.0445, 0.049); q.box(T.olive, 0.016, 0.044, 0.198, 0.208, 0.0445, 0.049);              // zsinór lógó végei, csomó
      for(const [x, y, z, c, r] of [[-0.04, 0.378, -0.008, T.apple, 0.04], [0.04, 0.384, 0.008, T.appleGreen, 0.038], [-0.002, 0.372, 0.026, T.apple, 0.036]]) q.tris(c, shift(scaled(ico(K, r, 0), 1, 0.92, 1), x, y, z)); },   // almák a zsákban
    usual(K, q, T){ const R = rng(11);                                                                                                                                           // nejlonzacskó-tekercs: áttetsző fólia, kartonhüvely, kihúzott lap perforációval, gyűrött zacskó
      lieX(K, q, G, 0.06, 0.22, -0.01, 0.06, -0.07, 10, 1.0); lieX(K, q, T.cream, 0.03, 0.25, -0.01, 0.06, -0.07, 6, 1.0);   // tekercs + kartonhüvely (kilátszik a végein)
      q.box(G, -0.1, 0.1, 0, 0.003, -0.02, 0.2); q.box(T.white, -0.1, 0.1, 0.0028, 0.0036, -0.02, -0.016); for(let k = -4; k <= 4; k++) q.box(T.white, k * 0.022 - 0.004, k * 0.022 + 0.004, 0.0028, 0.0042, 0.196, 0.202);                       // kihúzott lap, perforációs vonal
      for(const [x, z, s] of [[0.0, 0.11, 1.4], [-0.05, 0.13, 1.1], [0.06, 0.1, 1.0]]){ const pts = []; for(let i = 0; i < 9; i++){ const a = i / 9 * Math.PI * 2; pts.push([x + Math.cos(a) * 0.06 * s * (0.8 + R() * 0.4), 0.003 + R() * 0.03 * s, z + Math.sin(a) * 0.05 * s * (0.8 + R() * 0.4)]); } pts.push([x, 0.04 * s, z]); q.tris(G, K.hull(pts)); }   // gyűrött zacskó
      q.box(T.white, -0.02, 0.0, 0.02, 0.03, 0.086, 0.094); q.box(T.white, 0.03, 0.036, 0.014, 0.034, 0.1, 0.112); } };

  V.szappan = { hw:[0.075, 0.04],
    eco(K, q, T){ q.box(T.timberLight, -0.07, 0.07, 0, 0.012, -0.045, -0.035); q.box(T.timberLight, -0.07, 0.07, 0, 0.012, 0.035, 0.045); for(let k = 0; k < 6; k++) q.box(T.timberLight, -0.065 + k * 0.026, -0.05 + k * 0.026, 0.012, 0.02, -0.045, 0.045);   // fa szappantartó: két talpléc, rácsos lécek
      slab(K, q, T.soapBrown, 0.085, 0.026, 0.056, 0.007, 0.0, 0.02, 0.0, 0.15); q.box(T.cream, -0.014, 0.014, 0.0462, 0.0482, -0.018, 0.018);                                        // szilárd szappan, üres papír-folt
      slab(K, q, T.soapGreen, 0.06, 0.022, 0.04, 0.006, 0.052, 0.0, 0.1, -0.3); },
    usual(K, q, T){ const prof = [[0.027, 0], [0.034, 0.012], [0.034, 0.12], [0.03, 0.148], [0.019, 0.166], [0.019, 0.172]];                                                        // tusfürdő: lapított műanyag flakon, pattintós (billenő fedelű) kupak, üres címke
      lat(K, q, T.soapBlue, prof, 8, 0, 0, 0, 1, 0.62); lat(K, q, T.cream, [[0.0353, 0.04], [0.0353, 0.1]], 8, 0, 0, 0, 1, 0.62); q.box(T.olive, -0.019, 0.019, 0.1, 0.116, 0.0215, 0.0235); q.box(T.cream, -0.013, 0.013, 0.05, 0.08, 0.0215, 0.0235);
      q.box(T.white, -0.028, -0.023, 0.02, 0.12, 0.0204, 0.0222); lat(K, q, T.white, [[0.022, 0.17], [0.022, 0.19], [0.019, 0.2]], 8, 0, 0, 0, 1, 0.8); q.box(T.silver, -0.012, 0.012, 0.172, 0.18, -0.019, -0.012); q.box(T.silver, -0.008, 0.008, 0.2, 0.204, 0, 0.019); } };

  function productPair(K, o){
    o = o || {}; const P = pal(K, o), T = tones6(P), id = V[o.id] ? o.id : 'teszta', v = V[id], side = o.side === 'eco' || o.side === 'usual' ? o.side : 'both', m = K.model(), p = pile(K);
    if(side !== 'both'){ v[side](K, p, T); return p.flush(m); }
    const xe = -(v.hw[0] + 0.06), xu = v.hw[1] + 0.06, mid = (xe - v.hw[0] + xu + v.hw[1]) / 2;
    carry(K, p, q => v.eco(K, q, T), t => shift(t, xe - mid, 0, 0)); carry(K, p, q => v.usual(K, q, T), t => shift(t, xu - mid, 0, 0)); return p.flush(m);
  }
  productPair.ids = ['teszta', 'sampon', 'fogapolas', 'szorp', 'szivoszal', 'papir', 'kulacs', 'szalveta', 'kehely', 'zsak', 'szappan'];
  FM.productPair = productPair;
  // ================= UTCAI A-TÁBLA =================
  // krétás állótábla: két felül csuklós, fa keretes sötétzöld krétamező-lap (mindkét oldalon látszik), rajta szöveg nélküli térképtű + pöttyök
  function streetBoard(K, o){
    o = o || {}; const P = pal(K, o), T = tones6(P), kind = ['pin', 'wheat', 'drop', 'bread', 'toothbrush', 'jar', 'gift', 'bolt'].includes(o.kind) ? o.kind : 'pin', m = K.model(), p = pile(K);
    const L = 0.9, hw = 0.3, t = 0.24, fb = 0.045, zf = 0.05, disc = (q, c, cx, cy, r, seg, z0, z1) => { const pts = []; for(let i = 0; i < seg; i++){ const a = (i + 0.5) / seg * Math.PI * 2; for(const z of [z0, z1]) pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); } q.tris(c, K.hull(pts)); };
    const panel = q => {
      q.box(T.timber, -hw, hw, -fb, 0, 0, zf); q.box(T.timber, -hw, hw, -L, -L + 0.06, 0, zf); q.box(T.timber, -hw, -hw + fb, -L + 0.06, -fb, 0, zf); q.box(T.timber, hw - fb, hw, -L + 0.06, -fb, 0, zf);   // keret
      q.box(T.board, -hw + fb, hw - fb, -L + 0.06, -fb, 0.012, 0.04);                                                                                                                              // krétamező
      if(kind === 'pin'){
        const cx = 0, cy = -0.34, r = 0.1, pts = []; for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2; for(const z of [0.04, 0.052]) pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); } for(const z of [0.04, 0.052]) pts.push([cx, cy - 0.215, z]);
        q.tris(T.chalk, K.hull(pts)); disc(q, T.board, cx, cy, 0.04, 6, 0.0515, 0.0545);                                                                                                                // térképtű: gömbfej + hegy, üres lyuk
        for(const [x, y, rr] of [[-0.17, -0.66, 0.026], [-0.06, -0.7, 0.02], [0.07, -0.67, 0.024], [0.17, -0.71, 0.018]]) disc(q, T.chalk, x, y, rr, 6, 0.04, 0.05);   // kis pöttyök (boltok)
      } else B.picto(K, q, T, kind, 0, -0.4, 0.04, 0.75, 1);
      q.box(T.timber, -hw + 0.02, -hw + 0.08, -L - 0.02, -L, 0, zf); q.box(T.timber, hw - 0.08, hw - 0.02, -L - 0.02, -L, 0, zf);                                                                 // lábkorcok
    };
    const yh = (L + 0.02) * Math.cos(t);
    carry(K, p, panel, tr => shift(rotX(tr, -t, 0, 0), 0, yh, 0)); carry(K, p, panel, tr => shift(rotY(rotX(tr, -t, 0, 0), Math.PI, 0, 0), 0, yh, 0));
    p.box(T.metal, -hw + 0.04, hw - 0.04, yh - 0.02, yh + 0.012, -0.03, 0.03);                                                                                                                       // felső csukló-léc
    return p.flush(m);
  }
  FM.streetBoard = streetBoard;
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
