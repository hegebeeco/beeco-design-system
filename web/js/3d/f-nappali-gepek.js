// ============================================================
//  F NAPPALI – JÁTÉKTÁRGYAK – TV, router, fali termosztát, villanyóra (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom nappalija (docs/jatek-iranyelvek.md 4a.). Játéktárgyak: az állapotuk a tárgyon látszik (7. pont), szám és felirat nincs. Méz nincs rajtuk.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, az eleje +Z. Lépték: 1 egység ≈ 0,5 m.
//  tv 1,9 × 0,5 × 1,3 (talp y = 0; a TV-szekrény tetejére, y = 1,0): opts.standby (piros készenléti fénypont a keret alján) · opts.on (világító képernyő: ég, domb; a fénypont ilyenkor nincs) · egyik sem: sötét képernyő, fény nélkül.
//    A játék „okos” állapota: a TV kikapcsolt (sötét, fénypont nélkül) + mellette F_MODELS.powerStrip({ on:false, plugs:1 }) – az elosztó kapcsolója: be = piros és átbillen, ki = sötét piros, a másik irányba billen.
//  router 0,4 × 0,2 × 0,3 (talp y = 0): lapos doboz, két antenna, elöl négy jelzőfény. opts.on: a fények zöldek (egy narancs), kikapcsolva sötétszürkék.
//  wallThermostat 0,15 × 0,2 × 0,03 (X × Y × Z): az ORIGÓ a hátlap közepe (z = 0 a fal síkja, az eleje +Z; a játékban a pos a doboz közepe). Az állapot kijelzősávval: opts.temp (°C, alapból 22):
//    hat jelzőoszlop 18–23 °C-ig, emelkedő magassággal; annyi világít, amennyi a hőfok (22 → öt, 21 → négy). 22 és felette narancsos, 21 és alatta zöld (az ingyenes lépés).
//  electricMeter 0,92 × 0,62 × 0,1 (X × Y × Z): a mérőtábla, az ORIGÓ a hátlap közepe (z = 0 a fal síkja, a játék merotabla-pontja). Hátlap, kerek mérőóra számlálóablakkal (öt számjegy-sáv, szám nélkül), mellette biztosítékdoboz.
//    opts.notebook: a tábla alatt zsinóron lógó jegyzetfüzet és ceruza (a modell ilyenkor y = −0,31 … −0,63 között is nyúlik).
//  Elemszám: tv 4 (bekapcsolva 5) · router 5 · wallThermostat 6 · electricMeter 8 (jegyzetfüzettel 12).
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-nappali-gepek.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, bake } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k), offWhite = P => mix(P.white, P.cream, 0.6), dark = (P, k) => mix(P.graphite, F().INK, k == null ? 0.4 : k);
  const warm = P => mix(P.orange, P.cream, 0.35), cl = v => Math.max(0, Math.min(1, +v || 0));

  // ================= TV =================
  // lapos TV (1,9 × 0,5 × 1,3) két lábbal: sötét keret, a képernyő (kikapcsolva szinte fekete; bekapcsolva halvány ég és egy zöld domb), alul a készenléti fénypont. Az eleje +Z; a talp y = 0, a panel y 0,2 … 1,3.
  function tv(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), on = !!o.on, W = 1.9, H = 1.1, y0 = 0.2, c = mix(P.graphite, F().INK, 0.3), back = mix(P.graphite, F().INK, 0.55), scr = on ? mix(P.water, P.cream, 0.55) : mix(P.graphite, F().INK, 0.8);
    m.add(block(K, W, H, 0.07, 0.02), { color:c, t:[0, y0, 0] });                                                    // keskeny káva
    m.add(slab(K, W - 0.08, H - 0.14, 0.012), { color:scr, t:[0, y0 + 0.1, 0.036] });                                // képernyő: fönt és oldalt vékony káva, alul áll
    if(on) m.add(slab(K, W - 0.08, 0.3, 0.01), { color:mix(P.leaf, P.cream, 0.2), t:[0, y0 + 0.1, 0.045] });
    else m.add([[[-0.9, 1.24, 0.046], [-0.9, 0.84, 0.046], [-0.4, 1.24, 0.046]]], { color:mix(scr, P.stone, 0.16) });   // fényfolt a kikapcsolt üvegen
    m.add(block(K, 1.1, 0.62, 0.09, 0.03), { color:back, t:[0, y0 + 0.2, -0.075] });                                 // a hátlap domborulata
    m.add(slab(K, 0.22, y0 + 0.06, 0.07), { color:back, t:[0, 0.03, -0.07] });                                       // nyak
    m.add(block(K, 0.86, 0.035, 0.3, 0.012), { color:c, t:[0, 0, -0.02] });                                          // talp
    m.add(slab(K, 0.14, 0.016, 0.008), { color:mix(c, P.stone, 0.45), t:[0, y0 + 0.042, 0.036] });                   // márkajel
    m.add(slab(K, 0.08, 0.035, 0.01), { color:o.standby && !on ? P.red : back, t:[0.82, y0 + 0.033, 0.036] });       // készenléti lámpa
    return m;
  }

  // ================= ROUTER =================
  // wifi-router (0,4 × 0,2 × 0,3): lapos fehér doboz, két döntött antenna, elöl négy jelzőfény. opts.on: zöld fények (a negyedik narancs); kikapcsolva sötétszürke.
  function router(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), on = !!o.on, ant = dark(P, 0.3);
    m.add(block(K, 0.4, 0.07, 0.3, 0.02), { color:offWhite(P), t:[0, 0.01, 0] });
    m.add([-1, 1].flatMap(s => bake(K, up(K, 0.014, 0.018, 0.12, 6), { r:[-8, 0, -s * 8] }).map(t => t.map(p => [p[0] + s * 0.15, p[1] + 0.08, p[2] - 0.1]))), { color:ant });
    m.add(row4(K, 0), { color:on ? P.leafLight : dark(P, 0.1) });
    m.add(row4(K, 3), { color:on ? P.orange : dark(P, 0.1) });
    m.add(slab(K, 0.34, 0.012, 0.3), { color:mix(offWhite(P), P.graphite, 0.25), t:[0, 0.0, 0] });
    return m;
  }
  const row4 = (K, only) => [0, 1, 2, 3].filter(i => (only === 3 ? i === 3 : i < 3)).flatMap(i => shift(slab(K, 0.045, 0.02, 0.02), -0.1 + i * 0.075, 0.055, 0.15));

  // ================= FALI TERMOSZTÁT =================
  // fali termosztát (0,15 × 0,2 × 0,03; origó = a hátlap közepe): törtfehér ház, sötét kijelző hat emelkedő oszloppal (a hőfok sávja), alatta tárcsa mutatóval. opts.temp: 18…23 (alapból 22).
  function wallThermostat(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), t = Math.max(18, Math.min(23, Math.round(o.temp == null ? 22 : o.temp))), lit = t - 17, hot = t >= 22 ? P.orange : P.leafLight, bg = dark(P, 0.35);
    const bars = i => shift(K.box(0.013, 0.014 + i * 0.006, 0.006), -0.0475 + i * 0.019, 0.015 + (0.014 + i * 0.006) / 2, 0);
    m.add(K.chamferBox(0.15, 0.2, 0.03, 0.01), { color:offWhite(P), t:[0, 0, 0.015] });
    m.add(K.box(0.12, 0.07, 0.01), { color:bg, t:[0, 0.04, 0.034] });
    m.add([0, 1, 2, 3, 4, 5].filter(i => i < lit).flatMap(bars), { color:hot, t:[0, 0, 0.04] });
    m.add([0, 1, 2, 3, 4, 5].filter(i => i >= lit).flatMap(bars), { color:mix(bg, P.cream, 0.18), t:[0, 0, 0.04] });
    m.add(K.cylinder(0.035, 0.035, 0.014, 8), { color:mix(P.stone, P.graphite, 0.3), r:[90, 0, 0], t:[0, -0.055, 0.034] });
    m.add(slab(K, 0.008, 0.028, 0.006), { color:hot, r:[0, 0, (t - 20.5) * -22], t:[0, -0.055, 0.044] });
    return m;
  }

  // ================= VILLANYÓRA =================
  // mérőtábla (0,92 × 0,62 × 0,1; origó = a hátlap közepe): törtfehér hátlap, rajta kerek mérőóra, a számlálóablak öt számjegy-sávval (szám nélkül), forgótárcsa-rés, jobbra biztosítékdoboz három kapcsolóval.
  // opts.notebook: a tábla alatt zsinóron lógó jegyzetfüzet (zsálya fedél, krém lapok) és ceruza.
  function electricMeter(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), plate = mix(P.stone, P.cream, 0.5), g = dark(P, 0.2), W = 0.92, H = 0.62, bx = (w, h, d, c, x, y, z) => m.add(K.box(w, h, d), { color:c, t:[x, y, z] });
    m.add(K.chamferBox(W, H, 0.04, 0.02), { color:plate, t:[0, 0, 0.02] });
    m.add(K.cylinder(0.2, 0.2, 0.06, 8), { color:offWhite(P), r:[90, 0, 22.5], t:[-0.17, 0.03, 0.07] });
    bx(0.22, 0.07, 0.01, g, -0.17, 0.1, 0.105);
    m.add([0, 1, 2, 3, 4].flatMap(i => shift(K.box(0.03, 0.045, 0.006), -0.08 + i * 0.04, 0, 0)), { color:P.cream, t:[-0.17, 0.1, 0.111] });
    bx(0.2, 0.025, 0.006, mix(P.red, P.cream, 0.25), -0.17, -0.04, 0.103);
    m.add(K.chamferBox(0.3, 0.46, 0.05, 0.012), { color:offWhite(P), t:[0.27, 0, 0.065] });
    m.add([-1, 0, 1].flatMap(i => shift(K.box(0.05, 0.12, 0.03), i * 0.08, 0, 0)), { color:g, t:[0.27, 0.07, 0.1] });
    bx(0.26, 0.014, 0.012, g, 0.27, -0.12, 0.092);
    if(o.notebook){
      m.add(K.box(0.012, 0.2, 0.01), { color:g, t:[-0.3, -H / 2 - 0.1, 0.045] });
      m.add(K.chamferBox(0.17, 0.23, 0.025, 0.008), { color:mix(P.leaf, P.cream, 0.45), t:[-0.3, -H / 2 - 0.31, 0.05] });
      bx(0.14, 0.2, 0.015, P.cream, -0.3, -H / 2 - 0.31, 0.068);
      m.add(bake(K, up(K, 0.008, 0.008, 0.22, 6), { r:[0, 0, -20] }).map(t => t.map(p => [p[0] - 0.12, p[1] - H / 2 - 0.42, p[2] + 0.085])), { color:mix(P.wood, P.cream, 0.1) });
    }
    return m;
  }

  Object.assign(FM, { tv, router, wallThermostat, electricMeter });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
