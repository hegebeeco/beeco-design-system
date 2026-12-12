// ============================================================
//  F BOLT VI. – élethű termékrészletek a polcokra (F_MODELS.bolt.prod) + bemutató-párok: a termék öko változata ÉS a mellé tett szokásos alternatíva, kézbe fogható méretben (F stílus, Méz és olíva).
//
//  Állapot: JAVASLAT – Kristóf kérése: „legyenek élethűbbek a termékek”. A polcok (f-bolt3 gondola, f-bolt5 flourBins / liquidShelf / homeIsland) a közös részleteket innen kérik (B.prod, a hívás pillanatában); a bemutató-párok a kártya „színpad”-nézetéhez valók (a világban nem állnak).
//  Lépték: 1 egység = 1 méter, Y fel, talp y = 0, az eleje +Z. Felirat, logó, márkanév, méz-sárga, textúra, kontúr nincs: a címke üres színfolt, a fényes műanyagot világosabb lap (csillanás-sáv) jelzi, az üveg a 'glass:1' szerep (látható tartalommal és szinttel).
//  productPair(K, { id, side }) – id: teszta | sampon | fogapolas | szorp | szivoszal | papir; side: 'eco' | 'usual' | 'both' (alap: both; both esetén a két tárgy 0,12 m résnyire áll egymástól, a pár közepe az origó).
//    teszta     eco: befőttesüveg kimért pennével + fa kimérő-lapát · usual: áttetsző műanyag tasak, hegesztett varrat, színes címkefolt, penne-vel
//    sampon     eco: szilárd samponszappan fém tégelyben (a fedő mellé támasztva, papírcímkével) · usual: műanyag flakon pattintós kupakkal, címkével
//    fogapolas  eco: bambusz fogkefék pohárban (19 cm, sörte-tömb) · usual: kétszínű műanyag fogkefe buborékcsomagolásban, kartonlappal
//    szorp      eco: csatos (billenőfedeles) üveg kimért szörppel · usual: PET palack csavarkupakkal, biztonsági gyűrűvel, címkegyűrűvel
//    szivoszal  eco: két fém szívószál + tisztítókefe vászontasakban · usual: egyszer használatos csíkos papírszívószál-csomag kartondobozban
//    papir      eco: papírba csomagolt (hajtogatott), kissé szürkés újrahasznosított WC-papír + egy bontott tekercs · usual: fehér tekercsek fóliában (8-as csomag, fényes)
//  Mért háromszög (alap, both): lásd a katalógus (check-3d) – mind ≤ 2000. Közös részletek (F_MODELS.bolt.prod): penne, fusilli, bottle (szörpös üveg), bar (samponszappan), brush (bambusz fogkefe), straw (fém szívószál), roll (WC-papír tekercs, hüvellyel).
//  Betöltési sorrend: 3d/f-modellek.js, f-epulet.js, f-bolt.js, f-bolt3.js UTÁN (f-bolt5 után). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-bolt6.js: előbb a 3d/f-modellek.js töltődjön be');
  if(!(FM.bolt && FM.bolt.tones3) && node) require('./f-bolt3.js');
  const { pal, shift, up, rng, block } = FM.shape, B = FM.bolt, { cyl, G, pile, tones3, rotX, rotY, rotZ, scaled, carry } = B;
  const mix = (a, b, k) => F().mix(a, b, k), H = Math.PI / 2;
  // forgástest a (x, y, z) talppontra, opcionálisan lapítva; részek-lista (szín, háromszögek) elforgatva (X, majd Y körül) és letéve; kúpos lap-hasáb gyűrűkből [y, fél-szél, fél-mély]
  const lat = (K, p, c, prof, seg, x, y, z, sx, sz) => p.tris(c, shift(sx || sz ? scaled(K.lathe(prof, seg), sx || 1, 1, sz || 1) : K.lathe(prof, seg), x, y, z));
  const place = (p, parts, ax, ay, x, y, z) => { for(const [c, t] of parts) p.tris(c, shift(rotY(rotX(t, ax || 0, 0, 0), ay || 0, 0, 0), x, y, z)); return p; };
  const taper = (K, rings) => K.hull(rings.flatMap(([y, hw, hd]) => [[-hw, y, -hd], [hw, y, -hd], [-hw, y, hd], [hw, y, hd]]));
  const tones6 = P => { const T = tones3(P); return Object.assign({}, T, { silver:mix(T.steel, P.white, 0.5), white:mix(P.cream, P.white, 0.7), grey:mix(P.cream, T.steel, 0.3), blue:P.binBlue, blueLight:mix(P.binBlue, P.white, 0.45),
    orange:mix(P.red, P.orange, 0.2), red:P.red, syrup:mix(P.red, P.soil, 0.15), pasta:T.kraft, foil:mix(P.white, T.steel, 0.12) }); };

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

  function productPair(K, o){
    o = o || {}; const P = pal(K, o), T = tones6(P), id = V[o.id] ? o.id : 'teszta', v = V[id], side = o.side === 'eco' || o.side === 'usual' ? o.side : 'both', m = K.model(), p = pile(K);
    if(side !== 'both'){ v[side](K, p, T); return p.flush(m); }
    const xe = -(v.hw[0] + 0.06), xu = v.hw[1] + 0.06, mid = (xe - v.hw[0] + xu + v.hw[1]) / 2;
    carry(K, p, q => v.eco(K, q, T), t => shift(t, xe - mid, 0, 0)); carry(K, p, q => v.usual(K, q, T), t => shift(t, xu - mid, 0, 0)); return p.flush(m);
  }
  productPair.ids = ['teszta', 'sampon', 'fogapolas', 'szorp', 'szivoszal', 'papir'];
  FM.productPair = productPair;
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
