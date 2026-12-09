// ============================================================
//  F KERT – ÉLŐHELY I. – madáritató, etető, függő etető, ülőág, odú, madár (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom kertje (docs/jatek-iranyelvek.md 4a., 7.). Méz nincs a modelleken (az a kiemelésé); minden szín a palettából + mix.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Lépték: a játék egysége (1 egység ≈ 0,5 m).
//  birdBath ø 1,2 × 0,92: talp, oszlop, sekély tál. opts.water: true = friss, világos vízfelszín két fénygyűrűvel · false (alap) = üres, száraz tál, rajta két száraz levél.
//  birdFeeder 1,3 × 2,85 × 1,2: oszlop, deszkatálca magokkal, négy tartóléc, piros-barna tető. hangingFeeder 1,5 × 2,67 × 0,42: karó, kereszt-kar; az egyiken magoszlop, a másikon faggyúgolyó hálóban.
//  birdPerch 1,4 × 1,52 × 0,52: ágas ülőág köves talpon, vízszintes ülőrúddal. nestBox 0,62 × 0,92 × 0,67 (a tetővel): odú, az ORIGÓ a hátlap közepe (fára szerelhető; a hátlap y −0,45 … 0,45, a test y −0,31 … 0,31).
//  bird opts.kind: 'tit' (széncinege: sötét fej, fehér pofa, zöld hát, sárgászöld has) | 'sparrow' (házi verébféle: barna hát, szürkésbarna has, sötét bóbita-torokfolt). 0,48 hosszú (csőrtől a farokig) × 0,29 magas × 0,18 széles, talp y = 0.
//   opts.parts → { body, wingL, wingR, pivots } (a szárny a SAJÁT zsanérjához mérve; a helyük pivots[név]; a szárny nyugalmi állapotban lelóg a test mellett (−Y), a Z tengely körül forgatva kitárul).
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kert-elohely.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, rod, ico, bake } = FM.shape;
  const mix = (a, b, k) => F().mix(a, b, k), slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);
  const plank = P => mix(P.wood, P.soil, 0.5), bark = P => mix(P.wood, P.trunk, 0.6), ink = P => mix(P.trunk, F().INK, 0.3), steel = P => mix(P.graphite, P.cream, 0.12);
  const lightStone = P => mix(P.stone, P.cream, 0.5), row = (n, f) => Array.from({ length:n }, (_, i) => f(i)), seedCol = P => mix(P.soil, P.orange, 0.3), roof = P => mix(P.red, P.soil, 0.5);

  // ================= MADÁRITATÓ =================
  function birdBath(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), st = lightStone(P), wat = mix(P.water, F().INK, 0.45);
    m.add(up(K, 0.34, 0.38, 0.08, 8), { color:st });
    m.add(up(K, 0.15, 0.2, 0.5, 8), { color:st, t:[0, 0.08, 0] });
    m.add(K.lathe([[0.17, 0.55], [0.58, 0.8], [0.6, 0.9]], 8), { color:st });
    if(o.water){
      m.add(up(K, 0.5, 0.5, 0.02, 8), { color:wat, t:[0, 0.9, 0] });
      m.add(K.lathe([[0.3, 0.92], [0.3, 0.925]], 8), { color:mix(wat, P.white, 0.55) });
      m.add(up(K, 0.14, 0.14, 0.012, 8), { color:mix(wat, P.white, 0.55), t:[0.12, 0.92, -0.1] });
    } else {
      m.add(up(K, 0.5, 0.5, 0.02, 8), { color:mix(P.stone, P.soil, 0.78), t:[0, 0.9, 0] });
      m.add(ico(K, 0.1, 0), { color:P.orange, s:[1.3, 0.12, 1], t:[0.14, 0.93, 0.08] }); m.add(ico(K, 0.08, 0), { color:mix(P.orange, P.soil, 0.5), s:[1.2, 0.12, 1], t:[-0.2, 0.93, -0.1] });
    }
    return m;
  }

  // ================= OSZLOPOS ETETŐ =================
  function birdFeeder(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wd = plank(P), dk = mix(wd, P.trunk, 0.4);
    m.add(up(K, 0.075, 0.1, 2.0, 6), { color:bark(P) });
    m.add(block(K, 0.5, 0.07, 0.5, 0.02), { color:dk });
    m.add(block(K, 1.2, 0.08, 1.2, 0.025), { color:wd, t:[0, 2.0, 0] });
    m.add(slab(K, 1.04, 0.05, 1.04), { color:seedCol(P), t:[0, 2.08, 0] });
    m.add(ico(K, 0.34, 1), { color:seedCol(P), s:[1, 0.32, 1], t:[0, 2.12, 0] });
    m.add(row(4, i => shift(slab(K, 0.07, 0.5, 0.07), (i % 2 ? 1 : -1) * 0.52, 2.08, (i < 2 ? 1 : -1) * 0.52)).flat(), { color:dk });
    m.add(K.hull([[-0.65, 0, 0.58], [0.65, 0, 0.58], [-0.65, 0, -0.58], [0.65, 0, -0.58], [-0.65, 0.27, 0], [0.65, 0.27, 0]]), { color:roof(P), t:[0, 2.58, 0] });
    return m;
  }

  // ================= FÜGGŐ ETETŐ =================
  function hangingFeeder(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), st = steel(P), seeds = seedCol(P), glass = mix(P.water, P.white, 0.6), ball = mix(P.stone, P.cream, 0.5);
    m.add(up(K, 0.04, 0.05, 2.6, 6), { color:st });
    m.add(block(K, 0.42, 0.06, 0.42, 0.02), { color:st });
    rod(m, K, [-0.55, 2.6, 0], [0.55, 2.6, 0], 0.035, 6, st);
    m.add(row(2, i => shift(ico(K, 0.06, 0), (i ? 1 : -1) * 0.58, 2.62, 0)).flat(), { color:st });
    m.add(row(2, i => shift(up(K, 0.012, 0.012, 0.36, 4), (i ? 1 : -1) * 0.55, 2.24, 0)).flat(), { color:ink(P) });
    m.add(up(K, 0.17, 0.17, 0.74, 8), { color:glass, t:[0.55, 1.5, 0] });
    m.add(up(K, 0.12, 0.12, 0.34, 8), { color:seeds, t:[0.55, 1.5, 0] });
    m.add([up(K, 0.2, 0.2, 0.06, 8), shift(up(K, 0.2, 0.2, 0.06, 8), 0, 0.68, 0)].flat(), { color:ink(P), t:[0.55, 1.5, 0] });
    rod(m, K, [0.31, 1.62, 0], [0.79, 1.62, 0], 0.02, 5, ink(P));
    m.add(ico(K, 0.18, 1), { color:ball, s:[1, 1.05, 1], t:[-0.55, 2.04, 0] });
    m.add(up(K, 0.05, 0.1, 0.08, 6), { color:P.red, t:[-0.55, 2.16, 0] });
    return m;
  }

  // ================= ÜLŐÁG =================
  function birdPerch(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), b = bark(P), tw = mix(b, P.soil, 0.35), rk = mix(P.stone, P.graphite, 0.55);
    m.add(up(K, 0.2, 0.26, 0.1, 8), { color:rk });
    rod(m, K, [0, 0.05, 0], [0.04, 1.0, 0], 0.07, 6, b);
    rod(m, K, [0.04, 1.0, 0], [-0.32, 1.42, 0.04], 0.045, 5, b); rod(m, K, [0.04, 1.0, 0], [0.3, 1.5, -0.04], 0.04, 5, b);
    rod(m, K, [-0.55, 0.9, 0.02], [0.62, 0.95, 0.0], 0.055, 6, tw);
    rod(m, K, [0.62, 0.95, 0.0], [0.72, 1.22, 0.02], 0.03, 5, tw); rod(m, K, [-0.55, 0.9, 0.02], [-0.62, 0.72, 0.04], 0.03, 5, tw);
    m.add(row(2, i => bake(K, ico(K, 0.12, 0), { s:[1.2, 0.7, 1], t:[i ? 0.2 : -0.24, 0.08, i ? 0.12 : -0.08] })).flat(), { color:rk });
    return m;
  }

  // ================= ODÚ =================
  function nestBox(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wd = plank(P), dk = ink(P);
    m.add(block(K, 0.34, 0.92, 0.04, 0.012), { color:bark(P), t:[0, -0.46, -0.02] });
    m.add(block(K, 0.5, 0.62, 0.42, 0.02), { color:wd, t:[0, -0.31, 0.02] });
    m.add(slab(K, 0.62, 0.05, 0.58), { color:mix(P.forest, P.trunk, 0.25), t:[0, 0.32, 0.17], r:[10, 0, 0] });
    m.add(up(K, 0.14, 0.14, 0.02, 8), { color:mix(wd, P.cream, 0.3), t:[0, 0.04, 0.44], r:[90, 0, 0] });
    m.add(up(K, 0.09, 0.09, 0.03, 8), { color:dk, t:[0, 0.04, 0.45], r:[90, 0, 0] });
    m.add(row(2, i => shift(slab(K, 0.46, 0.012, 0.012), 0, i ? 0.0 : -0.17, 0.45)).flat(), { color:mix(wd, P.trunk, 0.45), t:[0, 0, 0] });
    return m;
  }

  // ================= MADÁR =================
  // két faj; a szárnyak külön részek (a játék mozgatja): zsanér a váll tetején (±0,066, 0,2, 0,02), a szárny lelóg és hátrafelé nyúlik
  function wingPart(K, c, sx){
    const p = [[0, 0, 0.06], [0.026, 0, 0.045], [0, 0, -0.06], [0.026, 0, -0.05], [0.004, -0.085, 0], [0.024, -0.07, -0.01], [0.012, -0.045, -0.17]].map(([x, y, z]) => [x * sx, y, z]);
    const w = K.model(); w.add(K.hull(p), { color:c }); return w;
  }
  function bird(K, o){
    o = o || {}; const P = pal(K, o), tit = o.kind !== 'sparrow', m = K.model(), pivots = { wingL:[0.066, 0.2, 0.02], wingR:[-0.066, 0.2, 0.02] };
    const back = tit ? mix(P.leaf, P.forest, 0.3) : mix(P.soil, P.orange, 0.25), belly = tit ? mix(P.leafLight, P.orange, 0.2) : mix(P.stone, P.soil, 0.35);
    const head = tit ? P.graphite : mix(P.soil, P.trunk, 0.35), wc = tit ? mix(P.graphite, P.leaf, 0.2) : mix(P.soil, P.trunk, 0.25), tail = tit ? P.graphite : wc;
    const beak = tit ? P.graphite : mix(P.stone, P.soil, 0.6);
    m.add(ico(K, 0.1, 1), { color:back, s:[0.9, 0.8, 1.45], t:[0, 0.15, 0] });
    m.add(ico(K, 0.095, 1), { color:belly, s:[0.86, 0.7, 1.35], t:[0, 0.115, 0.015] });
    m.add(shift(ico(K, 0.068, 1), 0, 0.225, 0.13), { color:head });
    m.add(row(2, i => shift(ico(K, 0.024, 0), (i ? 1 : -1) * 0.056, 0.212, 0.15)).flat(), { color:tit ? P.white : mix(P.stone, P.cream, 0.3) });
    if(!tit) m.add(shift(ico(K, 0.03, 0), 0, 0.185, 0.17), { color:P.graphite });
    m.add(K.cylinder(0, 0.017, 0.05, 5), { color:beak, t:[0, 0.215, 0.215], r:[90, 0, 0] });
    m.add(K.hull([[-0.03, 0, 0.0], [0.03, 0, 0.0], [-0.045, -0.035, -0.14], [0.045, -0.035, -0.14], [-0.03, 0.02, 0.0], [0.03, 0.02, 0.0], [-0.045, -0.012, -0.14], [0.045, -0.012, -0.14]]), { color:tail, t:[0, 0.17, -0.1] });
    m.add(row(2, i => bake(K, K.cylinder(0.008, 0.008, 0.1, 4), { t:[(i ? 1 : -1) * 0.03, 0.05, 0.0] })).flat(), { color:tit ? mix(P.graphite, P.cream, 0.1) : beak });
    const wl = wingPart(K, wc, 1), wr = wingPart(K, wc, -1);
    if(o.parts) return { body:m, wingL:wl, wingR:wr, pivots };
    return m.merge(wl, { t:pivots.wingL }).merge(wr, { t:pivots.wingR });
  }

  Object.assign(FM, { birdBath, birdFeeder, hangingFeeder, birdPerch, nestBox, bird });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
