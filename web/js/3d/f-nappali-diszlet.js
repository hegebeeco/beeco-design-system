// ============================================================
//  F NAPPALI – DÍSZLET – könyvespolc, állólámpa, szobanövény (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom nappalija (docs/jatek-iranyelvek.md 4a.). DÍSZLET: tompított színek, méz nincs rajta; kivétel a lámpa fénye (játéktárgy-állapot: opts.on).
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z, a hátuk −Z. Lépték: 1 egység ≈ 0,5 m.
//  bookcase 2,1 × 0,7 × 3 (a játékban face:'n' → ry = 0°; a hátlap a falnál) · floorLamp 0,6 × 0,6 × 3,4 · roomPlant 0,6 × 0,6 × 1,2 (a játék opts.size-ja: a kész modellt méretezd).
//  bookcase opts: variant 0…3 (a könyvek elrendezése) · stock:false = üres váz · color: a fa színe. Elemszám: váz 3 + 4 könyvszín-csoport + 3 apróság (cserepes pozsgás 2, képkeret 1) = 10.
//  floorLamp opts: on (a búra világít: melegen, krémbe hajló narancs; ki: tört krém). Elemszám 4.  roomPlant opts: seed. Elemszám 5.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-nappali-diszlet.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, color, shift, up, block, ico, rng } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k), wood = P => mix(mix(P.wood, P.stone, 0.7), P.cream, 0.15), soft = P => mix(P.graphite, P.cream, 0.25);

  // ================= KÖNYVESPOLC =================
  // nyitott könyvespolc (2,1 × 0,7 × 3): oldallapok, hátlap, öt deszka; négy rekeszben álló és dőlő könyvek négy tompa színben, a felső rekeszben cserepes pozsgás és egy képkeret.
  // A könyvek vastagsága és magassága változik (opts.variant: más sorrend). Deszkák felső síkja: 0,15 · 0,84 · 1,53 · 2,22 · 2,91.
  function bookcase(K, o){
    o = o || {}; const P = pal(K, o), w = 2.1, d = 0.7, h = 3, v = (((o.variant | 0) % 4) + 4) % 4, R = rng(11 + v * 7), m = K.model(), c = color(P, o.color, null) || wood(P), iw = w - 0.1;
    const ys = [0.1, 0.79, 1.48, 2.17, 2.86];
    m.add([-1, 1].flatMap(s => shift(slab(K, 0.05, h, d), s * (w / 2 - 0.025), 0, 0)), { color:c });
    m.add(shift(slab(K, iw, h - 0.05, 0.03), 0, 0.05, -d / 2 + 0.015), { color:mix(c, P.cream, 0.6) });
    m.add(ys.flatMap(y => shift(slab(K, iw, 0.05, d - 0.03), 0, y, 0.015)), { color:c });
    if(o.stock === false) return m;
    const col = [mix(P.leaf, P.cream, 0.5), mix(P.red, P.cream, 0.45), mix(mix(P.water, P.graphite, 0.35), P.cream, 0.15), mix(P.white, P.cream, 0.6)], groups = col.map(() => []);
    const fill = [0.92, 0.7, 0.82, 0.55], span = r => r < 3 ? [-iw / 2 + 0.06, -iw / 2 + 0.06 + iw * fill[(r + v) % 4] - 0.12] : [0.3, iw / 2 - 0.06];   // a felső rekeszben a bal oldalon a díszek állnak
    for(let r = 0; r < 4; r++){
      let [x, end] = span(r), i = r + v;
      while(x < end - 0.1){ const t = 0.06 + R() * 0.06, hh = 0.38 + R() * 0.16, k = (i++ + (R() > 0.7 ? 1 : 0)) % 4;
        groups[k].push(shift(slab(K, t, hh, 0.38 + R() * 0.06), x + t / 2, ys[r] + 0.05, 0.05)); x += t + 0.004; }
      if(r !== 3 && r === v % 3){ const k = (r + 2) % 4;                                              // egy dőlő könyv a sor végén
        groups[k].push(FM.shape.bake(K, slab(K, 0.07, 0.42, 0.38), { r:[0, 0, -16] }).map(tr => tr.map(p => [p[0] + x + 0.1, p[1] + ys[r] + 0.05, p[2] + 0.05]))); }
    }
    groups.forEach((g, k) => { if(g.length) m.add(g.flat(), { color:col[k] }); });
    const top = ys[4] - 0.69 + 0.05;
    m.add(up(K, 0.12, 0.09, 0.15, 8), { color:col[1], t:[-0.55, top, 0.04] });
    m.add(ico(K, 0.1, 0).map(t => t.map(p => [p[0] - 0.55, p[1] * 1.3 + top + 0.24, p[2] + 0.04])), { color:col[0] });
    m.add(shift(slab(K, 0.34, 0.26, 0.03), 0.0, top, 0.12), { color:col[2], r:[0, 0, 0] });
    return m;
  }

  // ================= ÁLLÓLÁMPA =================
  // állólámpa (0,6 × 0,6 × 3,4): nyolcszögű talp, vékony szár, kúpos búra. opts.on: a búra világít (meleg, krémbe hajló narancs; ki: tört krém). A játékban nincs külön pontfény: a búra maga mutatja.
  function floorLamp(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), on = !!o.on, shade = on ? mix(P.orange, P.cream, 0.42) : mix(P.stone, P.cream, 0.5), pole = mix(wood(P), P.soil, 0.3), bulb = on ? mix(P.cream, P.orange, 0.15) : mix(shade, F().INK, 0.18);
    m.add(up(K, 0.27, 0.3, 0.05, 8), { color:soft(P) }); m.add(up(K, 0.1, 0.17, 0.06, 8), { color:soft(P), t:[0, 0.05, 0] });          // nehéz, lépcsős talp
    m.add(up(K, 0.042, 0.052, 2.8, 6), { color:pole, t:[0, 0.11, 0] });                                                               // vastagabb szár
    m.add(K.lathe([[0.3, 2.85], [0.2, 3.4], [0.175, 3.4], [0.27, 2.87], [0.3, 2.85]], 8), { color:shade });                           // fölül nyitott ernyő
    m.add(up(K, 0.27, 0.27, 0.02, 8), { color:bulb, t:[0, 2.88, 0] }); m.add(shift(ico(K, 0.09, 0), 0, 3.08, 0), { color:bulb });    // fényszóró lap + izzó
    m.add(up(K, 0.05, 0.05, 0.1, 6), { color:pole, t:[0, 2.9, 0] });                                                                  // foglalat
    m.add(up(K, 0.008, 0.008, 0.48, 4), { color:pole, t:[0.2, 2.4, 0] }); m.add(shift(ico(K, 0.03, 0), 0.2, 2.38, 0), { color:soft(P) });   // húzózsinór gombbal
    return m;
  }

  // ================= SZOBANÖVÉNY =================
  // szobanövény cserépben (0,6 × 0,6 × 1,2): terrakotta cserép, föld, hajló törzs és öt nagy, lapított levél két zöldben. opts.seed: a levelek állása.
  function roomPlant(K, o){
    o = o || {}; const P = pal(K, o), R = rng(o.seed || 5), m = K.model(), g1 = mix(P.leaf, P.cream, 0.15), g2 = mix(P.forest, P.leaf, 0.4), leaf = FM.shape.leaf;
    FM.shape.plantPot(m, K, { r:0.24, h:0.4, color:mix(P.orange, P.cream, 0.55), soil:P.soil });                                         // peremes cserép alátéttel, földdel
    m.add(up(K, 0.025, 0.04, 0.595, 6), { color:P.trunk, t:[0, 0.405, 0] });
    // levelek a száron: [magasság, irány°, emelkedés°, hossz, szélesség, szín] – nyeles, középen hajtott, a csúcsuk lehajlik
    const L = [[0.99, 20, 78, 0.19, 0.12, g1], [0.9, 90, 24, 0.37, 0.2, g2], [0.82, -90, 30, 0.34, 0.2, g1], [0.74, 0, 40, 0.31, 0.19, g2], [0.67, 180, 40, 0.3, 0.19, g1], [0.6, 50, 14, 0.3, 0.18, g1], [0.55, -130, 14, 0.3, 0.18, g2], [0.78, 140, 48, 0.26, 0.17, g2], [0.86, -40, 52, 0.26, 0.16, g1]];
    for(const [y, yaw, pitch, len, w, c] of L) m.add(leaf(K, len, w, { droop:len * 0.16, wide:0.4 }), { color:c, r:[-pitch - (R() - 0.5) * 6, yaw, 0], t:[0, y, 0] });
    return m;
  }

  Object.assign(FM, { bookcase, floorLamp, roomPlant });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
