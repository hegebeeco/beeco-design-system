// ============================================================
//  F KAMRA – BÚTOR ÉS DÍSZLET – magas nyitott polc és alacsony kamraszekrény (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom kamrája (docs/jatek-iranyelvek.md 4a.). A szoba két rétege közül ez a DÍSZLET: nyugodt fa, krém és kő, méz nincs rajta.
//  A négy játéktárgy (üvegek, tisztítószerek, veszélyjel, idény-kosár): 3d/f-kamra-targyak.js.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Lépték: 1 egység ≈ 0,5 m.
//  Méretek (a játék szerint, egység): polc 1,4 hosszú (X) × 0,9 mély (Z) × 2,4 magas – a játékban w 0,9, d 1,4, a hosszabbik oldala a fal mellett; a nyitott oldalát (+Z) forgasd a szoba felé –,
//  szekrény 1,2 × 0,4 × 1,2 (a tetején állnak a játéktárgyak: y = 1,2).
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kamra.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, color, shift, up, block } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k), wood = P => mix(mix(P.wood, P.stone, 0.7), P.cream, 0.15), dark = (c, P) => mix(c, P.soil, 0.25);

  // ================= MAGAS NYITOTT POLC =================
  // négy tartóoszlop, öt deszka (0,28-tól fél egységenként), hátlap; a deszkákon díszletként néhány doboz és kosár egy színcsaládban (tört fehér, kő, zsálya). opts.w (1,4), opts.d (0,9), opts.h (2,4),
  // opts.color: a fa színe, opts.stock:false = üres polc. Elemszám: 10 + 6 áru = 16 (üresen 10).
  function pantryShelf(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || wood(P), m = K.model(), w = o.w || 1.4, d = o.d || 0.9, h = o.h || 2.4, px = w / 2 - 0.04, pz = d / 2 - 0.04, ys = [0.28, 0.78, 1.28, 1.78, 2.28];
    for(const x of [-1, 1]) for(const z of [-1, 1]) m.add(block(K, 0.08, h, 0.08, 0.012), { color:dark(c, P), t:[x * px, 0, z * pz] });
    for(const y of ys) m.add(block(K, w - 0.02, 0.05, d - 0.02, 0.01), { color:c, t:[0, y - 0.05, 0] });
    m.add(slab(K, w - 0.1, h - 0.1, 0.03), { color:mix(c, P.cream, 0.3), t:[0, 0.1, -d / 2 + 0.03] });                                  // hátlap
    if(o.stock === false) return m;
    const box = mix(P.stone, P.cream, 0.5), sage = mix(P.leaf, P.cream, 0.62), kraft = mix(P.wood, P.cream, 0.6);
    [[0.78, -0.4, 0.3, 0.38, 0.22, box], [0.78, -0.08, 0.3, 0.28, 0.22, sage], [0.78, 0.3, 0.3, 0.22, 0.2, box],   // [polc y, x, szél, mag, mély, szín]
     [1.28, -0.3, 0.46, 0.2, 0.3, kraft], [1.78, 0.22, 0.34, 0.3, 0.24, sage], [1.78, -0.28, 0.24, 0.36, 0.22, box]].forEach(([y, x, bw, bh, bd, col]) =>
      m.add(block(K, bw, bh, bd, 0.02), { color:col, t:[x, y, -0.04] }));
    return m;
  }

  // ================= KAMRASZEKRÉNY =================
  // alacsony kredenc (1,2 × 0,4 × 1,2): lábazat, test, fa fedlap kis túlnyúlással, két fiókelőlap fönt, két ajtó lent, fogantyúk. A tetejére kerülnek a játéktárgyak (y = 1,2).
  // opts.color: a front színe (alapból világos fa). Elemszám: 9 (lábazat, test, lap, 2 fiók, 2 ajtó, 2 fogantyú).
  function pantryCabinet(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || mix(P.wood, P.cream, 0.6), body = mix(c, F().INK, 0.1), grip = mix(P.graphite, P.cream, 0.25), m = K.model();
    const W = 1.2, D = 0.4, H = 1.2, fz = D / 2 - 0.02, cw = (W - 0.06) / 2;
    m.add(slab(K, W - 0.08, 0.1, D - 0.08), { color:grip, t:[0, 0, -0.01] }); m.add(slab(K, W - 0.02, H - 0.17, D - 0.04), { color:body, t:[0, 0.1, -0.01] });
    m.add(block(K, W + 0.04, 0.07, D + 0.04, 0.012), { color:wood(P), t:[0, H - 0.07, 0] });
    for(let i = 0; i < 2; i++){ const x = -W / 2 + 0.03 + cw * (i + 0.5);
      m.add(block(K, cw - 0.03, 0.2, 0.04, 0.008), { color:c, t:[x, H - 0.3, fz + 0.02] }); m.add(block(K, cw - 0.03, 0.66, 0.04, 0.008), { color:c, t:[x, 0.14, fz + 0.02] });
      m.add(slab(K, 0.03, 0.2, 0.03), { color:grip, t:[x + (i ? -1 : 1) * (cw / 2 - 0.08), 0.5, fz + 0.055] }); }
    return m;
  }

  Object.assign(FM, { pantryShelf, pantryCabinet });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
