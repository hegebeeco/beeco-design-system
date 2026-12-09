// ============================================================
//  F KERT – ÉLŐHELY II. – rovarhotel, sünház, kőfal, kőrakás, rönkkupac, homokfürdő (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom kertje (docs/jatek-iranyelvek.md 4a., 7.). Méz nincs a modelleken; minden szín a palettából + mix.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Lépték: a játék egysége (1 egység ≈ 0,5 m).
//  insectHotel 1,44 × 1,95 × 0,67 (a tetővel): két láb, négy rekesz (nádszál, fúrt fahasáb, szalma, lyukas tégla), lejtős tető.
//  hedgehogHouse 1,12 × 0,65 × 1,09 (a folyosóval): deszkaház, elöl rövid bebúvó folyosó sötét nyílással, a tetején lombtakaró és ágak.
//  stoneWall opts.n (alap 3, 1…6): száraz kőfal-szakasz, n × 0,5 hosszú (X; x 0 … n × 0,5), 0,44 vastag, 0,52 magas; három sor, eltolt hézagokkal, kis mohafolt a tetején.
//  stonePile 1,37 × 0,99 × 1,14: négy nagy tizenkét lapú tömb, a tetején mohafolt.   logPile 1,3 × 0,87 × 0,91: 4 + 3 + 2 rönk, a vágáslap +Z felé néz, két aládúc.
//  sandPatch 1,44 × 0,16 × 1,25 (a kövekkel; a homokfolt ø 1,3 × 0,06): világos homok, kissé mélyebb tónusú fürdőmélyedés, körben kövek.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kert-ko.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, ico, bake, dodeca } = FM.shape;
  const mix = (a, b, k) => F().mix(a, b, k), slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0), row = (n, f) => Array.from({ length:n }, (_, i) => f(i));
  const plank = P => mix(P.wood, P.soil, 0.5), dkWood = P => mix(P.soil, P.trunk, 0.5), ink = P => mix(P.trunk, F().INK, 0.3), bark = P => mix(P.wood, P.trunk, 0.6);
  const rockA = P => mix(P.stone, P.graphite, 0.55), rockB = P => mix(P.stone, P.soil, 0.62), rockC = P => mix(P.stone, P.trunk, 0.6), moss = P => mix(P.leaf, P.forest, 0.2);

  // ================= ROVARHOTEL =================
  function insectHotel(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wd = plank(P), dk = dkWood(P), reed = mix(P.wood, P.soil, 0.42), straw = mix(P.stone, P.cream, 0.6), brick = mix(P.red, P.soil, 0.25), hole = ink(P);
    m.add(row(2, i => shift(block(K, 0.12, 0.42, 0.12, 0.02), (i ? 1 : -1) * 0.5, 0, 0)).flat(), { color:dk });
    m.add(block(K, 1.2, 0.06, 0.5, 0.015), { color:dk, t:[0, 0.4, 0] });
    m.add(row(2, i => shift(block(K, 0.07, 1.26, 0.46, 0.015), (i ? 1 : -1) * 0.565, 0.4, 0)).flat(), { color:wd });
    m.add(row(3, i => shift(block(K, 1.06, 0.04, 0.46, 0.01), 0, 0.7 + i * 0.3 + 0.04, 0)).flat(), { color:wd });
    m.add(shift(K.box(1.06, 1.2, 0.04), 0, 0.46 + 0.6, -0.22), { color:dk });
    m.add(K.hull([[-0.72, 0, 0.34], [0.72, 0, 0.34], [-0.72, 0, -0.34], [0.72, 0, -0.34], [-0.72, 0.18, -0.34], [0.72, 0.18, -0.34]]), { color:mix(P.red, P.soil, 0.5), t:[0, 1.72, 0], r:[8, 0, 0] });
    m.add(row(12, i => bake(K, K.cylinder(0.05, 0.05, 0.4, 6), { r:[90, 0, 0], t:[-0.42 + (i % 6) * 0.17, 1.55 + Math.floor(i / 6) * 0.1 - 0.0, 0.0] })).flat(), { color:reed });
    m.add(block(K, 1.04, 0.24, 0.4, 0.02), { color:mix(P.wood, P.trunk, 0.4), t:[0, 1.15 + 0.1, 0] });
    m.add(row(8, i => bake(K, K.cylinder(0.03, 0.03, 0.02, 6), { r:[90, 0, 0], t:[-0.43 + (i % 4) * 0.28, 1.31 + Math.floor(i / 4) * 0.12, 0.21] })).flat(), { color:hole });
    m.add(block(K, 1.04, 0.24, 0.4, 0.03), { color:straw, t:[0, 0.82, 0] });
    m.add(block(K, 1.04, 0.22, 0.4, 0.02), { color:brick, t:[0, 0.5, 0] });
    m.add(row(6, i => bake(K, K.cylinder(0.045, 0.045, 0.02, 6), { r:[90, 0, 0], t:[-0.4 + i * 0.16, 0.6, 0.21] })).flat(), { color:hole });
    return m;
  }

  // ================= SÜNHÁZ =================
  function hedgehogHouse(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wd = plank(P), dk = dkWood(P), hole = ink(P), leaf = moss(P);
    m.add(block(K, 1.0, 0.38, 0.74, 0.02), { color:wd });
    m.add(block(K, 0.3, 0.24, 0.3, 0.015), { color:dk, t:[0, 0, 0.5] });
    m.add(slab(K, 0.16, 0.14, 0.02), { color:hole, t:[0, 0.02, 0.66] });
    m.add(K.hull([[-0.56, 0, 0.42], [0.56, 0, 0.42], [-0.56, 0, -0.42], [0.56, 0, -0.42], [-0.56, 0.12, 0], [0.56, 0.12, 0]]), { color:dk, t:[0, 0.38, 0] });
    m.add(ico(K, 0.4, 1), { color:leaf, s:[1.2, 0.35, 0.95], t:[0, 0.5, -0.02] });
    m.add(row(3, i => bake(K, K.cylinder(0.025, 0.025, 0.7, 5), { r:[90, 12 - i * 14, 16 - i * 10], t:[-0.1 + i * 0.12, 0.6 + i * 0.01, 0.0] })).flat(), { color:bark(P) });
    return m;
  }

  // ================= SZÁRAZ KŐFAL =================
  function stoneWall(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), n = Math.max(1, Math.min(6, Math.round(o.n || 3))), L = n * 0.5, sizes = [0.4, 0.28, 0.46, 0.34], H = 0.15, A = [], B = [], C = [];
    for(let c = 0; c < 3; c++){ let x = c % 2 ? 0.16 : 0, k = c * 2;
      const first = c % 2 ? 0.16 : 0; if(first) A.push(bake(K, K.chamferBox(first, H, 0.38, 0.03), { t:[first / 2, c * H + H / 2 + 0.012, 0] }));
      while(x < L - 0.01){ const w = Math.min(sizes[k++ % 4], L - x), arr = (k % 2 ? B : A);
        if(w > 0.05) arr.push(bake(K, K.chamferBox(w - 0.012, H + (k % 3) * 0.012, 0.36 + (k % 2) * 0.04, 0.03), { t:[x + w / 2, c * H + H / 2 + 0.012, 0] })); x += w; } }
    m.add(A.flat(), { color:rockA(P) }); m.add(B.flat(), { color:rockB(P) });
    m.add(slab(K, 0.4, 0.03, 0.32), { color:moss(P), t:[0.3, 0.45, 0] });
    m.add(row(Math.max(1, n - 1), i => bake(K, K.chamferBox(0.5, 0.07, 0.44, 0.02), { t:[0.25 + i * 0.5 + 0.1, 0.485, 0] })).flat(), { color:rockC(P), t:[0, 0, 0] });
    return m;
  }

  // ================= KŐRAKÁS =================
  function stonePile(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), k = 0.78, put = (r, rot, s, t) => bake(K, dodeca(K, r * k), { r:rot, s, t:[t[0] * k, t[1] * k + 0.12, t[2] * k] });
    m.add([put(0.55, [23, 40, 11], [1.3, 0.85, 1.1], [-0.15, 0.4, 0]), put(0.34, [60, 10, 20], [1.2, 0.8, 1], [0.5, 0.2, 0.3])].flat(), { color:rockA(P) });
    m.add([put(0.46, [10, 70, 30], [1.1, 0.85, 1], [0.1, 0.75, -0.1]), put(0.28, [40, 20, 70], [1.3, 0.8, 1], [-0.6, 0.18, 0.4])].flat(), { color:rockB(P) });
    m.add(put(0.3, [20, 5, 50], [1.3, 0.7, 1.1], [0.25, 0.15, 0.55]), { color:rockC(P) });
    m.add(slab(K, 0.32, 0.04, 0.24), { color:moss(P), t:[0.08, 0.94, -0.08], r:[0, 20, 6] });
    return m;
  }

  // ================= RÖNKKUPAC =================
  function logPile(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), r = 0.15, pts = [], lay = [[4, 0.16], [3, 0.42], [2, 0.68]];
    for(const [cnt, y] of lay) for(let i = 0; i < cnt; i++) pts.push([(i - (cnt - 1) / 2) * 0.3, y]);
    m.add(row(2, i => shift(slab(K, 1.3, 0.07, 0.1), 0, 0, (i ? 1 : -1) * 0.3)).flat(), { color:dkWood(P) });
    m.add(pts.map(([x, y]) => bake(K, K.cylinder(r, r, 0.9, 8), { r:[90, 0, 0], t:[x, y + 0.04, 0] })).flat(), { color:bark(P) });
    m.add(pts.map(([x, y]) => bake(K, K.cylinder(r - 0.025, r - 0.025, 0.012, 8), { r:[90, 0, 0], t:[x, y + 0.04, 0.455] })).flat(), { color:mix(P.wood, P.cream, 0.5) });
    return m;
  }

  // ================= HOMOKFÜRDŐ =================
  function sandPatch(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), sand = mix(P.stone, P.cream, 0.6), dip = mix(P.stone, P.soil, 0.18), sc = [1, 1, 0.85];
    m.add(up(K, 0.64, 0.66, 0.06, 8), { color:sand, s:sc });
    m.add(up(K, 0.36, 0.4, 0.071, 8), { color:dip, s:sc, t:[0.04, 0, 0.02] });
    m.add(row(6, i => { const a = i * Math.PI / 3 + 0.3; return bake(K, dodeca(K, 0.09 + (i % 2) * 0.03), { t:[Math.cos(a) * 0.64, 0.085, Math.sin(a) * 0.54], r:[0, i * 50, 0], s:[1.1, 0.7, 1] }); }).flat(), { color:rockA(P) });
    return m;
  }

  Object.assign(FM, { insectHotel, hedgehogHouse, stoneWall, stonePile, logPile, sandPatch });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
