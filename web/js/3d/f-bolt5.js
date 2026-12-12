// ============================================================
//  F BOLT V. – csomagolásmentes bolt berendezése III.: kimérő hordók (liszt, dara, tészta, só–cukor), folyékony kimérő falipolc (magkrém, szörp), ajándéksarok (gyertya, könyv, utalvány), kiegészítő sziget (arc- és testápolás, intimhigiénia, szívószál és tárolótasak, papír) (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom szomszéd boltjának hiányzó 13 termékkategóriája (Kristóf döntése, 2026-12-11: „Fotós kártya, 3D marad”: a 3D low-poly makett, a fotó később a kártyára kerül). Lépték: 1 egység ≈ 1 méter. Y fel, talp y = 0, az eleje (a vevő felőli oldal) +Z.
//  A falra tett egységek HÁTLAPJA a z = 0 síkban van, a berendezés +Z felé nyúlik (mint a bulkSilos). A sziget közepe az origó. Valódi márkanév, logó, felirat nincs: a címkék üres színfoltok. Méz-sárga, textúra, kontúr nincs. Az áttetsző üveg a 'glass:1' szerep.
//  flourBins opts: n (4, 3–5). n × 0,6 széles × 0,44 mély × ~0,9 magas: a silósor ALÁ (a falhoz) tehető, a tálca-polc alatt marad (a teteje y < 0,95). Nyitott fa hordók: 1. liszt (fehér kúp, fa kimérő-lapát), 2. dara (kerek, drapp kupac, lapát), 3. tészta (penne-csövek, masni-tészta, a hordóból kiálló spagetti), 4. só (szürke) és cukor (fehér) egy osztott hordóban, kockacukor-piramissal. Elemszám ~35.
//  liquidShelf opts: w (1,3). 1,3 × 0,4 × 1,6: falipolc – fent pumpás magkrém-üvegek (mogyoró, csokis-mogyoró, mandula, tahini), középen szörpös palackok és két üveg szörp-adagoló csappal, lent két fekvő hordó csappal és üres csatos üvegek. Elemszám ~35.
//  giftShelf opts: w (1,1). 1,1 × 0,35 × 1,5: falipolc – fent gyertyák (üvegben, henger, szál, bádogdobozban; kanóc, láng nincs), középen könyvek (gerincek üres színfoltok, egy fekvő kupac), lent ajándékutalvány-kártyák kosárban, boríték és masnis ajándékdobozok. Elemszám ~50.
//  homeIsland opts: w (1,5), sign (false). 1,5 × 0,8 × 1,0: kétoldalas sziget. Egyik oldal: arc- és testápolás (krémes üvegek, bádogdoboz, cseppentős olajok, pumpás testápoló, bambusz kefe) + intimhigiénia (menstruációs kelyhek kis zsákban, mosható betét hajtogatva kosárban); másik oldal: fém és bambusz szívószál üvegben, szilikon tárolótasakok + újrahasznosított papír (WC-papír piramisban, zsebkendő-doboz, papírtörlő, nagy kraft csomagok). Elemszám ~60.
//  Közös segédek: f-bolt.js, f-bolt3.js (F_MODELS.bolt). Betöltési sorrend: 3d/f-modellek.js, f-epulet.js, f-bolt.js, f-bolt3.js UTÁN (az f-bolt4 után). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-bolt5.js: előbb a 3d/f-modellek.js töltődjön be');
  if(!(FM.bolt && FM.bolt.tones3) && node) require('./f-bolt3.js');
  const { pal, shift, up, ico, rng, block } = FM.shape, B = FM.bolt, { cyl, tilt, sack, jar, G, pile, tones3, tray, lie, lean, vial, picto, scaled, rotX, rotY, rotZ, carry } = B;
  const mix = (a, b, k) => F().mix(a, b, k), pr = () => B.prod || (node ? (require('./f-bolt6.js'), B.prod) : null);   // az élethű termékrészletek az f-bolt6.js-ben (hívás pillanatában kérjük)

  // a kínálat új színei (a bolt tónusaiból; méz-sárga nincs)
  const tones5 = P => { const T = tones3(P); return Object.assign({}, T, {
    flour:mix(P.cream, P.white, 0.8), grits:T.nut, pasta:T.kraft, salt:T.steel, sugar:mix(P.cream, P.white, 0.8),
    rose:T.paprika, sage:T.soapGreen, sky:mix(P.binBlue, P.cream, 0.55), tin:T.metal, dark:T.board, paper:T.rice, kraftDark:T.kraft,
    red:mix(P.red, P.soil, 0.15), orange:mix(P.orange, P.soil, 0.12), green:T.soapGreen }); };
  const blob = (K, p, c, r, sx, sy, sz, x, y, z, d) => p.tris(c, shift(scaled(ico(K, r, d == null ? 1 : d), sx, sy, sz), x, y, z));          // lapított gömb: kupac, tuft
  const label = (p, T, x, y, z, w, h) => p.box(T.cream, x - w / 2, x + w / 2, y, y + h, z, z + 0.012);                                              // üres címke-folt

  // ================= KIMÉRŐ HORDÓK =================
  function flourBins(K, o){
    o = o || {}; const P = pal(K, o), T = tones5(P), R = rng(o.seed || 5), n = Math.max(3, Math.min(5, Math.round(o.n || 4))), bw = 0.6, hw = 0.28, y0 = 0.08, hh = 0.44, D = 0.44, m = K.model(), p = pile(K), top = y0 + 0.02 + hh;
    for(let i = 0; i < n; i++){ const x = (i - (n - 1) / 2) * bw, z = D / 2;
      p.box(T.plinth, x - hw + 0.03, x + hw - 0.03, 0, y0, 0.03, D - 0.03);                                                                        // lábazat
      p.box(T.timber, x - hw, x + hw, y0, y0 + 0.02, 0, D); p.box(T.timber, x - hw, x + hw, y0 + 0.02, top, 0, 0.03); for(const sx of [-1, 1]) p.box(T.timber, sx > 0 ? x + hw - 0.03 : x - hw, sx > 0 ? x + hw : x - hw + 0.03, y0 + 0.02, top, 0.03, D);
      p.box(T.timber, x - hw, x + hw, y0 + 0.02, y0 + 0.2, D - 0.03, D);                                                                              // nyitott fa hordó: alacsony előlap, hogy a tartalom látsszon
      label(p, T, x, y0 + 0.06, D + 0.003, 0.2, 0.09);   // peremléc elöl + üres címke
      const fy = top - 0.06;
      if(i === 0){                                                                                                                                  // liszt: fehér kúp
        p.box(T.flour, x - hw + 0.03, x + hw - 0.03, y0 + 0.02, fy, 0.03, D - 0.03); p.tris(T.flour, shift(up(K, 0.0, 0.2, 0.17, 8), x, fy, z - 0.01));
        lean(K, p, T.timberLight, 0.03, 0.26, 0.012, 0.95, 0, x + 0.17, fy - 0.02, z + 0.08); p.box(T.timberLight, x + 0.13, x + 0.21, fy + 0.18, fy + 0.2, z + 0.14, z + 0.26); }
      else if(i === 1){                                                                                                                             // dara: kerek, drapp kupac, szemcsékkel
        p.box(T.grits, x - hw + 0.03, x + hw - 0.03, y0 + 0.02, fy, 0.03, D - 0.03); blob(K, p, T.grits, 0.21, 1, 0.42, 0.9, x, fy, z - 0.02, 1);
        for(let k = 0; k < 6; k++) blob(K, p, T.grits, 0.022, 1, 0.8, 1, x - 0.16 + R() * 0.32, fy + 0.07 + R() * 0.03, z - 0.14 + R() * 0.24, 0);
        lean(K, p, T.timberLight, 0.03, 0.24, 0.012, 0.95, 0, x - 0.17, fy - 0.02, z + 0.08); p.box(T.timberLight, x - 0.21, x - 0.13, fy + 0.16, fy + 0.18, z + 0.14, z + 0.25); }
      else if(i === 2){                                                                                                                             // tészta: kupac, rajta penne (ferdén vágott cső) és fusilli (csavart), kiálló spagetti, masni-tészta, kimérő-lapát
        const PR = pr(), my = fy - 0.07, hgt = (dx, dz) => 0.088 * Math.sqrt(Math.max(0, 1 - (dx / 0.2415) ** 2 - (dz / 0.1995) ** 2));
        p.box(T.grits, x - hw + 0.03, x + hw - 0.03, y0 + 0.02, my, 0.03, D - 0.03); blob(K, p, T.grits, 0.21, 1.15, 0.42, 0.95, x, my, z - 0.02, 1);
        for(let k = 0; k < 26; k++){ const a = R() * 6.28, rr = Math.sqrt(R()) * 0.19, dx = Math.cos(a) * rr, dz = Math.sin(a) * rr * 0.85; PR.penne(K, p, T.pasta, x + dx, my + hgt(dx, dz) + 0.004, z - 0.02 + dz, (R() - 0.5) * 0.5, R() * 3.1); }
        for(let k = 0; k < 5; k++){ const dx = 0.05 + k * 0.032, dz = ((k * 5) % 3 - 1) * 0.06; PR.fusilli(K, p, T.pasta, x + dx - 0.02, my + hgt(dx, dz) + 0.006, z - 0.02 + dz, 0, R() * 3.1); }
        for(const [dx, dz] of [[-0.1, 0.34], [0.12, 0.3], [0.02, 0.38]]){ const bx = x + dx; p.box(T.pasta, bx - 0.035, bx + 0.035, fy + 0.0, fy + 0.02, dz - 0.025, dz + 0.025); p.box(T.pasta, bx - 0.012, bx + 0.012, fy + 0.0, fy + 0.03, dz - 0.03, dz + 0.03); }   // masni (farfalle)
        for(let k = 0; k < 7; k++) lean(K, p, T.pasta, 0.006, 0.46, 0.006, (R() - 0.5) * 0.18, (R() - 0.5) * 2, x - 0.17 + k * 0.05, my - 0.01, 0.1 + R() * 0.12);   // spagetti (a hordóból kiálló szálak)
        lean(K, p, T.timberLight, 0.03, 0.26, 0.012, 0.95, 0, x + 0.17, fy - 0.04, z + 0.08); p.box(T.timberLight, x + 0.13, x + 0.21, fy + 0.16, fy + 0.18, z + 0.14, z + 0.26); }   // kimérő-lapát
      else {                                                                                                                                        // só (bal) és cukor (jobb) egy osztott hordóban
        p.box(T.timberLight, x - 0.012, x + 0.012, y0 + 0.02, top, 0.03, D - 0.03);
        p.box(T.salt, x - hw + 0.03, x - 0.012, y0 + 0.02, fy, 0.03, D - 0.03); blob(K, p, T.salt, 0.13, 1, 0.5, 1, x - 0.14, fy, z - 0.03, 1);
        p.box(T.sugar, x + 0.012, x + hw - 0.03, y0 + 0.02, fy, 0.03, D - 0.03); blob(K, p, T.sugar, 0.13, 1, 0.5, 1, x + 0.14, fy, z - 0.1, 1);
        for(let r = 0; r < 3; r++) for(let c = 0; c < 3 - r; c++) p.box(T.sugar, x + 0.07 + c * 0.05 + r * 0.025, x + 0.115 + c * 0.05 + r * 0.025, fy + 0.04 + r * 0.045, fy + 0.085 + r * 0.045, z + 0.05, z + 0.095);   // kockacukor-piramis
      }
    }
    return p.flush(m);
  }

  // ================= FOLYÉKONY KIMÉRŐ FALIPOLC =================
  function liquidShelf(K, o){
    o = o || {}; const P = pal(K, o), T = tones5(P), w = o.w || 1.3, hw = w / 2, d = 0.4, h = 1.6, m = K.model(), p = pile(K), ys = [0.1, 0.62, 1.1];
    p.box(T.wicker, -hw + 0.04, hw - 0.04, 0.1, h - 0.04, 0, 0.025); for(const x of [-1, 1]) p.box(T.timber, x * hw - (x > 0 ? 0.04 : 0), x * hw + (x < 0 ? 0.04 : 0), 0, h, 0, d);
    for(const y of ys) p.box(T.timber, -hw + 0.04, hw - 0.04, y, y + 0.04, 0.025, d); p.box(T.timber, -hw + 0.04, hw - 0.04, h - 0.04, h, 0, d);
    // fent: pumpás magkrém-üvegek
    const yt = ys[2] + 0.04, nut = [T.nut, T.coffee, T.kraft, T.cream];
    for(let i = 0; i < 4; i++){ const x = -hw + 0.2 + i * 0.28, z = 0.2;
      jar(K, p, T, x, yt, z, 0.075, 0.18, nut[i], 6, false); cyl(K, p, T.metal, 0.07, 0.07, x, yt + 0.18, z, 0.025, 6);                           // üveg + pumpa-gallér
      cyl(K, p, T.metal, 0.013, 0.013, x, yt + 0.205, z, 0.06, 5); p.box(T.metal, x - 0.014, x + 0.014, yt + 0.25, yt + 0.272, z, z + 0.09); label(p, T, x, yt + 0.035, z + 0.062, 0.07, 0.07); }   // pumpa-szár, kifolyó, címke
    p.box(T.timberLight, hw - 0.2, hw - 0.06, yt, yt + 0.02, 0.1, 0.3); for(const dx of [0.04, 0.09]) lie(K, p, T.timberLight, 0.007, 0.16, 4, hw - 0.19 + dx, yt + 0.03, 0.2, 'z');   // kis tálka két fa kenővel
    // középen: szörpös palackok + két szörp-adagoló csappal
    const ym = ys[1] + 0.04, syr = [T.red, T.orange, T.green, T.paprika, T.red];
    for(let i = 0; i < 5; i++) pr().bottle(K, p, T, -hw + 0.12 + i * 0.1, ym, 0.15 + (i % 2) * 0.06, 0.036, 0.25 + (i % 3) * 0.015, syr[i], T.metal, 5);   // szörpös üvegek: szörp-szint, áttetsző váll és nyak, kupak, üres címkesáv
    for(const [x, c] of [[0.24, T.red], [0.5, T.green]]){ const z = 0.2;
      cyl(K, p, T.metal, 0.09, 0.09, x, ym, z, 0.03, 8); jar(K, p, T, x, ym + 0.03, z, 0.09, 0.3, c, 8, true);                                    // talp + üveg adagoló (alul szörp, fölül áttetsző) + fedő
      cyl(K, p, T.metal, 0.014, 0.014, x, ym + 0.07, z + 0.09, 0.03, 5); lie(K, p, T.metal, 0.012, 0.07, 5, x, ym + 0.08, z + 0.07, 'z'); p.box(T.metal, x - 0.024, x + 0.024, ym + 0.09, ym + 0.105, z + 0.11, z + 0.14); }   // csap
    // lent: két fekvő hordó csappal, üres csatos üvegek
    const yb = ys[0] + 0.04;
    for(const x of [-hw + 0.2, -hw + 0.55]){ p.box(T.timberLight, x - 0.1, x + 0.1, yb, yb + 0.05, 0.05, 0.1); p.box(T.timberLight, x - 0.1, x + 0.1, yb, yb + 0.05, 0.28, 0.33);
      lie(K, p, T.timber, 0.15, 0.32, 8, x, yb + 0.19, 0.04, 'z'); for(const z of [0.08, 0.26]) lie(K, p, T.metal, 0.157, 0.025, 8, x, yb + 0.19, z, 'z');   // hordó + két abroncs (a hossztengely z)
      lie(K, p, T.metal, 0.02, 0.06, 5, x, yb + 0.14, 0.34, 'z'); p.box(T.metal, x - 0.03, x + 0.03, yb + 0.115, yb + 0.14, 0.38, 0.41); }           // csap a hordó elején
    for(let i = 0; i < 3; i++){ const x = hw - 0.3 + i * 0.1; cyl(K, p, G, 0.04, 0.04, x, yb, 0.16 + (i % 2) * 0.05, 0.2, 6); cyl(K, p, T.metal, 0.043, 0.043, x, yb + 0.2, 0.16 + (i % 2) * 0.05, 0.02, 6); }   // üres csatos üvegek
    return p.flush(m);
  }

  // ================= AJÁNDÉKSAROK =================
  function giftShelf(K, o){
    o = o || {}; const P = pal(K, o), T = tones5(P), R = rng(o.seed || 7), w = o.w || 1.1, hw = w / 2, d = 0.35, h = 1.5, m = K.model(), p = pile(K), ys = [0.1, 0.52, 0.94];
    p.box(T.wicker, -hw + 0.04, hw - 0.04, 0.1, h - 0.04, 0, 0.025); for(const x of [-1, 1]) p.box(T.timber, x * hw - (x > 0 ? 0.04 : 0), x * hw + (x < 0 ? 0.04 : 0), 0, h, 0, d);
    for(const y of ys) p.box(T.timber, -hw + 0.04, hw - 0.04, y, y + 0.04, 0.025, d); p.box(T.timber, -hw + 0.04, hw - 0.04, h - 0.04, h, 0, d);
    // fent: gyertyák (kanóc van, láng nincs)
    const y3 = ys[2] + 0.04, wick = (x, y, z) => p.box(T.metal, x - 0.004, x + 0.004, y, y + 0.022, z - 0.004, z + 0.004);
    [[-0.43, 0.052, 0.09, T.rose], [-0.31, 0.05, 0.12, T.cream], [-0.19, 0.048, 0.08, T.sage], [0.43, 0.05, 0.1, T.kraft]].forEach(([x, r, hh, c]) => { jar(K, p, T, x, y3, 0.17, r, hh, c, 6, false); wick(x, y3 + hh * 0.62, 0.17); });   // üveges gyertyák
    cyl(K, p, T.cream, 0.032, 0.032, -0.06, y3, 0.17, 0.22, 7); wick(-0.06, y3 + 0.22, 0.17); cyl(K, p, T.sage, 0.037, 0.037, 0.03, y3, 0.17, 0.14, 7); wick(0.03, y3 + 0.14, 0.17);   // oszlopgyertyák
    cyl(K, p, T.timber, 0.04, 0.045, 0.17, y3, 0.17, 0.03, 6); for(const dx of [-0.015, 0.015]){ cyl(K, p, T.rose, 0.009, 0.009, 0.17 + dx, y3 + 0.03, 0.17, 0.2, 5); wick(0.17 + dx, y3 + 0.23, 0.17); }   // szálgyertya-pár tartóban
    cyl(K, p, T.tin, 0.05, 0.05, 0.3, y3, 0.18, 0.035, 8); cyl(K, p, T.cream, 0.044, 0.044, 0.3, y3 + 0.035, 0.18, 0.005, 8); wick(0.3, y3 + 0.04, 0.18);   // bádogdoboz-gyertya
    // középen: könyvek (üres gerincek) + fekvő kupac
    const y2 = ys[1] + 0.04, cols = [T.olive, T.rose, T.dark, T.kraft, T.sage, T.cream, T.coffee, T.sky, T.green];
    let x = -hw + 0.07;
    for(let i = 0; i < 9; i++){ const bw = 0.026 + R() * 0.02, bh = 0.18 + R() * 0.09, c = cols[i % cols.length]; p.box(c, x, x + bw, y2, y2 + bh, 0.07, 0.25); p.box(T.cream, x + 0.002, x + bw - 0.002, y2 + 0.01, y2 + bh - 0.01, 0.24, 0.258); p.box(i % 3 === 1 ? T.cream : T.metal, x + 0.003, x + bw - 0.003, y2 + bh * 0.62, y2 + bh * 0.62 + 0.014, 0.25, 0.266); x += bw + 0.004; }   // gerinc, lapszél, üres címke-sáv
    lean(K, p, T.kraft, 0.03, 0.22, 0.17, 0.0, 0, x + 0.06, y2, 0.15); p.box(T.cream, x + 0.05, x + 0.07, y2 + 0.02, y2 + 0.2, 0.06, 0.07);   // egy kissé külön álló könyv (a gerinc nélküli oldala látszik)
    [[T.green, 0.2, 0.15], [T.rose, 0.18, 0.17], [T.olive, 0.17, 0.17]].forEach(([c, bw, bd], k) => { const bx = 0.3 + (k - 1) * 0.015, yy = y2 + k * 0.045; p.box(c, bx - bw / 2, bx + bw / 2, yy, yy + 0.008, 0.2 - bd / 2 + 0.07, 0.27 - bd / 2 + 0.07 + 0.1); p.box(T.cream, bx - bw / 2 + 0.008, bx + bw / 2 - 0.004, yy + 0.008, yy + 0.037, 0.2 - bd / 2 + 0.074, 0.27 - bd / 2 + 0.07 + 0.096); p.box(c, bx - bw / 2, bx + bw / 2, yy + 0.037, yy + 0.045, 0.2 - bd / 2 + 0.07, 0.27 - bd / 2 + 0.07 + 0.1); });   // fekvő könyvkupac
    // lent: utalvány-kártyák kosárban, boríték, masnis ajándékdobozok
    const y1 = ys[0] + 0.04;
    tray(p, T.wicker, -hw + 0.08, -hw + 0.4, y1, 0.08, 0.28, 0.06, 0.015);
    for(let k = 0; k < 5; k++) lean(K, p, [T.cream, T.sage, T.rose, T.cream, T.sage][k], 0.06, 0.15, 0.012, -0.18, (k - 2) * 0.1, -hw + 0.14 + k * 0.055, y1 + 0.03, 0.14 + (k % 2) * 0.03);   // fanyalábba állított kártyák
    p.box(T.cream, -hw + 0.46, -hw + 0.7, y1, y1 + 0.012, 0.1, 0.22); tilt(K, p, T.paper, 0.24, 0.002, 0.07, 0.35, -hw + 0.58, y1 + 0.016, 0.205);   // boríték: lap, hajtott hátoldal
    const gift = (cx, cz, s, c, r) => { const x0 = cx - s / 2, x1 = cx + s / 2, z0 = cz - s / 2, z1 = cz + s / 2;
      p.box(c, x0, x1, y1, y1 + s * 0.85, z0, z1); p.box(r, cx - 0.014, cx + 0.014, y1 + 0.004, y1 + s * 0.85 + 0.008, z0 - 0.008, z1 + 0.008); p.box(r, x0 - 0.008, x1 + 0.008, y1 + s * 0.4, y1 + s * 0.4 + 0.028, cz - 0.014, cz + 0.014);   // doboz + kereszt-szalag
      p.box(r, cx - 0.045, cx - 0.01, y1 + s * 0.85, y1 + s * 0.85 + 0.04, cz - 0.015, cz + 0.015); p.box(r, cx + 0.01, cx + 0.045, y1 + s * 0.85, y1 + s * 0.85 + 0.04, cz - 0.015, cz + 0.015); };   // masni
    gift(0.1, 0.18, 0.16, T.olive, T.rose); gift(0.35, 0.17, 0.12, T.rose, T.sage);
    return p.flush(m);
  }

  // ================= KIEGÉSZÍTŐ SZIGET =================
  function homeIsland(K, o){
    o = o || {}; const P = pal(K, o), T = tones5(P), R = rng(o.seed || 9), w = o.w || 1.5, hw = w / 2, d = 0.8, hd = d / 2, m = K.model(), p = pile(K), yL = 0.34, yU = 0.74, hx = w / 2 - 0.08;
    for(const x of [-1, 1]) p.box(T.timber, x * hw - (x > 0 ? 0.05 : 0), x * hw + (x < 0 ? 0.05 : 0), 0, 1.0, -hd, hd);                                            // két végpanel
    p.box(T.timber, -hw, hw, 0.0, 0.3, -hd + 0.03, hd - 0.03); p.box(T.timberLight, -hw + 0.05, hw - 0.05, 0.1, 0.12, hd - 0.03, hd - 0.015); p.box(T.timberLight, -hw + 0.05, hw - 0.05, 0.1, 0.12, -hd + 0.015, -hd + 0.03);
    p.box(T.timber, -hw, hw, yL - 0.04, yL, -hd, hd); p.box(T.timber, -hw, hw, yU - 0.04, yU, -hd, hd); p.box(T.timber, -hw, hw, 0.3, yU - 0.04, -0.02, 0.02);
    p.box(T.timberLight, -hw, hw, yU - 0.04, yU - 0.02, hd, hd + 0.012); p.box(T.timberLight, -hw, hw, yU - 0.04, yU - 0.02, -hd - 0.012, -hd);
    const zc = 0.2, yu = yU + 0.0, yl = yL + 0.02, L0 = -hw + 0.08, M = 0.0, R0 = hw - 0.08;                                                                    // a bal és jobb fél x-tartománya: L0..M−0,02, M+0,02..R0
    const half = (q, hx0, hx1) => { tray(q, T.timberLight, hx0, hx1, yU, 0.04, hd - 0.03, 0.05, 0.015, true); tray(q, T.timberLight, hx0, hx1, yL, 0.04, hd - 0.03, 0.06, 0.015, true); };
    const care = q => {                                                                                                                                              // egyik oldal: arc- és testápolás | intimhigiénia
      half(q, L0, M - 0.02); half(q, M + 0.02, R0); const yu1 = yU + 0.04, yl1 = yL + 0.02;
      [[-0.62, T.cream, 0.05, 0.06], [-0.5, T.kraft, 0.045, 0.055], [-0.38, T.rose, 0.05, 0.06]].forEach(([x, c, r, hh]) => { cyl(K, q, c, r, r, x, yu1, zc, hh, 5); cyl(K, q, T.timber, r * 1.04, r * 1.04, x, yu1 + hh, zc, 0.02, 5); });   // arckrémes üvegek fa fedővel
      cyl(K, q, T.tin, 0.055, 0.055, -0.24, yu1, zc, 0.035, 6); cyl(K, q, T.olive, 0.05, 0.05, -0.24, yu1 + 0.035, zc, 0.01, 6);                                           // testvajas bádogdoboz
      for(let k = 0; k < 3; k++){ const x = -0.14 + k * 0.05; vial(K, q, T, x, yu1, zc + (k % 2) * 0.05, 0.02, 0.1, T.dark, T.timber, 4); cyl(K, q, T.cream, 0.012, 0.012, x, yu1 + 0.1, zc + (k % 2) * 0.05, 0.04, 5); }   // cseppentős olajok
      for(let k = 0; k < 2; k++){ const x = -0.62 + k * 0.1; cyl(K, q, k ? T.sage : T.cream, 0.034, 0.034, x, yl1, zc, 0.19, 5); cyl(K, q, T.metal, 0.011, 0.011, x, yl1 + 0.19, zc, 0.035, 5); q.box(T.metal, x - 0.012, x + 0.012, yl1 + 0.225, yl1 + 0.24, zc, zc + 0.05); label(q, T, x, yl1 + 0.05, zc + 0.03, 0.045, 0.07); }   // pumpás testápolók
      q.box(T.timberLight, -0.38, -0.12, yl1, yl1 + 0.03, zc - 0.05, zc + 0.04); q.box(T.timberLight, -0.12, -0.02, yl1, yl1 + 0.03, zc - 0.03, zc + 0.02);   // bambusz testkefe (nyél, fej)

      // intim: menstruációs kelyhek kis zsák mellett, mosható betét kosárban
      [[0.14, T.rose], [0.28, T.sage], [0.42, T.sky]].forEach(([x, c]) => { q.tris(c, shift(K.lathe([[0.005, 0], [0.026, 0.036], [0.034, 0.07], [0.034, 0.1]], 6), x, yu1 + 0.016, zc)); cyl(K, q, T.timberLight, 0.04, 0.04, x, yu1, zc, 0.016, 6); });   // kehely: szár, harang; kerek fa alátét
      sack(K, q, T.cream, 0.58, yu1, zc + 0.02, 0.055, 0.13);                                                                                                            // húzózsinóros kis zsák
      tray(q, T.wicker, 0.14, 0.52, yl, zc - 0.1, zc + 0.12, 0.07, 0.015);
      for(let k = 0; k < 3; k++){ const x = 0.22 + k * 0.1, c = [T.rose, T.cream, T.sage][k]; q.box(c, x - 0.04, x + 0.04, yl + 0.02, yl + 0.03 + k * 0.01, zc - 0.07, zc + 0.04); q.box(c, x - 0.055, x - 0.04, yl + 0.02, yl + 0.03, zc - 0.045, zc + 0.01); q.box(c, x + 0.04, x + 0.055, yl + 0.02, yl + 0.03, zc - 0.045, zc + 0.01); }   // összehajtott mosható betétek (szárnyakkal)

    };
    const home = q => {                                                                                                                                              // másik oldal: szívószál, tárolótasak | papír
      half(q, L0, M - 0.02); half(q, M + 0.02, R0); const yu1 = yU + 0.04, yl1 = yL + 0.02;
      cyl(K, q, G, 0.05, 0.05, -0.6, yu1, zc, 0.15, 6);                                                                                                                  // üveg a fém szívószálaknak: 6 fényes fém szívószál (21,5 cm), mellette a tisztítókefe
      for(let k = 0; k < 6; k++) pr().straw(K, q, T.steel, -0.6 + (k - 2.5) * 0.01, yu1 + 0.008, zc, (R() - 0.5) * 0.24, (k - 2.5) * 0.9);
      lie(K, q, T.steel, 0.0025, 0.2, 4, -0.5, yu1 + 0.003, zc + 0.09, 'x'); q.box(T.dark, -0.5, -0.46, yu1, yu1 + 0.012, zc + 0.084, zc + 0.096);
      for(let k = 0; k < 4; k++) lie(K, q, T.kraftDark, 0.008, 0.2, 4, -0.46, yu1 + 0.008 + (k > 2 ? 0.016 : 0), zc - 0.07 + (k % 3) * 0.035, 'x'); q.box(T.olive, -0.4, -0.38, yu1, yu1 + 0.04, zc - 0.08, zc + 0.04);   // bambusz szívószálak kötegben, zsinórral
     
      for(let k = 0; k < 4; k++){ const x = -0.62 + k * 0.1, c = [T.sage, T.rose, T.sky, T.cream][k]; lean(K, q, c, 0.085, 0.17, 0.028, -0.08, 0, x, yl1, zc + (k % 2) * 0.04); lean(K, q, T.metal, 0.085, 0.014, 0.03, -0.08, 0, x, yl1 + 0.158, zc + (k % 2) * 0.04 + 0.012); }   // álló szilikon tárolótasakok, cipzársávval

      // papír: WC-papír piramis, zsebkendő, papírtörlő; lent nagy kraft csomagok
      const pack = (x, y) => { const w = 0.115, h = 0.1; q.tris(T.kraft, shift(block(K, w * 2, h, w * 2, 0.008), x, y, zc)); q.box(T.cream, x - 0.03, x + 0.03, y + 0.001, y + h + 0.0015, zc - w - 0.0015, zc + w + 0.0015);   // papírba csomagolt 2 × 2 tekercs: ragasztott varrat, üres papír-gyűrű
        q.box(T.paper, x - 0.1, x + 0.1, y + h - 0.0015, y + h + 0.0015, zc - 0.004, zc + 0.004); for(const sx of [-1, 1]) q.box(T.paper, x + sx * w - 0.0015, x + sx * w + 0.0015, y + 0.02, y + 0.08, zc - 0.05, zc + 0.05); };
      pack(0.2, yu1); pack(0.2, yu1 + 0.1); pr().roll(K, q, T.paper, T.dark, 0.17, yu1 + 0.2, zc - 0.03);                                                                   // két csomag egymáson + egy bontott tekercs (belső hüvellyel)
      q.box(T.kraft, 0.39, 0.53, yu1, yu1 + 0.09, zc - 0.06, zc + 0.06); q.box(T.dark, 0.42, 0.5, yu1 + 0.09, yu1 + 0.094, zc - 0.012, zc + 0.012); blob(K, q, T.cream, 0.03, 1.4, 0.9, 0.6, 0.46, yu1 + 0.1, zc, 0);   // zsebkendő-doboz résszel és kikandikáló zsebkendővel
      for(let k = 0; k < 1; k++){ const x = 0.6 + k * 0.1; cyl(K, q, T.paper, 0.045, 0.045, x, yu1, zc, 0.13, 6); cyl(K, q, T.kraft, 0.047, 0.047, x, yu1 + 0.05, zc, 0.04, 6); }                    // papírtörlő-tekercsek
      for(let k = 0; k < 2; k++){ const x = 0.2 + k * 0.33; q.box(T.kraft, x - 0.14, x + 0.14, yl, yl + 0.14, zc - 0.08, zc + 0.08); q.box(T.cream, x - 0.142, x + 0.142, yl + 0.05, yl + 0.09, zc - 0.082, zc + 0.082); q.box(T.green, x - 0.05, x + 0.05, yl + 0.14, yl + 0.145, zc - 0.03, zc + 0.03); }   // nagy kraft csomagok, üres szalag-folt
    };
    carry(K, p, care, t => t);                                                                                                                                          // z > 0 oldal
    carry(K, p, home, t => rotY(t, Math.PI, 0, 0));                                                                                                                      // z < 0 oldal
    if(o.sign){ const sy = 1.0;
      p.box(T.timber, -0.23, -0.2, sy, sy + 0.28, -0.025, 0.025); p.box(T.timber, 0.2, 0.23, sy, sy + 0.28, -0.025, 0.025); p.box(T.timber, -0.23, 0.23, sy + 0.28, sy + 0.31, -0.025, 0.025); p.box(T.board, -0.2, 0.2, sy + 0.04, sy + 0.28, -0.015, 0.015);
      for(const sg of [1, -1]) picto(K, p, T, sg > 0 ? 'toothbrush' : 'jar', 0, sy + 0.16, 0.015 * sg, 0.24, sg); }
    return p.flush(m);
  }

  Object.assign(FM, { flourBins, liquidShelf, giftShelf, homeIsland });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
