// ============================================================
//  F NAPPALI – BÚTOR – kanapé, fotel, dohányzóasztal, szőnyeg, TV-szekrény (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom nappalija (docs/jatek-iranyelvek.md 4a.). DÍSZLET: nyugodt, tompított színek, méz nincs rajta, nagy sima lapok.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z, a hátuk −Z. Lépték: 1 egység ≈ 0,5 m.
//  A hosszú bútor a hosszanti oldalával X mentén épül (a játékban Z mentén áll: forgasd a face szerint; a haz.json-ban n = +Z, e = +X, s = −Z, w = −X felé néz az eleje):
//  kanapé 4 × 1,6 × 1,3 (X × Z × Y; a játékban face:'e' → ry = 90°), fotel 1,1 × 0,9 × 1,2 (face:'n' → ry = 0°), dohányzóasztal 1,6 × 1,2 × 0,7,
//  szőnyeg 4 × 3,4 × 0,03 (a talpa y = 0; a parkettára teszed), TV-szekrény 3,2 × 1,1 × 1,0 (a játékban face:'w' → ry = −90°; a teteje y = 1,0: oda kerül a TV, a router, az elosztó).
//  opts.color: a kanapé / fotel / szőnyeg / szekrény fő színe (szerep vagy szám), a dohányzóasztalnál a fa színe. Alapszínek (Kristóf, 2026-12-08, „B”): kanapé zsálya (F_MODELS.SOFA_SAGE), fotel krém (F_MODELS.CHAIR_CREAM), szőnyeg zsálya a krémen – a díszlet nyugodt, a játéktárgy válik ki.
//  Elemszám: kanapé 7, fotel 6, dohányzóasztal 5, szőnyeg 2, TV-szekrény 5.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-nappali-butor.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, color, shift, up, block } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k), wood = P => mix(mix(P.wood, P.stone, 0.7), P.cream, 0.15), soft = P => mix(P.graphite, P.cream, 0.25);
  const SOFA_SAGE = 0x9FAE7A, CHAIR_CREAM = 0xD9C9A3;   // a jóváhagyott „B” színpár (2026-12-08)
  const sage = P => mix(P.leaf, P.cream, 0.55);
  const row = (n, f) => Array.from({ length:n }, (_, i) => f(i));                                  // n darab hasáb egy listában (egy add-dal rakható le)

  // ================= KANAPÉ =================
  // háromszemélyes kanapé (4 × 1,6 × 1,3): fa lábak, test, két karfa, három ülőpárna, három háttámlapárna enyhén hátradőlve, egy díszpárna. A párnák és a test egy színcsalád három tónusa.
  function sofa(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || SOFA_SAGE, body = mix(c, F().INK, 0.12), soft1 = mix(c, P.cream, 0.14), m = K.model(), W = 4, D = 1.6, cw = (W - 0.9) / 3;
    m.add(row(4, i => shift(slab(K, 0.14, 0.14, 0.14), (i % 2 ? 1 : -1) * (W / 2 - 0.2), 0, (i < 2 ? -1 : 1) * (D / 2 - 0.2))).flat(), { color:wood(P) });
    m.add(block(K, W, 0.46, D, 0.05), { color:body, t:[0, 0.14, 0] });
    m.add([-1, 1].flatMap(s => shift(block(K, 0.45, 0.82, D, 0.07), s * (W / 2 - 0.225), 0, 0)), { color:c, t:[0, 0.14, 0] });                                   // két karfa
    m.add(row(3, i => shift(block(K, cw - 0.03, 0.22, 1.05, 0.07), -cw + cw * i, 0, 0.2)).flat(), { color:soft1, t:[0, 0.6, 0] });                             // ülőpárnák
    m.add(block(K, W - 0.9, 0.5, 0.3, 0.05), { color:body, t:[0, 0.6, -D / 2 + 0.15] });                                                                       // háttámla váza
    m.add(row(3, i => shift(block(K, cw - 0.03, 0.5, 0.26, 0.07), -cw + cw * i, 0, 0)).flat(), { color:c, r:[-12, 0, 0], t:[0, 0.76, -D / 2 + 0.44] });        // háttámlapárnák
    m.add(shift(block(K, 0.5, 0.4, 0.14, 0.04), 0, 0, 0), { color:sage(P), r:[-8, -24, 10], t:[-W / 2 + 0.95, 0.78, 0.1] });                                  // díszpárna
    return m;
  }

  // ================= FOTEL =================
  // fotel (1,1 × 0,9 × 1,2): fa lábak, test, ülőpárna, két karfa, hátradőlő háttámla. opts.color: a fotel színe (alapból tompa terrakotta). Az eleje +Z.
  function armchair(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || CHAIR_CREAM, body = mix(c, F().INK, 0.12), m = K.model(), W = 1.1, D = 0.9;
    m.add(row(4, i => shift(slab(K, 0.1, 0.12, 0.1), (i % 2 ? 1 : -1) * (W / 2 - 0.14), 0, (i < 2 ? -1 : 1) * (D / 2 - 0.14))).flat(), { color:wood(P) });
    m.add(block(K, W, 0.4, D, 0.05), { color:body, t:[0, 0.12, 0] });
    m.add(block(K, W - 0.5, 0.2, D - 0.2, 0.06), { color:mix(c, P.cream, 0.14), t:[0, 0.52, 0.06] });
    m.add([-1, 1].flatMap(s => shift(block(K, 0.22, 0.66, D, 0.06), s * (W / 2 - 0.11), 0, 0)), { color:c, t:[0, 0.12, 0] });
    m.add(block(K, W - 0.44, 0.7, 0.22, 0.06), { color:c, r:[-10, 0, 0], t:[0, 0.5, -D / 2 + 0.2] });
    m.add(block(K, W - 0.5, 0.2, 0.2, 0.05), { color:body, t:[0, 0.5, -D / 2 + 0.28] });
    return m;
  }

  // ================= DOHÁNYZÓASZTAL =================
  // alacsony asztal (1,6 × 1,2 × 0,7): letört élű fa lap, négy láb, alul egy krémszínű polc. opts.color: a fa színe. A lap felső síkja y = 0,7 (a távirányító és a bögre ide kerül).
  function coffeeTable(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || wood(P), leg = mix(c, P.soil, 0.25), m = K.model(), W = 1.6, D = 1.2, h = 0.7;
    m.add(block(K, W, 0.1, D, 0.025), { color:c, t:[0, h - 0.1, 0] });
    m.add(row(4, i => shift(block(K, 0.1, h - 0.1, 0.1, 0.012), (i % 2 ? 1 : -1) * (W / 2 - 0.14), 0, (i < 2 ? -1 : 1) * (D / 2 - 0.14))).flat(), { color:leg });
    m.add(block(K, W - 0.3, 0.05, D - 0.3, 0.012), { color:mix(P.stone, P.cream, 0.4), t:[0, 0.14, 0] });
    m.add(slab(K, W - 0.3, 0.1, 0.04), { color:leg, t:[0, h - 0.2, D / 2 - 0.14] }); m.add(slab(K, W - 0.3, 0.1, 0.04), { color:leg, t:[0, h - 0.2, -D / 2 + 0.14] });
    return m;
  }

  // ================= SZŐNYEG =================
  // lapos szőnyeg (4 × 3,4 × 0,03): krém alaplap és rajta egy zsálya mező, két tónus (a keret a krém). opts.color: a mező színe (alapból zsálya). A talpa y = 0.
  function rug(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), W = o.w || 4, D = o.d || 3.4;
    m.add(block(K, W, 0.026, D, 0.008), { color:mix(P.stone, P.cream, 0.45) });
    m.add(block(K, W - 0.7, 0.03, D - 0.7, 0.008), { color:color(P, o.color, null) || sage(P), t:[0, 0, 0] });
    return m;
  }

  // ================= TV-SZEKRÉNY =================
  // alacsony TV-szekrény (3,2 × 1,1 × 1,0): négy láb, fa test, fa lap kis túlnyúlással, három ajtó fogantyúval. A teteje y = 1,0. opts.color: a test színe (alapból fa).
  function tvStand(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || wood(P), door = mix(c, P.soil, 0.22), m = K.model(), W = 3.2, D = 1.1, n = 3, cw = (W - 0.2) / n;
    m.add(row(4, i => shift(slab(K, 0.12, 0.2, 0.12), (i % 2 ? 1 : -1) * (W / 2 - 0.25), 0, (i < 2 ? -1 : 1) * (D / 2 - 0.2))).flat(), { color:soft(P) });
    m.add(block(K, W - 0.1, 0.7, D - 0.1, 0.02), { color:c, t:[0, 0.2, -0.02] });
    m.add(block(K, W, 0.1, D, 0.025), { color:mix(c, P.cream, 0.2), t:[0, 0.9, 0] });
    m.add(row(n, i => shift(block(K, cw - 0.06, 0.54, 0.05, 0.012), -W / 2 + 0.1 + cw * (i + 0.5), 0, 0)).flat(), { color:door, t:[0, 0.24, D / 2 - 0.08] });
    m.add(row(n, i => shift(slab(K, 0.04, 0.2, 0.04), -W / 2 + 0.1 + cw * (i + 0.5) + (i === 1 ? 0.0 : (i ? -1 : 1) * (cw / 2 - 0.14)), 0, 0)).flat(), { color:soft(P), t:[0, 0.6, D / 2 - 0.05] });
    return m;
  }

  Object.assign(FM, { sofa, armchair, coffeeTable, rug, tvStand, SOFA_SAGE, CHAIR_CREAM });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
