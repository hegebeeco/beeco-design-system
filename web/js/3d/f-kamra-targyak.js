// ============================================================
//  F KAMRA – JÁTÉKTÁRGYAK – négy kamra-tárgy a szekrény tetejére (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom kamrája. A tárgy állapota a tárgyon látszik (docs/jatek-iranyelvek.md 7. pont); a méz nincs rajta (4a.).
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0 (a szekrény tetején állnak, y = 1,2), az eleje +Z. Lépték: 1 egység ≈ 0,5 m; mindegyik kb. 1,0 széles.
//  A játék állapotai (okoshaz-haztartas.js, targyak.json): jarSet = kamra_uveg (sealed:false → „nyitott_zacsko”, true → „zaro_uvegek”), cleanerShelf = hazi_tisztitoszer (many:true → „sok_flakon”, false → „egyszeru_szerek”),
//  mixWarning = vegyszer_keveres („veszely_jel”; a játék „ingyenes” lépéséhez nincs rajz: a danger:false a mi javaslatunk), seasonBasket = idenyzoldseg („idenykosar”; az évszak a játékban nincs: a nyár a mostani rajz, osz/tel a mi javaslatunk).
//  Elemszám (közepes tárgy, 4–10): jarSet 9 · cleanerShelf 10 / 5 · mixWarning 9 / 7 · seasonBasket 9.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kamra-targyak.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, ico, rod } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);
  const mix = (a, b, k) => F().mix(a, b, k), offWhite = P => mix(P.white, P.cream, 0.6);

  // ================= ÜVEGEK / ZACSKÓK (kamra_uveg) =================
  // opts.sealed (alapból true): három jól záródó üveg – alul a tartalom (liszt, tészta, lencse), fönt az üveg, csavaros fedő; false: három félig nyitott zacskó kiszóródó szemekkel.
  function jarSet(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), sealed = o.sealed !== false;
    if(sealed){ const fill = [P.cream, mix(P.wood, P.cream, 0.45), mix(P.orange, P.soil, 0.5)], glass = mix(P.water, P.cream, 0.7), lid = mix(P.wood, P.soil, 0.45);
      [-0.32, 0, 0.32].forEach((x, i) => { m.add(up(K, 0.12, 0.12, 0.26, 8), { color:fill[i], t:[x, 0, 0] }); m.add(up(K, 0.115, 0.12, 0.24, 8), { color:glass, t:[x, 0.26, 0] }); m.add(up(K, 0.1, 0.1, 0.07, 8), { color:lid, t:[x, 0.5, 0] }); }); return m; }
    const bag = [P.cream, mix(P.wood, P.cream, 0.5), offWhite(P)];
    [-0.32, 0, 0.32].forEach((x, i) => { const h = 0.26 + (i % 2) * 0.04;
      m.add(block(K, 0.24, h, 0.2, 0.02), { color:bag[i], t:[x, 0, 0] }); m.add(block(K, 0.24, 0.02, 0.1, 0.005), { color:mix(bag[i], P.soil, 0.12), r:[(i % 2 ? -1 : 1) * 38, 0, 0], t:[x, h, (i % 2 ? -1 : 1) * 0.07] }); });
    for(const [x, z] of [[-0.45, 0.2], [-0.12, 0.24], [0.28, 0.22]]) m.add(up(K, 0.025, 0.03, 0.035, 6), { color:mix(P.wood, P.cream, 0.3), t:[x, 0, z] });
    return m;
  }

  // ================= TISZTÍTÓSZEREK (hazi_tisztitoszer) =================
  // flakon: henger test + kupak (vagy szórófej). opts.many (alapból true): öt különböző flakon sorban, két szórófejes – színes, zsúfolt; false: három alapszer – ecetes üveg, szódabikarbónás doboz, szórófejes házi tisztító.
  const bottle = (m, K, x, z, r, h, c, cap, spray) => { m.add(up(K, r, r, h, 8), { color:c, t:[x, 0, z] });
    if(spray) m.add(block(K, r * 1.5, 0.07, r * 2.4, 0.01), { color:cap, t:[x, h, z + 0.02] }); else m.add(up(K, r * 0.5, r * 0.5, 0.06, 8), { color:cap, t:[x, h, z] }); };
  function cleanerShelf(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), cap = P.cream;
    if(o.many !== false){ const cols = [P.water, P.red, P.leaf, P.orange, mix(P.wood, P.soil, 0.3)];
      [[-0.44, 0.04, 0.075, 0.38, 1], [-0.22, -0.06, 0.08, 0.34, 0], [0, 0.05, 0.09, 0.4, 0], [0.22, -0.05, 0.075, 0.3, 1], [0.44, 0.04, 0.08, 0.36, 0]].forEach(([x, z, r, h, sp], i) => bottle(m, K, x, z, r, h, cols[i], cap, sp));
      return m; }
    bottle(m, K, -0.3, 0, 0.09, 0.4, mix(P.leaf, P.cream, 0.7), P.leaf, 0);                                                           // ecet
    m.add(block(K, 0.2, 0.26, 0.14, 0.02), { color:offWhite(P), t:[0, 0, 0] });                                                       // szódabikarbóna-doboz
    bottle(m, K, 0.3, 0, 0.085, 0.36, mix(P.water, P.cream, 0.6), cap, 1);                                                            // házi szórófejes tisztító
    return m;
  }

  // ================= VESZÉLYJEL (vegyszer_keveres) =================
  // GHS-jel: piros keretű, fehér mezős rombusz fekete felkiáltójellel, hátul támasszal; mellette két szer, amit nem szabad összeönteni. opts.danger (alapból true); false: a jel kő-színű, csak egy szer áll mellette.
  function mixWarning(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), on = o.danger !== false, rim = on ? P.red : mix(P.stone, P.leaf, 0.35), ink = on ? P.graphite : mix(P.graphite, P.cream, 0.5), y = 0.56;
    m.add(block(K, 0.16, 0.36, 0.04, 0.01), { color:mix(P.stone, F().INK, 0.2), r:[-16, 0, 0], t:[0, 0, -0.1] });                      // támasz
    m.add(up(K, 0.3, 0.3, 0.03, 4), { color:rim, r:[90, 0, 0], t:[0, y, 0.02] }); m.add(up(K, 0.235, 0.235, 0.03, 4), { color:offWhite(P), r:[90, 0, 0], t:[0, y, 0.035] });
    m.add(slab(K, 0.05, 0.19, 0.02), { color:ink, t:[0, y - 0.04, 0.06] }); m.add(slab(K, 0.05, 0.05, 0.02), { color:ink, t:[0, y - 0.13, 0.06] });
    bottle(m, K, on ? -0.38 : -0.3, 0.2, 0.075, 0.34, offWhite(P), P.red, 0);
    if(on) bottle(m, K, 0.38, 0.2, 0.08, 0.32, P.water, P.orange, 0);
    return m;
  }

  // ================= IDÉNY-KOSÁR (idenyzoldseg) =================
  // fonott kosár (nyolcszögű) ívelt füllel, benne idényáru. opts.season: 'summer' (alapból; paradicsom, paprika, uborka, saláta – ez a játék mostani rajza), 'autumn' (tök, két alma, kukorica), 'winter' (két sárgarépa, káposzta, burgonya).
  function seasonBasket(K, o){
    o = o || {}; const P = pal(K, {}), m = K.model(), wick = mix(P.wood, P.cream, 0.2), edge = mix(P.wood, P.soil, 0.3), s = o.season === 'autumn' || o.season === 'winter' ? o.season : 'summer';
    m.add(K.lathe([[0, 0], [0.3, 0], [0.4, 0.3], [0.36, 0.3], [0.27, 0.07], [0, 0.07]], 8), { color:wick }); m.add(K.torus(0.38, 0.025, 8, 4), { color:edge, r:[90, 0, 0], t:[0, 0.3, 0] });
    const arc = [0, 45, 90, 135, 180].map(d => [-0.38 * Math.cos(d * Math.PI / 180), 0.3 + 0.24 * Math.sin(d * Math.PI / 180), 0]);
    for(let i = 0; i < 4; i++) rod(m, K, arc[i], arc[i + 1], 0.022, 6, edge);                                                       // ívelt fül
    const ball = (r, c, x, y, z, sy) => m.add(ico(K, r * 1.2, 1), { color:c, s:[1, sy || 0.9, 1], t:[x, y, z] });
    const carrot = (x, z, a) => m.add(K.cylinder(0.012, 0.05, 0.36, 6), { color:P.orange, r:[0, 0, a], t:[x, 0.37, z] });
    if(s === 'summer'){ ball(0.1, P.red, 0.16, 0.32, 0.1); ball(0.09, mix(P.wood, P.cream, 0.1), -0.14, 0.32, 0.14, 1.3); rod(m, K, [0.0, 0.34, -0.14], [0.24, 0.4, -0.16], 0.05, 6, P.leaf); ball(0.13, P.leafLight, -0.1, 0.32, -0.13, 0.7); }
    else if(s === 'autumn'){ ball(0.16, P.orange, -0.1, 0.36, 0.0, 0.75); ball(0.09, P.red, 0.2, 0.33, 0.12); ball(0.085, P.red, 0.14, 0.33, -0.16); rod(m, K, [-0.15, 0.34, 0.17], [0.1, 0.4, 0.22], 0.05, 6, mix(P.wood, P.cream, 0.1)); }
    else { carrot(0, 0.14, -86); carrot(0.02, -0.04, -94); ball(0.14, mix(P.leafLight, P.cream, 0.4), -0.1, 0.36, -0.16); ball(0.08, mix(P.wood, P.soil, 0.35), 0.2, 0.32, -0.16, 0.8); }
    return m;
  }

  Object.assign(FM, { jarSet, cleanerShelf, mixWarning, seasonBasket });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
