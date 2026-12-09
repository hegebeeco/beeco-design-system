// ============================================================
//  F KERT – BÚTOR – kerti asztal, szék, pad, napernyő, terasz (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom kertje (docs/jatek-iranyelvek.md 4–4a., 7.). Méret: a játék haz.json szerinti egysége (≈ 1 m).
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Méz nincs rajta (az a kiemelésé).
//  gardenTable 1,6 × 0,75 × 1,0 (X × Y × Z) · gardenChair 0,56 × 1,3 × 0,56 (az ülés eleje +Z; a játékban face → ry) · bench 1,6 × 0,9 × 0,5 (a háttámla −Z)
//  parasol Ø3,2 × 3,9: opts.open (alapból true) – nyitva kupola és szoknya, csukva összehajtott kúp a rúd körül · terrace opts.w, opts.d (4,2 × 3), magasság 0,12.
//  Színek: sötét zsályazöld váz (frame) + világos léc (slat) + krém párna; a terasz közepes tónusú fa (deck). Tónus-lépcső (mért L*): a váz 35, a terasz 53–57, a fű 76; a léc és a párna 95–98.
//  F_MODELS.gardenTones(P) → a kerti készlet közös színei (a többi f-kert-*.js ezt használja). Elemszám: asztal 11, szék 19, pad 14, napernyő 6, terasz 1 + deszkák (legfeljebb 21).
//  Betöltési sorrend: 3d/f-modellek.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kert-butor.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, rod } = FM.shape;
  const mix = (a, b, k) => F().mix(a, b, k), slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);   // éles hasáb, a talpa az origóban
  const tones = P => ({ frame:mix(P.pine, P.graphite, 0.5), slat:mix(P.stone, P.cream, 0.6), cushion:P.cream, deck:mix(P.wood, P.trunk, 0.45), deckLight:mix(P.wood, P.trunk, 0.33),
    base:mix(P.soil, F().INK, 0.5), canopy:P.cream, valance:mix(P.leaf, P.forest, 0.35), metal:mix(P.graphite, F().INK, 0.15) });
  const D2R = Math.PI / 180;

  // ================= ASZTAL =================
  // kerti asztal: sötét váz (köpeny + négy kúpos láb), a lap öt világos lécből, köztük rés; középen a napernyő-lyuk gyűrűje
  function gardenTable(K, o){
    const P = pal(K, o), T = tones(P), m = K.model();
    m.add(block(K, 1.5, 0.08, 0.9, 0.02), { color:T.frame, t:[0, 0.6, 0] });
    for(const [x, z] of [[-0.68, -0.38], [0.68, -0.38], [-0.68, 0.38], [0.68, 0.38]]) m.add(up(K, 0.035, 0.05, 0.64, 6), { color:T.frame, t:[x, 0, z] });
    for(let i = 0; i < 5; i++) m.add(block(K, 1.6, 0.05, 0.17, 0.012), { color:T.slat, t:[0, 0.68, -0.4 + i * 0.2] });
    m.add(up(K, 0.09, 0.09, 0.03, 8), { color:T.metal, t:[0, 0.73, 0] });
    return m;
  }

  // ================= SZÉK =================
  // kerti szék karfával: sötét váz, négy ülésléc és krém párna, három hátsó léc enyhén hátradőlve
  function gardenChair(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), lean = -4.9;
    for(const s of [-1, 1]){
      rod(m, K, [s * 0.23, 0, 0.2], [s * 0.23, 0.56, 0.2], 0.03, 6, T.frame);                       // elülső láb
      rod(m, K, [s * 0.23, 0, -0.17], [s * 0.23, 1.28, -0.28], 0.032, 6, T.frame);                  // hátsó láb a háttámla szárával
      rod(m, K, [s * 0.25, 0.56, 0.2], [s * 0.25, 0.9, 0.2], 0.026, 6, T.frame);                    // karfa-támasz
      rod(m, K, [s * 0.25, 0.9, 0.22], [s * 0.25, 0.9, -0.2], 0.03, 6, T.frame);                    // karfa
      m.add(slab(K, 0.05, 0.05, 0.44), { color:T.frame, t:[s * 0.23, 0.5, 0.01] });                 // ülés-oldalléc
    }
    for(let i = 0; i < 4; i++) m.add(K.chamferBox(0.42, 0.03, 0.09, 0.008), { color:T.slat, t:[0, 0.575, 0.16 - i * 0.1] });
    m.add(block(K, 0.4, 0.08, 0.36, 0.025), { color:T.cushion, t:[0, 0.59, 0.03] });
    for(let i = 0; i < 3; i++){ const y = 0.84 + i * 0.16; m.add(K.chamferBox(0.42, 0.1, 0.035, 0.01), { color:T.slat, r:[lean, 0, 0], t:[0, y, -0.17 - y * 0.086] }); }
    m.add(K.chamferBox(0.5, 0.05, 0.05, 0.012), { color:T.frame, t:[0, 1.27, -0.28] });
    return m;
  }

  // ================= PAD =================
  // kétszemélyes pad: három ülésléc, három háttámla-léc, két oldalváz karfával
  function bench(K, o){
    const P = pal(K, o), T = tones(P), m = K.model();
    for(const s of [-1, 1]){
      rod(m, K, [s * 0.7, 0, 0.2], [s * 0.7, 0.62, 0.2], 0.036, 6, T.frame);                         // elülső láb a karfáig
      rod(m, K, [s * 0.7, 0, -0.2], [s * 0.7, 0.9, -0.26], 0.036, 6, T.frame);                       // hátsó láb a háttámlaig
      rod(m, K, [s * 0.7, 0.62, 0.2], [s * 0.7, 0.62, -0.22], 0.032, 6, T.frame);                    // karfa
      m.add(slab(K, 0.05, 0.05, 0.44), { color:T.frame, t:[s * 0.7, 0.38, 0] });                     // ülés-oldalléc
    }
    for(let i = 0; i < 3; i++) m.add(K.chamferBox(1.5, 0.04, 0.14, 0.01), { color:T.slat, t:[0, 0.44, 0.15 - i * 0.15] });
    for(let i = 0; i < 3; i++){ const y = 0.6 + i * 0.12; m.add(K.chamferBox(1.42, 0.09, 0.03, 0.01), { color:T.slat, r:[-3.8, 0, 0], t:[0, y, -0.17 - y * 0.0667] }); }
    return m;
  }

  // ================= NAPERNYŐ =================
  // napernyő: súlyos talp, vastag rúd, krém kupola zsályazöld szoknyával. opts.open (alapból true): nyitva kupola; csukva összehajtott kúp a rúd körül, kötéssel
  function parasol(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), open = o.open !== false;
    m.add(up(K, 0.5, 0.56, 0.12, 8), { color:T.metal });
    m.add(up(K, 0.07, 0.08, 3.66, 6), { color:T.frame, t:[0, 0.12, 0] });
    m.add(up(K, 0.11, 0.11, 0.14, 6), { color:T.metal, t:[0, 1.5, 0] });                                  // zár-gallér
    if(open){
      m.add(up(K, 0, 1.6, 0.8, 7), { color:T.canopy, t:[0, 3.12, 0] });                                  // kupola (hétoldalú kúp)
      m.add(up(K, 1.6, 1.6, 0.16, 7), { color:T.valance, t:[0, 2.96, 0] });                              // szoknya
      m.add(up(K, 0.08, 0.08, 0.1, 6), { color:T.frame, t:[0, 3.8, 0] });                               // tetődísz
    } else {
      m.add(up(K, 0, 0.3, 1.7, 7), { color:T.canopy, t:[0, 2.0, 0] });                                   // összehajtott kúp
      m.add(up(K, 0.31, 0.31, 0.12, 7), { color:T.valance, t:[0, 2.4, 0] });                             // kötés
      m.add(up(K, 0.08, 0.08, 0.1, 6), { color:T.frame, t:[0, 3.7, 0] });
    }
    return m;
  }

  // ================= TERASZ =================
  // fa terasz-padló (alapból 4,2 × 3, 0,12 magas): sötét alj, rajta két közeli tónusú deszka, köztük rés. opts.w, opts.d (a deszkák a w irányban futnak)
  function terrace(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), W = o.w || 4.2, D = o.d || 3, n = Math.max(3, Math.min(21, Math.round(D / 0.32))), bw = D / n;
    m.add(slab(K, W - 0.08, 0.07, D - 0.08), { color:T.base });
    for(let i = 0; i < n; i++) m.add(block(K, W, 0.075, bw - 0.045, 0.012), { color:i % 2 ? T.deckLight : T.deck, t:[0, 0.045, -D / 2 + bw * (i + 0.5)] });
    return m;
  }

  Object.assign(FM, { gardenTable, gardenChair, bench, parasol, terrace, gardenTones:tones });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
