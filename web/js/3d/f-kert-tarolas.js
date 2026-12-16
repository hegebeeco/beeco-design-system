// ============================================================
//  F KERT – KERÉKPÁR, TÁROLÁS, BURKOLAT, VÍZ – bike, bikeRack, woodStore, paving, downpipe, pathStone (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom kertjének lépései (haz.json / targyak.json: kerekpartarolo, tuzifa_szaraz, burkolat, esoviz). Méret ≈ 1 m. Méz nincs rajta.
//  Az állapot a tárgyon látszik, szám nélkül. Helyi tengelyek: Y fel, talp y = 0; a kerékpár és a tároló kivétele: a hosszuk az X mentén fut (mint a haz.json w > d), az eleje +X.
//  bike 1,4 × 1,05 × 0,4 (a hosszán X, első kerék +X): opts.flat (a hátsó kerék lapos: ernyedt, alacsony gumi, kilátszó felni), opts.color (színszerep: 'water' alapból, 'red', 'leaf') · bikeRack 1,9 × 1,9 × 3,0
//  (fedett, zárható: hátfal −X, a nyitott oldal +X; három kerékpár fér be az X irányban, Z mentén sorban) · woodStore 2,0 × 1,5 × 1,0, opts.state 'tarp' (fa a földön, ponyva alatt) | 'shed'
//  (fedett, oldalt nyitott, a földtől elemelt tároló, rendezett hasábokkal) · paving opts.state 'concrete' (tömör lap, csak lefolyórés) | 'permeable' (hézagos lapok, fű a hézagban), opts.w/d (3,2 × 3,2)
//  downpipe: FALRA szerelt, az origó a hátlap közepe (a fal z = 0 síkja, az eleje +Z), y −2,0 (talaj) … +1,75 (ereszcsatorna); opts.state 'drain' (a betonlapra vezet) | 'lawn' (a zöld felé fordított könyök, kavicságy)
//  pathStone Ø0,65 × 0,09: opts.v 0 (hatszög) | 1 (négyszög) | 2 (lapított kő).
//  Elemszám: bike 15 · bikeRack 12 · woodStore tarp 17 / shed 24 · paving concrete 4 / permeable 21 · downpipe drain 11 / lawn 15 · pathStone 2.
//  Betöltési sorrend: 3d/f-modellek.js és f-kert-butor.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kert-tarolas.js: előbb a 3d/f-modellek.js töltődjön be');
  if(!FM.gardenTones && node) require('./f-kert-butor.js');
  const { pal, color, shift, up, block, rod, dodeca } = FM.shape;
  const mix = (a, b, k) => F().mix(a, b, k), tones = P => FM.gardenTones(P), slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);
  const lightConcrete = (P, k) => mix(P.stone, P.cream, k == null ? 0.5 : k);

  // ================= KERÉKPÁR =================
  // kerékpár oldalnézetben (X mentén): sötét gumi, világos felnitárcsa, színes váz (cső-rudak), kormány, nyereg, lánctányér. flat: a hátsó gumi lapított és szélesebb, a felni leér (a kerék „félig lefújt”)
  function bike(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), fr = color(P, o.color, null) || mix(P.water, P.graphite, 0.55), tyre = mix(P.graphite, F().INK, 0.3), rim = lightConcrete(P, 0.6), ry = o.flat ? 0.31 : 0.35;
    const wheel = (x, y, flat) => FM.shape.spokeWheel(m, K, [x, y, 0], { r:0.35, tube:0.05, tyre, rim:flat ? null : rim, spoke:rim, hub:T.metal, s:flat ? [1.18, 1.4, 0.78] : null, spokeR:flat ? 0.2 : 0.25, th:0.016, w:0.1 });
    wheel(-0.55, ry, o.flat); wheel(0.55, 0.35, false);
    const bb = [-0.08, 0.3, 0], seat = [-0.3, 0.82, 0], head = [0.4, 0.82, 0], rear = [-0.55, ry, 0], front = [0.55, 0.35, 0];
    rod(m, K, bb, seat, 0.03, 6, fr); rod(m, K, seat, head, 0.03, 6, fr); rod(m, K, bb, [0.42, 0.7, 0], 0.03, 6, fr); rod(m, K, [0.435, 0.64, 0], [0.39, 0.9, 0], 0.036, 6, fr);   // váz + fejcső
    for(const z of [-0.055, 0.055]){                                                                                                    // a kereket két oldalról fogó villák
      rod(m, K, [bb[0], bb[1], z * 0.6], [rear[0], rear[1], z], 0.018, 5, fr); rod(m, K, [seat[0], seat[1] - 0.04, z * 0.5], [rear[0], rear[1], z], 0.016, 5, fr);
      rod(m, K, [0.43, 0.68, z], [front[0], front[1], z], 0.02, 5, fr);
    }
    for(const [cx, cy, a0] of [[-0.55, ry, 45], [0.55, 0.35, 55]]) for(let i = 0; i < 3; i++){                                           // sárvédők (három lapból hajló ív)
      const d = a0 + i * 40, a = d * Math.PI / 180; m.add(K.box(0.27, 0.014, 0.068), { color:fr, r:[0, 0, d + 90], t:[cx + Math.cos(a) * 0.385, cy + Math.sin(a) * 0.385, 0] });
    }
    rod(m, K, head, [0.37, 1.0, 0], 0.03, 6, tyre); rod(m, K, [0.37, 1.0, -0.14], [0.37, 1.0, 0.14], 0.02, 6, T.metal);                 // kormányszár, kormány
    for(const s of [-1, 1]) rod(m, K, [0.37, 1.0, s * 0.12], [0.37, 1.0, s * 0.2], 0.03, 6, tyre);                                       // markolatok
    rod(m, K, seat, [-0.32, 0.92, 0], 0.025, 6, T.metal);
    m.add(K.hull([[-0.45, 0.93, -0.075], [-0.45, 0.93, 0.075], [-0.45, 0.985, -0.06], [-0.45, 0.985, 0.06], [-0.18, 0.95, -0.02], [-0.18, 0.95, 0.02], [-0.18, 0.985, -0.015], [-0.18, 0.985, 0.015]]), { color:tyre });   // nyereg: hátul széles, elöl keskeny
    m.add(K.cylinder(0.1, 0.1, 0.02, 8), { color:T.metal, r:[90, 0, 0], t:[bb[0], bb[1], 0.065] });                                      // lánckerék
    for(const s of [-1, 1]){ const e = [bb[0] + s * 0.09, bb[1] - s * 0.13, s * 0.085];                                                  // hajtókar + pedál
      rod(m, K, [bb[0], bb[1], s * 0.085], e, 0.014, 5, T.metal); m.add(K.box(0.11, 0.026, 0.085), { color:tyre, t:[e[0], e[1], s * 0.14] }); }
    for(const dy of [0.085, -0.085]) rod(m, K, [bb[0], bb[1] + dy, 0.065], [rear[0], rear[1] + dy * 0.4, 0.065], 0.008, 4, tyre);       // lánc
    m.add(K.box(0.05, 0.06, 0.07), { color:P.cream, t:[0.47, 0.86, 0] });                                                                // első lámpa
    return m;
  }

  // ================= KERÉKPÁRTÁROLÓ =================
  // fedett, zárható tároló: betonlap, négy vastag oszlop, enyhén lejtős tető peremmel, deszkás hátfal (−X), első-kerék sín (+X oldal) és zárható rúd. A nyitott oldal +X.
  function bikeRack(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), roof = mix(P.forest, P.graphite, 0.45), wood = mix(P.wood, P.trunk, 0.45);
    m.add(slab(K, 1.9, 0.05, 3.0), { color:lightConcrete(P, 0.4) });
    for(const x of [-0.85, 0.85]) for(const z of [-1.4, 1.4]) rod(m, K, [x, 0.05, z], [x, 1.9, z], 0.075, 6, T.frame);
    m.add(K.box(2.2, 0.08, 3.2), { color:roof, r:[0, 0, 5.7], t:[0, 1.92, 0] });
    m.add(K.chamferBox(0.1, 0.2, 3.2, 0.02), { color:T.frame, t:[1.08, 1.84, 0] });
    m.add(K.box(0.05, 1.3, 2.8), { color:wood, t:[-0.87, 0.7, 0] });
    m.add(block(K, 0.1, 0.16, 2.8, 0.02), { color:T.metal, t:[0.62, 0.05, 0] });
    rod(m, K, [-0.7, 0.55, -1.4], [-0.7, 0.55, 1.4], 0.04, 6, T.metal);
    for(const z of [-1.4, 1.4]) m.add(K.box(0.1, 0.07, 0.1), { color:T.metal, t:[-0.8, 0.55, z * 0.93] });
    return m;
  }

  // ================= FATÁROLÓ =================
  // tűzifa. 'tarp': a fa a földön, nedves sötét talajon, két ponyvalap fedi, kövek tartják, a hasábok végei kilógnak.
  // 'shed': a földtől elemelt (két gerendán), fedett tetejű, oldalt nyitott tároló, rendezett hasábokkal (három sor, a végük elöl, +Z)
  function woodStore(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), shedState = o.state === 'shed', dark = mix(P.wood, P.trunk, 0.82), lite = mix(P.wood, P.trunk, 0.3), lite2 = mix(P.wood, P.trunk, 0.42), board = mix(P.wood, P.trunk, 0.5);
    if(!shedState){
      m.add(slab(K, 2.1, 0.03, 1.1), { color:mix(P.soil, F().INK, 0.4) });
      [[5, 0.12, 0.2], [4, 0.31, 0.2], [3, 0.5, 0.2]].forEach(([n, y, step], r) => { for(let i = 0; i < n; i++) m.add(K.cylinder(0.12, 0.12, 2.0, 6), { color:(i + r) % 2 ? dark : mix(dark, P.wood, 0.14), r:[0, 0, 90], t:[0, y + 0.03, (i - (n - 1) / 2) * step] }); });
      for(const s of [-1, 1]) m.add(K.box(1.7, 0.035, 1.11), { color:mix(P.water, P.graphite, 0.5), r:[s * 52, 0, 0], t:[0, 0.49, s * 0.35] });
      for(const x of [-0.5, 0.55]) m.add(dodeca(K, 0.11), { color:T.metal, s:[1, 0.8, 1], t:[x, 0.96, 0] });
      return m;
    }
    for(const z of [-0.3, 0.3]) m.add(block(K, 2.0, 0.12, 0.14, 0.02), { color:T.frame, t:[0, 0, z] });
    m.add(slab(K, 2.0, 0.04, 0.9), { color:board, t:[0, 0.12, 0] });
    [[6, 0.16 + 0.14], [5, 0.16 + 0.42], [4, 0.16 + 0.7]].forEach(([n, y], r) => { for(let i = 0; i < n; i++) m.add(K.cylinder(0.14, 0.14, 0.8, 6), { color:(i + r) % 2 ? lite : lite2, r:[90, 0, 0], t:[(i - (n - 1) / 2) * 0.29, y, 0.03] }); });
    for(const [x, z, h] of [[-0.95, -0.46, 1.55], [0.95, -0.46, 1.55], [-0.95, 0.46, 1.4], [0.95, 0.46, 1.4]]) rod(m, K, [x, 0.16, z], [x, h, z], 0.07, 6, T.frame);
    m.add(K.box(2.3, 0.07, 1.25), { color:mix(P.forest, P.graphite, 0.45), r:[7.8, 0, 0], t:[0, 1.5, 0] });
    m.add(K.box(1.9, 1.3, 0.04), { color:board, t:[0, 0.82, -0.5] });
    return m;
  }

  // ================= BURKOLAT =================
  // 'concrete': egy tömör, világos betonlap, két vékony dilatációs hézag és az élén sötét lefolyórés (az eső elfolyik). 'permeable': 4 × 4 hézagos térkő, két világos tónusban, a hézagban fű
  function paving(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), W = o.w || 3.2, D = o.d || 3.2, c1 = lightConcrete(P, 0.5), c2 = lightConcrete(P, 0.25), dark = mix(P.graphite, F().INK, 0.3);
    if(o.state !== 'permeable'){
      m.add(block(K, W, 0.1, D, 0.03), { color:c1 });
      for(const z of [-D / 6, D / 6]) m.add(K.box(W - 0.06, 0.012, 0.035), { color:mix(c1, P.graphite, 0.4), t:[0, 0.1, z] });
      m.add(K.box(W * 0.7, 0.014, 0.07), { color:dark, t:[0, 0.1, D / 2 - 0.1] });
      return m;
    }
    const nx = Math.max(2, Math.round(W / 0.8)), nz = Math.max(2, Math.round(D / 0.8)), tw = W / nx, td = D / nz, tuftC = [P.leaf, P.forest];
    m.add(slab(K, W, 0.05, D), { color:mix(P.leaf, P.forest, 0.35) });
    for(let i = 0; i < nx; i++) for(let j = 0; j < nz; j++) m.add(block(K, tw - 0.1, 0.1, td - 0.1, 0.025), { color:(i + j) % 2 ? c1 : c2, t:[-W / 2 + tw * (i + 0.5), 0, -D / 2 + td * (j + 0.5)] });
    [[1, 1], [2, 3], [3, 2], [1, 3]].forEach(([a, b], k) => m.add(up(K, 0, 0.08, 0.22, 7), { color:tuftC[k % 2], t:[-W / 2 + tw * Math.min(nx - 1, a), 0.05, -D / 2 + td * Math.min(nz - 1, b)] }));
    return m;
  }

  // ================= LEFOLYÓCSŐ =================
  // falra szerelt lefolyócső (az origó a hátlap közepe, fal z = 0): ereszcsatorna-szakasz, tölcsér, csőrúd, három bilincs, könyök. 'drain': a cső a betonlapra önti a vizet (lefolyórés),
  // 'lawn': a könyök hosszan a zöld felé fordul, alatta kavicságy és füvecskék, a víz a földre csepeg
  function downpipe(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), lawn = o.state === 'lawn', pipe = T.metal, water = mix(P.water, P.cream, 0.1), gY = -2.0, ey = -1.7, eZ = lawn ? 1.0 : 0.55;
    m.add(K.cylinder(0.11, 0.11, 1.2, 8), { color:mix(pipe, P.cream, 0.25), r:[0, 0, 90], t:[0, 1.72, 0.12] });
    m.add(up(K, 0.1, 0.06, 0.16, 6), { color:pipe, t:[0, 1.5, 0.08] });
    rod(m, K, [0, 1.6, 0.08], [0, -1.42, 0.08], 0.06, 6, pipe);
    for(const y of [1.0, 0.0, -0.9]) m.add(K.chamferBox(0.18, 0.06, 0.1, 0.01), { color:mix(pipe, F().INK, 0.35), t:[0, y, 0.04] });
    rod(m, K, [0, -1.42, 0.08], [0, ey, 0.26], 0.06, 6, pipe); rod(m, K, [0, ey, 0.26], [0, lawn ? ey - 0.08 : ey, eZ], 0.06, 6, pipe);
    if(!lawn){
      m.add(slab(K, 0.9, 0.07, 1.15), { color:lightConcrete(P, 0.4), t:[0, gY, 0.6] });
      m.add(K.box(0.12, 0.012, 0.7), { color:mix(P.graphite, F().INK, 0.3), t:[0, gY + 0.07, 0.75] });
      rod(m, K, [0, ey - 0.03, eZ], [0, gY + 0.08, eZ], 0.03, 5, water);
      return m;
    }
    m.add(up(K, 0.55, 0.62, 0.06, 8), { color:mix(P.stone, P.soil, 0.3), t:[0, gY, eZ] });
    [[-0.22, 0.12], [0.2, -0.1], [0.05, 0.28]].forEach(([x, z]) => m.add(dodeca(K, 0.1), { color:mix(P.stone, P.soil, 0.1), s:[1.2, 0.7, 1], t:[x, gY + 0.1, eZ + z] }));
    for(const [x, z] of [[-0.68, 0.18], [0.7, -0.2]]) m.add(up(K, 0, 0.07, 0.2, 7), { color:P.leaf, t:[x, gY, eZ + z] });
    rod(m, K, [0, ey - 0.1, eZ], [0, gY + 0.1, eZ], 0.03, 5, water);
    return m;
  }

  // ================= LÉPŐKŐ =================
  // lépőkő, három változat (opts.v): 0 hatszög-lap, 1 letört élű négyszög, 2 lapított tizenkét lapú kő; alatta vékony földperem
  function pathStone(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), v = (o.v | 0) % 3, top = lightConcrete(P, 0.45), earth = mix(P.soil, F().INK, 0.2);
    if(v === 0){ m.add(up(K, 0.38, 0.38, 0.03, 6), { color:earth }); m.add(up(K, 0.32, 0.34, 0.07, 6), { color:top, t:[0, 0.03, 0] }); }
    else if(v === 1){ m.add(block(K, 0.64, 0.03, 0.5, 0.01), { color:earth, r:[0, 17, 0] }); m.add(block(K, 0.6, 0.075, 0.46, 0.025), { color:top, r:[0, 17, 0], t:[0, 0.03, 0] }); }
    else { m.add(up(K, 0.34, 0.34, 0.03, 6), { color:earth, r:[0, 20, 0] }); m.add(dodeca(K, 0.3), { color:top, s:[1.1, 0.26, 0.95], r:[0, 20, 0], t:[0, 0.07, 0] }); }
    return m;
  }

  Object.assign(FM, { bike, bikeRack, woodStore, paving, downpipe, pathStone });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
