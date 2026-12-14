// ============================================================
//  F BOLT III. – csomagolásmentes bolt berendezése: kosár- és zsákállvány, üvegcsere-polc, fűszer- és teapolc, kétoldalas szigetek (konyha, fürdő) (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom szomszéd boltjának berendezése (Kristóf jóváhagyott terve, 2026-12-11). Lépték: 1 egység ≈ 1 méter. Y fel, talp y = 0, az eleje (a vevő felőli oldal) +Z.
//  Valódi márkanév, logó, felirat nincs: a címkék és táblák üres színfoltok. Méz-sárga, textúra és kontúr nincs rajta. Tónus: sötét olajfa-barna berendezés, világos fal és padló (≥ 15 L*).
//  A falra tett egységek HÁTLAPJA a z = 0 síkban van, a berendezés +Z felé nyúlik (mint a bulkSilos); a szigetek közepe az origó.
//  basketStand opts: w (1,0). 1,0 × 0,5 × 1,0: fa állvány, tetején két vesszőkosár (hordfüllel) és összehajtott vászonzsákok, alul két nagy kosár zsákokkal – kölcsönzés / visszavitel. Elemszám ~40.
//  jarSwapShelf opts: w (1,2). 1,2 × 0,4 × 0,95: alacsony polc „üvegcsere”: hozd be / vidd el a tiszta befőttesüveget – három szinten vegyes üres üvegek (lekerekített, kis és nagy), alul fa láda, elöl üres cédula-folt. Elemszám ~45.
//  spiceRack opts: w (1,4). 1,4 × 0,22 × 1,9: falipolc – négy szinten sok kis fűszeres üvegcse (paprika, kömény, bors, zöld, fehér), teásdobozok, papírzacskó-tartó, fém kanalak kampón. Elemszám ~70.
//  gondola opts: theme ('kitchen' | 'bath', 'kitchen'), w (2,2), sign (true: kétoldalas krétatábla-jelző a tetején, kis szöveg nélküli piktogrammal: befőttesüveg / fogkefe). 2,2 × 0,8 × 1,1 (a jelzővel 1,31): kétoldalas, alacsony kínáló sziget, két szinten fa tálcákban/ládákban.
//    kitchen = konyha és tárolás: befőttesüvegek, méhviaszos kendők, textilszalvéták (egyik gyűrűben), rozsdamentes kulacsok, ételhordók, zöldséges hálózsákok, fa evőeszköz. bath = fürdőszoba: samponszappanok, szilárd dezodor, bambusz fogkefék pohárban, fogpor üvegben, mosható korongok, biztonsági borotva, fa fésű.
//  Az áttetsző üveg a 'glass:1' szerep. A közös segédek az f-bolt.js-ben (F_MODELS.bolt); ez a fájl bővíti: F_MODELS.bolt.tones3 (színek), .picto (jelző-piktogramok). Betöltési sorrend: 3d/f-modellek.js, f-epulet.js, f-bolt.js UTÁN.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-bolt3.js: előbb a 3d/f-modellek.js töltődjön be');
  if(!FM.bolt && node) require('./f-bolt.js');
  const { pal, shift, up, ico } = FM.shape, B = FM.bolt, { tones, cyl, rotX, rotY, tilt, sack, carry, G, pile } = B;
  const mix = (a, b, k) => F().mix(a, b, k), pr = () => B.prod || (node ? (require('./f-bolt6.js'), B.prod) : null);   // az élethű termékrészletek az f-bolt6.js-ben (hívás pillanatában kérjük)
  const rotZ = (tris, a, px, py) => { const c = Math.cos(a), s = Math.sin(a); return tris.map(t => t.map(q => [q[0] * c - q[1] * s + px, q[0] * s + q[1] * c + py, q[2]])); };
  const scaled = (tris, sx, sy, sz) => tris.map(t => t.map(q => [q[0] * sx, q[1] * sy, q[2] * sz]));

  // színek: a bolt tónusai + a kínálat színei (a wood palettaszín méz-sárga: kosárhoz, kenyérhez a soil + cream keveréke kell)
  const tones3 = P => { const T = tones(P), INK = F().INK, kraft = mix(P.soil, P.cream, 0.55), rose = mix(P.red, P.cream, 0.55), green = mix(P.leaf, P.cream, 0.35), blue = mix(P.binBlue, P.cream, 0.5); void blue; return Object.assign({}, T, {
    wicker:mix(P.soil, P.cream, 0.4), bread:mix(P.soil, P.cream, 0.28), crust:mix(P.soil, INK, 0.1), kraft, board:mix(P.leaf, INK, 0.72), chalk:P.cream, paprika:rose,
    soapGreen:green, soapRose:rose, soapBlue:green, soapBrown:kraft,
    wrapRed:rose, wrapGreen:green, wrapBlue:green, wrapSand:kraft, cumin:kraft, pepper:T.metal, herb:green, salt:P.cream, chili:rose, bottleA:T.metal, bottleB:T.olive, bottleC:T.olive }); };
  // üres színfolt-cédula a polc elején; tálca (alacsony fa keret); nyitott láda
  const tray = (p, c, x0, x1, y, z0, z1, h, wl, lite) => { wl = wl || 0.02; if(lite){ p.box(c, x0, x1, y, y + 0.02, z0, z1); p.box(c, x0, x1, y + 0.02, y + h, z1 - wl, z1); return p; } p.box(c, x0, x1, y, y + 0.02, z0, z1); p.box(c, x0, x1, y + 0.02, y + h, z1 - wl, z1); p.box(c, x0, x1, y + 0.02, y + h, z0, z0 + wl); p.box(c, x0, x0 + wl, y + 0.02, y + h, z0, z1); p.box(c, x1 - wl, x1, y + 0.02, y + h, z0, z1); };
  // fekvő henger a z vagy x tengely mentén (talp: x, y, z a henger középvonalának egyik vége)
  const lie = (K, p, c, r, len, seg, x, y, z, axis) => axis === 'x' ? p.tris(c, shift(rotZ(up(K, r, r, len, seg), -Math.PI / 2, 0, 0), x, y, z)) : p.tris(c, shift(rotX(up(K, r, r, len, seg), Math.PI / 2, 0, 0), x, y, z));
  // döntött vékony hasáb: az alja a (x, y, z) pontban, ax = dőlés X körül (előre), ay = forgatás Y körül
  const lean = (K, p, c, w, h, d, ax, ay, x, y, z) => p.tris(c, shift(rotY(rotX(shift(K.box(w, h, d), 0, h / 2, 0), ax, 0, 0), ay, 0, 0), x, y, z));
  // kis üvegcse: a játékban a 'glass:1' lap elfedné a tartalmat, ezért telt, színes test + (opcionális) fedő
  const vial = (K, p, T, x, y, z, r, h, fill, lid, seg) => { seg = seg || 5; cyl(K, p, fill, r, r, x, y, z, h, seg); if(lid) cyl(K, p, lid, r * 1.06, r * 1.06, x, y + h, z, 0.018, seg); };
  
  // ---- jelző-piktogram (a krétatáblán, szöveg nélkül): a (cx, cy) középpont, z a tábla síkja, s = méret (1 ≈ 0,5 m), sg = +1 elöl / −1 hátul ----
  function picto(K, p, T, kind, cx, cy, z, s, sg){
    const c = T.chalk, e = 0.012 * sg, S = (w, h) => [w * s, h * s];
    const bx = (x, y, w, h, col) => p.box(col || c, cx + (x - w / 2) * s * sg, cx + (x + w / 2) * s * sg, cy + (y - h / 2) * s, cy + (y + h / 2) * s, z, z + e);
    const flat = (tris, col) => { const t = tris.map(q => q.map(v => [cx + v[0] * s * sg, cy + v[1] * s, z + (v[2] > 0 ? e : 0)])); p.tris(col || c, t); };
    if(kind === 'wheat'){ bx(0, -0.02, 0.03, 0.5); for(const k of [0, 1, 2]) for(const sd of [-1, 1]) flat(rotZ(K.box(0.06, 0.15, 0.012), sd * -0.5, sd * 0.07, 0.1 + k * 0.12), c); flat(shift(K.box(0.06, 0.13, 0.012), 0, 0.3, 0), c); }
    else if(kind === 'drop'){ flat(shift(ico(K, 0.15, 0).map(t => t.map(q => [q[0], q[1], q[2] > 0 ? 0.012 : 0])), 0, -0.1, 0), c); flat(rotZ(up(K, 0.0, 0.1, 0.28, 6).map(t => t.map(q => [q[0], q[1], q[2] * 0.1])), 0, 0, 0).map(t => t.map(q => [q[0], q[1] + 0.08, q[2] > 0 ? 0.012 : 0])), c); }
    else if(kind === 'toothbrush'){ flat(rotZ(K.box(0.05, 0.46, 0.012), -0.45, 0, 0), c); flat(shift(rotZ(K.box(0.1, 0.12, 0.012), -0.45, 0, 0), 0.1, 0.19, 0), c); }
    else if(kind === 'jar'){ flat(shift(K.box(0.26, 0.3, 0.012), 0, -0.04, 0), c); flat(shift(K.box(0.3, 0.06, 0.012), 0, 0.17, 0), c); flat(shift(K.box(0.2, 0.05, 0.012), 0, 0.11, 0), T.board); }
    else if(kind === 'gift'){ flat(shift(K.box(0.34, 0.24, 0.012), 0, -0.07, 0), c); flat(shift(K.box(0.38, 0.07, 0.012), 0, 0.1, 0), c); for(const [x, y, ww, hh] of [[0, 0.0, 0.05, 0.42]]) p.tris(T.board, shift(K.box(ww * s, hh * s, 0.012), cx, cy + y * s, 0).map(t => t.map(q => [q[0], q[1], z + e * 1.8 * (q[2] > 0 ? 1 : 0.2)])));
      for(const sd of [-1, 1]) flat(rotZ(K.box(0.05, 0.14, 0.012), sd * 0.9, sd * 0.07, 0.2), c); }
    else if(kind === 'bolt'){ const poly = pts => flat(K.hull(pts.flatMap(([x, y]) => [[x, y, 0], [x, y, 1]])), c);   // villám (energia): három síkidom, letört élekkel
      poly([[0.0, 0.32], [0.15, 0.32], [0.03, 0.01], [-0.12, 0.01]]); poly([[-0.17, 0.03], [0.13, 0.03], [0.13, -0.03], [-0.17, -0.03]]); poly([[-0.04, 0.0], [0.14, 0.0], [-0.07, -0.34]]); }
    else if(kind === 'bread'){ flat(scaled(ico(K, 0.22, 1), 1.25, 0.8, 0.06), c); for(const x of [-0.12, 0, 0.12]) flat(rotZ(K.box(0.025, 0.14, 0.012), 0.5, x, 0.05).map(t => t.map(q => [q[0], q[1], q[2] + 0.004])), T.board); }
    return p;
  }
  Object.assign(B, { tones3, picto, tray, lie, lean, vial, rotZ, scaled });

  // ================= KOSÁR- ÉS ZSÁKÁLLVÁNY =================
  function basketStand(K, o){
    o = o || {}; const P = pal(K, o), T = tones3(P), w = o.w || 1.0, hw = w / 2, D = 0.5, hd = D / 2, m = K.model(), p = pile(K), yt = 0.7;
    for(const x of [-1, 1]) for(const z of [-1, 1]) p.box(T.timber, x * (hw - 0.04) - 0.03, x * (hw - 0.04) + 0.03, 0, yt, z * (hd - 0.04) - 0.03, z * (hd - 0.04) + 0.03);   // négy láb
    p.box(T.timber, -hw, hw, yt, yt + 0.04, -hd, hd); p.box(T.timber, -hw + 0.05, hw - 0.05, 0.2, 0.24, -hd + 0.03, hd - 0.03);                                          // felső lap, alsó polc
    const basket = (x, y, z, r, h, handle) => { cyl(K, p, T.wicker, r * 0.86, r, x, y, z, h, 8); cyl(K, p, T.timberLight, r * 1.03, r * 1.03, x, y + h, z, 0.025, 8);       // kosár + perem
      if(handle){ p.box(T.timberLight, x - r * 0.9, x - r * 0.9 + 0.02, y + h, y + h + 0.22, z - 0.01, z + 0.01); p.box(T.timberLight, x + r * 0.9 - 0.02, x + r * 0.9, y + h, y + h + 0.22, z - 0.01, z + 0.01); p.box(T.timberLight, x - r * 0.9, x + r * 0.9, y + h + 0.22, y + h + 0.245, z - 0.01, z + 0.01); } };
    basket(-0.27, yt + 0.04, 0.0, 0.17, 0.2, true); basket(0.0, yt + 0.04, 0.0, 0.17, 0.2, true);                                                                         // két hordfüles vesszőkosár
    for(let i = 0; i < 4; i++) p.box(i % 2 ? T.kraft : T.cream, 0.2 - i * 0.004, 0.46 + i * 0.004, yt + 0.04 + i * 0.035, yt + 0.075 + i * 0.035, -0.14, 0.14);              // összehajtott vászonzsákok
    basket(-0.2, 0.24, 0.0, 0.2, 0.24, false); basket(0.22, 0.24, 0.0, 0.2, 0.24, false);                                                                                    // alsó nagy kosarak
    sack(K, p, T.cream, -0.2, 0.3, 0.02, 0.1, 0.34); sack(K, p, T.kraft, 0.22, 0.3, 0.0, 0.1, 0.3); sack(K, p, T.cream, 0.3, 0.3, 0.1, 0.07, 0.22);                                // belelógó zsákok
    return p.flush(m);
  }

  // ================= ÜVEGCSERE-POLC =================
  function jarSwapShelf(K, o){
    o = o || {}; const P = pal(K, o), T = tones3(P), w = o.w || 1.2, hw = w / 2, d = 0.4, hd = d / 2, m = K.model(), p = pile(K), ys = [0.12, 0.5, 0.88];
    for(const x of [-1, 1]) for(const z of [-1, 1]) p.box(T.timber, x * (hw - 0.03) - 0.03, x * (hw - 0.03) + 0.03, 0, ys[2], z * (hd - 0.03) - 0.03, z * (hd - 0.03) + 0.03);   // négy oszlop
    for(const y of ys) p.box(T.timber, -hw, hw, y, y + 0.04, -hd, hd);
    p.box(T.timberLight, -hw + 0.06, hw - 0.06, 0.16, ys[2] - 0.01, -hd + 0.0, -hd + 0.02);                                                                                              // hátlap
    p.box(T.cream, -0.12, 0.12, 0.54, 0.66, hd + 0.004, hd + 0.02);                                                                                                                  // üres cédula-folt a középső deszka elején (a polc nem a játék kiemelése: tilos méz)
    const rows = [[0.16, [0.12, 0.16, 0.1, 0.18, 0.12], [-0.46, -0.3, -0.12, 0.08, 0.3]], [0.54, [0.16, 0.2, 0.13, 0.2, 0.14, 0.17], [-0.5, -0.34, -0.17, 0.0, 0.17, 0.4]], [0.92, [0.14, 0.2, 0.12, 0.17, 0.2], [-0.45, -0.28, -0.1, 0.1, 0.32]]];
    rows.forEach(([y, hs, xs], r) => xs.forEach((x, i) => { const rr = 0.045 + (i % 3) * 0.012, lid = (i + r) % 3 === 0 ? [T.olive, T.metal, T.cream][(i + r) % 3 + 0] : false; cyl(K, p, G, rr * 1.04, rr * 1.04, x * w / 1.2, y, (i % 2 - 0.5) * 0.08, hs[i], 5); if(lid) cyl(K, p, lid, rr * 1.06, rr * 1.06, x * w / 1.2, y + hs[i], (i % 2 - 0.5) * 0.08, 0.02, 5); }));
    tray(p, T.wicker, hw - 0.46, hw - 0.1, 0.0, -0.12, 0.12, 0.1, 0.015);                                                                                                          // alul: láda a hozott üvegeknek
    for(let i = 0; i < 4; i++) cyl(K, p, G, 0.05, 0.05, hw - 0.34 + (i % 2) * 0.14, 0.02, (i < 2 ? -0.05 : 0.07), 0.2 - (i % 3) * 0.02, 5);
    return p.flush(m);
  }

  // ================= FŰSZER- ÉS TEAPOLC =================
  function spiceRack(K, o){
    o = o || {}; const P = pal(K, o), T = tones3(P), w = o.w || 1.4, hw = w / 2, d = 0.22, h = 1.9, m = K.model(), p = pile(K), ys = [0.1, 0.62, 1.05, 1.45, 1.82];
    p.box(T.wicker, -hw + 0.04, hw - 0.04, 0.13, h - 0.0, 0, 0.025); for(const x of [-1, 1]) p.box(T.timber, x * hw - (x > 0 ? 0.04 : 0), x * hw + (x < 0 ? 0.04 : 0), 0, h, 0, d);                  // hátlap + két oldal
    for(const y of ys) p.box(T.timber, -hw + 0.04, hw - 0.04, y, y + 0.03, 0.025, d);
    for(const y of ys.slice(1, 4)) p.box(T.timber, -hw + 0.04, hw - 0.04, y + 0.03, y + 0.07, d - 0.025, d);                                                                       // elülső peremléc
    const spices = [T.paprika, T.cumin, T.pepper, T.herb, T.salt, T.chili, T.cumin, T.herb, T.paprika, T.pepper];
    const n1 = 9; for(let i = 0; i < n1; i++){ const x = -hw + 0.14 + i * ((w - 0.28) / (n1 - 1)); vial(K, p, T, x, ys[3] + 0.03, 0.12, 0.034, 0.085, spices[i], i % 2 ? T.timber : T.metal); }   // legfelső: fűszerek (sor)
    for(let i = 0; i < 7; i++){ const x = -hw + 0.16 + i * ((w - 0.32) / 6); vial(K, p, T, x, ys[2] + 0.03, 0.06, 0.03, 0.075, spices[i + 2], T.timber); }                              // hátsó sor
    for(let i = 0; i < 6; i++){ const x = -hw + 0.19 + i * ((w - 0.38) / 5), c = [T.herb, T.cream, T.metal, T.herb, T.cream, T.metal][i]; cyl(K, p, c, 0.05, 0.05, x, ys[2] + 0.03, 0.14, 0.12, 6); cyl(K, p, T.timber, 0.054, 0.054, x, ys[2] + 0.15, 0.14, 0.02, 6); }   // teásdobozok
    for(let i = 0; i < 4; i++){ const x = -hw + 0.2 + i * 0.25; p.box(T.kraft, x - 0.08, x + 0.08, ys[1] + 0.03, ys[1] + 0.27 - (i % 2) * 0.03, 0.06, 0.1); tilt(K, p, T.kraft, 0.16, 0.2, 0.012, -0.12, x, ys[1] + 0.15, 0.17); }   // papírzacskó-tartó: hátul zacskók, elöl a lap
    p.box(T.metal, -hw + 0.12, -0.05, 0.98, 1.0, 0.03, 0.06);                                                                                                                         // a kampósor a negyedik szint alatt
    for(let i = 0; i < 4; i++){ const x = -hw + 0.18 + i * 0.1; p.box(T.metal, x - 0.006, x + 0.006, 0.84, 0.98, 0.04, 0.052); cyl(K, p, T.metal, 0.026, 0.026, x, 0.8, 0.046, 0.04, 5); }          // kanalak kampón
    for(const [x, c] of [[0.2, T.cream], [0.5, T.kraft]]) sack(K, p, c, x, ys[0] + 0.03, 0.1, 0.1, 0.3);                                                                              // alul zsákok
    tray(p, T.wicker, -hw + 0.1, -hw + 0.55, ys[0] + 0.03, 0.03, d - 0.02, 0.1, 0.015); for(let i = 0; i < 3; i++) vial(K, p, T, -hw + 0.2 + i * 0.13, ys[0] + 0.05, 0.12, 0.04, 0.09, spices[i + 3], T.timber);
    return p.flush(m);
  }

  // ================= KÍNÁLÓ SZIGET (konyha / fürdő) =================
  function gondola(K, o){
    o = o || {}; const P = pal(K, o), T = tones3(P), theme = o.theme === 'bath' ? 'bath' : 'kitchen', w = o.w || 2.2, hw = w / 2, d = 0.8, hd = d / 2, m = K.model(), p = pile(K), yL = 0.34, yU = 0.74;
    for(const x of [-1, 1]) p.box(T.timber, x * hw - (x > 0 ? 0.05 : 0), x * hw + (x < 0 ? 0.05 : 0), 0, 1.0, -hd, hd);                                                            // két végpanel
    p.box(T.timber, -hw, hw, 0.0, 0.3, -hd + 0.03, hd - 0.03); p.box(T.timberLight, -hw + 0.05, hw - 0.05, 0.1, 0.12, hd - 0.03, hd - 0.015); p.box(T.timberLight, -hw + 0.05, hw - 0.05, 0.1, 0.12, -hd + 0.015, -hd + 0.03);   // zárt talprész + lábazat-léc
    p.box(T.timber, -hw, hw, yL - 0.04, yL, -hd, hd); p.box(T.timber, -hw, hw, yU - 0.04, yU, -hd, hd); p.box(T.timber, -hw, hw, 0.3, yU - 0.04, -0.02, 0.02);                    // alsó és felső kínálólap, középső gerinc
    p.box(T.timberLight, -hw, hw, yU - 0.04, yU - 0.02, hd, hd + 0.012); p.box(T.timberLight, -hw, hw, yU - 0.04, yU - 0.02, -hd - 0.012, -hd);
    const slot = i => -hw + 0.52 + i * 0.4 + 0.0, X0 = -hw + 0.08;                                                                                                                   // négy-négy fél tálca / láda oldalanként
    const side = q => { const yLs = yL + 0.02;                                                                                                                                // az egyik oldal áruja (z > 0); a másik oldalt ugyanez, fordítva
      const tw = (w - 0.2) / 3;
      for(let i = 0; i < 3; i++){ const x0 = -hw + 0.1 + i * tw + 0.02, x1 = x0 + tw - 0.04; tray(q, T.timberLight, x0, x1, yU, 0.04, hd - 0.03, 0.05, 0.015, true); }                // három tálca fent
      for(let i = 0; i < 4; i++){ const x0 = -hw + 0.1 + i * ((w - 0.2) / 4) + 0.015, x1 = x0 + (w - 0.2) / 4 - 0.03; tray(q, T.timberLight, x0, x1, yL, 0.04, hd - 0.03, 0.06, 0.015, true); }   // négy láda lent
      const tx = i => -hw + 0.1 + i * tw + tw / 2, lx = i => -hw + 0.1 + i * ((w - 0.2) / 4) + (w - 0.2) / 8;
      const net = (c, x, y, z, r, h) => cyl(K, q, c, r * 0.55, r, x, y, z, h, 5);                                                                                            // zsák / háló: egyszerű kúpos test
      if(theme === 'kitchen'){
        for(let k = 0; k < 4; k++) lie(K, q, [T.wrapRed, T.wrapGreen, T.wrapBlue, T.wrapSand][k], 0.024, 0.28, 5, tx(0) - 0.14, yU + 0.04 + (k > 1 ? 0.045 : 0), 0.1 + (k % 2) * 0.1, 'x');   // méhviaszos kendők tekercsben
        for(let k = 0; k < 3; k++) net(k % 2 ? T.cream : T.cream, tx(1) - 0.12 + k * 0.12, yU + 0.04, 0.14 + (k % 2) * 0.08, 0.06, 0.2);                                               // zöldséges hálózsákok
        cyl(K, q, G, 0.05, 0.05, tx(2) - 0.1, yU + 0.04, 0.12, 0.15, 5); for(let k = 0; k < 4; k++) lean(K, q, T.timberLight, 0.016, 0.22, 0.008, 0.12 * (k - 1.5) / 2, 0.5 * (k - 1.5), tx(2) - 0.1, yU + 0.05, 0.12);   // fa evőeszköz a pohárban
        q.box(T.timberLight, tx(2) + 0.04, tx(2) + 0.065, yU + 0.04, yU + 0.05, 0.06, 0.26); q.box(T.timberLight, tx(2) + 0.09, tx(2) + 0.115, yU + 0.04, yU + 0.05, 0.06, 0.26);  // fekvő fakanalak
        for(let k = 0; k < 3; k++) q.box([T.cream, T.wrapGreen, T.wrapRed][k], tx(2) + 0.17 + k * 0.004, tx(2) + 0.29 + k * 0.004, yU + 0.04 + k * 0.012, yU + 0.052 + k * 0.012, 0.12, 0.22);   // összehajtott textilszalvéták (a termékkártya horgonya: szalveta)
        lie(K, q, T.cream, 0.016, 0.1, 6, tx(2) + 0.17, yU + 0.056, 0.29, 'x'); lie(K, q, T.olive, 0.02, 0.022, 6, tx(2) + 0.21, yU + 0.056, 0.29, 'x');   // feltekert szalvéta szalvétagyűrűben
        for(const [k, r, hh] of [[0, 0.07, 0.24], [1, 0.055, 0.19]]) cyl(K, q, G, r * 1.04, r * 1.04, lx(0) - 0.08 + k * 0.15, yLs, 0.2, hh, 5);                                           // üres befőttesüvegek
        cyl(K, q, T.olive, 0.075, 0.075, lx(0) - 0.08, yLs + 0.24, 0.2, 0.02, 5);
        for(let k = 0; k < 3; k++){ const c = [T.bottleA, T.bottleB, T.bottleC][k], x = lx(1) - 0.1 + k * 0.1, z = 0.18 + (k % 2) * 0.05; cyl(K, q, c, 0.036, 0.036, x, yLs, z, 0.26, 5); cyl(K, q, T.metal, 0.03, 0.03, x, yLs + 0.26, z, 0.03, 5); }   // kulacsok
        const lb = (x, z) => { q.box(T.metal, x - 0.08, x + 0.08, yLs, yLs + 0.07, z - 0.08, z + 0.08); q.box(T.cream, x - 0.075, x + 0.075, yLs + 0.07, yLs + 0.095, z - 0.075, z + 0.075); q.box(T.metal, x - 0.08, x + 0.08, yLs + 0.095, yLs + 0.165, z - 0.08, z + 0.08); q.box(T.olive, x - 0.07, x + 0.07, yLs + 0.165, yLs + 0.19, z - 0.07, z + 0.07); };
        lb(lx(2), 0.17); cyl(K, q, T.metal, 0.07, 0.07, lx(3) - 0.07, yLs, 0.15, 0.14, 5); cyl(K, q, T.olive, 0.075, 0.075, lx(3) - 0.07, yLs + 0.14, 0.15, 0.03, 5); cyl(K, q, G, 0.05, 0.05, lx(3) + 0.1, yLs, 0.2, 0.2, 5);   // ételhordók
      } else {
        q.tris(T.metal, shift(K.lathe([[0, yU + 0.04], [0.042, yU + 0.04], [0.042, yU + 0.068], [0.037, yU + 0.068], [0.037, yU + 0.046], [0, yU + 0.046]], 5), tx(0) - 0.07, 0, 0.12));   // samponszappan: nyitott fémtégely, benne ovális szappan, papírcímke-csík; mellette két szappan egymáson
        pr().bar(K, q, T.soapGreen, tx(0) - 0.07, yU + 0.046, 0.12, 0.5); q.box(T.cream, tx(0) - 0.078, tx(0) - 0.062, yU + 0.0685, yU + 0.0715, 0.1, 0.14);
        pr().bar(K, q, T.soapRose, tx(0) + 0.07, yU + 0.04, 0.12, 0.2); pr().bar(K, q, T.soapBrown, tx(0) + 0.07, yU + 0.067, 0.125, -0.3);
        for(let k = 0; k < 3; k++){ const x = tx(1) - 0.1 + k * 0.07; cyl(K, q, k % 2 ? T.olive : T.cream, 0.023, 0.023, x, yU + 0.04, 0.2, 0.1, 5); cyl(K, q, T.metal, 0.025, 0.025, x, yU + 0.14, 0.2, 0.03, 5); }   // szilárd dezodorok
        cyl(K, q, G, 0.05, 0.05, tx(2) - 0.12, yU + 0.04, 0.13, 0.12, 6);                                                                                                  // pohár bambusz fogkefékkel (19 cm: nyél, fej, sörte-tömb)
        for(let k = 0; k < 3; k++) pr().brush(K, q, T.timberLight, [T.olive, T.soapBlue, T.soapRose][k], -0.1 + 0.1 * k, 1.1 + k * 2.1, tx(2) - 0.12 + (k - 1) * 0.012, yU + 0.046, 0.13);
        cyl(K, q, T.cream, 0.05, 0.05, tx(2) + 0.1, yU + 0.04, 0.2, 0.05, 6);                                                                                                           // mosható korongok kupacban
        for(let k = 0; k < 2; k++) vial(K, q, T, lx(0) - 0.08 + k * 0.14, yLs, 0.2, 0.04, 0.12, k ? T.salt : T.cream, [T.timber, T.olive][k], 5);                                         // fogpor üvegben
        q.box(T.timber, lx(1) - 0.16, lx(1) + 0.16, yLs, yLs + 0.04, 0.14, 0.22); for(let k = 0; k < 3; k++){ const x = lx(1) - 0.1 + k * 0.1; q.box(T.metal, x - 0.007, x + 0.007, yLs + 0.04, yLs + 0.15, 0.17, 0.187); q.box(T.metal, x - 0.025, x + 0.025, yLs + 0.15, yLs + 0.165, 0.15, 0.2); }   // biztonsági borotvák
        q.box(T.timberLight, lx(2) - 0.07, lx(2) + 0.07, yLs, yLs + 0.014, 0.08, 0.24); for(let k = 0; k < 4; k++) q.box(T.timberLight, lx(2) - 0.065 + k * 0.04, lx(2) - 0.045 + k * 0.04, yLs + 0.014, yLs + 0.05, 0.08, 0.1);   // fa fésű (fogakkal)
        for(let r = 0; r < 3; r++) q.box([T.soapBlue, T.soapBrown, T.soapGreen][r], lx(3) - 0.17, lx(3) + 0.1, yLs + r * 0.05, yLs + 0.045 + r * 0.05, 0.1, 0.18);                       // szappanrakás
      }
    };
    carry(K, p, side, t => t);            // z > 0 oldal
    carry(K, p, side, t => rotY(t, Math.PI, 0, 0));   // z < 0 oldal
    if(o.sign !== false){ const sy = 1.0;                                                                                                                                            // krétatábla-jelző a gerincen: két oldalán üres tábla + piktogram
      p.box(T.timber, -0.23, -0.2, sy, sy + 0.28, -0.025, 0.025); p.box(T.timber, 0.2, 0.23, sy, sy + 0.28, -0.025, 0.025); p.box(T.timber, -0.23, 0.23, sy + 0.28, sy + 0.31, -0.025, 0.025);
      p.box(T.board, -0.2, 0.2, sy + 0.04, sy + 0.28, -0.015, 0.015); 
      for(const sg of [1, -1]) picto(K, p, T, theme === 'bath' ? 'toothbrush' : 'jar', 0, sy + 0.16, 0.015 * sg, 0.24, sg); }
    return p.flush(m);
  }

  Object.assign(FM, { basketStand, jarSwapShelf, spiceRack, gondola });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
