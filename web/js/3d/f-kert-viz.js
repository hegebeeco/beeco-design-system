// ============================================================
//  F KERT – VÍZ ÉS KOMPOSZT – kerti tó, esővízgyűjtő hordó, szekrényes komposztláda, hármas komposztáló (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom kertje (docs/jatek-iranyelvek.md 4a., 7.). Méz nincs a modelleken; minden szín a palettából + mix.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Lépték: a játék egysége (haz.json).
//  pond (alap 5,5 × 5,5, a perem 0,14 magas, a nád 1,5-ig; opts.w, opts.d): két földsáv (száraz külső, nedves lejtő), sekély és mély víz két tónusban, kövek a peremen, nád gyékénybuzogánnyal, három tavirózsa-levél, egy fehér virág.
//   A „nincs tó” állapot a sima gyep – azt a játék adja. A tó a gyep fölé emelkedik (y 0 … 0,16), mert a modell nem vág bele a talajba.
//  rainBarrel (1,15 × 1,31 × 1,27 a csappal; hose-szal 1,22 × 1,32 × 1,46): fa hordó vasabroncsokkal, nyitott tetején látszik a víz; elöl csap. opts.hose: bool – locsolótömlő a csapról, a végén piros szórófej. opts.level 0…1 (alap 0,7): vízszint a hordóban.
//  compostBox (1,48 × 1,26 × 1,49; open-nel 2,03 magas, mert a fedél felnyílik): szekrényes láda, elöl alul bebúvó nyílás (a sünnek menedék), felső ajtólap, fedél. opts.open: bool – a fedél hátul felnyitva, látszik a komposzt héjakkal és zöld levéllel.
//  compost3 (3,6 × 1,1 × 1,16): három rekesz egymás mellett: balra friss (zöld + héj, alacsony elülső deszka), középen érő (sötét, fedéllel), jobbra kész komposzt (sötét morzsa, egy deszka).
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kert-viz.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, rod, ico, bake, dodeca } = FM.shape, deg = r => r * 180 / Math.PI;
  const mix = (a, b, k) => F().mix(a, b, k), slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0), row = (n, f) => Array.from({ length:n }, (_, i) => f(i));
  const plank = P => mix(P.wood, P.soil, 0.5), dkWood = P => mix(P.soil, P.trunk, 0.5), ink = P => mix(P.graphite, F().INK, 0.45), barrelWood = P => mix(P.wood, P.soil, 0.55);

  // ================= KERTI TÓ =================
  function pond(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), sx = (o.w || 5.5) / 5.5, sz = (o.d || 5.5) / 5.5, sc = [sx, 1, sz], at = (x, z) => [x * sx, z * sz];
    const dry = mix(P.soil, P.stone, 0.12), wet = mix(P.soil, F().INK, 0.3), shallow = mix(P.water, F().INK, 0.55), deep = mix(P.water, F().INK, 0.7), rock = mix(P.stone, P.graphite, 0.6);
    m.add(K.lathe([[2.75, 0], [2.75, 0.14], [2.25, 0.14], [2.25, 0]], 8), { color:dry, s:sc });
    m.add(K.lathe([[2.3, 0], [2.3, 0.14], [1.8, 0.07], [1.8, 0]], 8), { color:wet, s:sc });
    m.add(up(K, 1.85, 1.85, 0.075, 8), { color:shallow, s:sc });
    m.add(up(K, 1.15, 1.15, 0.083, 8), { color:deep, s:sc });
    m.add([[2.2, 0.9, 0.24], [-2.3, 0.1, 0.2], [0.5, -2.4, 0.22], [1.4, 2.1, 0.18], [-1.2, 2.2, 0.2], [2.1, -1.4, 0.17]].map(([x, z, r], i) => { const [px, pz] = at(x, z); return bake(K, dodeca(K, r), { t:[px, 0.14 + r * 0.25, pz], r:[0, i * 40, 0], s:[1.2, 0.8, 1] }); }).flat(), { color:rock });
    const reed = [[-2.0, -1.2, 1.15, 8], [-2.15, -1.0, 1.0, -6], [-1.85, -1.4, 0.9, 5], [-2.2, -1.4, 1.2, -10], [-1.95, -0.95, 0.85, 12]];
    m.add(reed.map(([x, z, h, t]) => { const [px, pz] = at(x, z); return bake(K, shift(K.cylinder(0.018, 0.034, h, 5), 0, h / 2, 0), { r:[0, 0, t], t:[px, 0.14, pz] }); }).flat(), { color:mix(P.leaf, P.forest, 0.35) });
    m.add(reed.slice(0, 3).map(([x, z, h, t], i) => { const [px, pz] = at(x, z); return bake(K, shift(K.cylinder(0.05, 0.05, 0.24, 6), 0, 0.12, 0), { r:[0, 0, t], t:[px + Math.sin(t * Math.PI / 180) * -h * 0.9, 0.14 + h * 0.97, pz] }); }).flat(), { color:P.trunk });
    const pads = [[0.9, 0.5], [0.3, 1.2], [-0.6, 0.9]];
    m.add(pads.map(([x, z]) => { const [px, pz] = at(x, z); return bake(K, K.cylinder(0.3, 0.3, 0.02, 8), { t:[px, 0.092, pz] }); }).flat(), { color:mix(P.leaf, P.forest, 0.35) });
    const [fx, fz] = at(0.9, 0.5); m.add(ico(K, 0.09, 0), { color:P.white, s:[1.5, 1.1, 1.5], t:[fx, 0.13, fz] });
    return m;
  }

  // ================= ESŐVÍZGYŰJTŐ HORDÓ =================
  function rainBarrel(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wd = barrelWood(P), steel = mix(P.graphite, P.cream, 0.12), wat = mix(P.water, F().INK, 0.45), lvl = o.level == null ? 0.7 : Math.max(0, Math.min(1, o.level)), hose = mix(P.leaf, P.forest, 0.5);
    m.add(K.lathe([[0.47, 0], [0.54, 0.5], [0.54, 0.8], [0.5, 1.28], [0.42, 1.28], [0.42, 0.7]], 8), { color:wd });
    m.add(up(K, 0.42, 0.42, 0.02, 8), { color:wat, t:[0, 0.7 + lvl * 0.5, 0] });
    m.add([[0.2, 0.5], [0.55, 0.545], [1.05, 0.52]].map(([y, r]) => shift(up(K, r + 0.03, r + 0.03, 0.07, 8), 0, y, 0)).flat(), { color:steel });
    m.add(block(K, 0.56, 0.04, 0.5, 0.012), { color:mix(wd, P.trunk, 0.3), t:[0.0, 1.27, -0.3] });
    rod(m, K, [0, 0.3, 0.5], [0, 0.3, 0.7], 0.04, 6, steel);
    m.add(slab(K, 0.14, 0.04, 0.04), { color:P.red, t:[0, 0.36, 0.64] });
    if(o.hose){
      const path = [[0, 0.3, 0.7], [0, 0.12, 0.82], [0.25, 0.04, 0.86], [0.5, 0.04, 0.68], [0.62, 0.04, 0.4], [0.58, 0.04, 0.1]];
      for(let i = 0; i < path.length - 1; i++) rod(m, K, path[i], path[i + 1], 0.03, 6, hose);
      m.add(up(K, 0.05, 0.035, 0.12, 6), { color:P.red, t:[0.58, 0.04, 0.1], r:[90, 0, 0] });
    }
    return m;
  }

  // ================= SZEKRÉNYES KOMPOSZTLÁDA =================
  function compostBox(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wd = plank(P), dk = dkWood(P), hole = mix(P.trunk, F().INK, 0.3), lid = mix(P.wood, P.trunk, 0.5);
    for(const [x, z] of [[-0.68, -0.68], [0.68, -0.68], [-0.68, 0.68], [0.68, 0.68]]) m.add(block(K, 0.12, 1.18, 0.12, 0.02), { color:dk, t:[x, 0, z] });
    m.add(block(K, 1.3, 1.14, 1.3, 0.025), { color:wd, t:[0, 0.02, 0] });
    m.add(row(3, i => shift(slab(K, 1.3, 0.025, 0.02), 0, 0.5 + i * 0.28, 0.66)).flat(), { color:dk });
    m.add(block(K, 0.5, 0.3, 0.04, 0.015), { color:hole, t:[0, 0.02, 0.67] });
    m.add(slab(K, 0.62, 0.04, 0.1), { color:dk, t:[0, 0.0, 0.7] });
    m.add(slab(K, 0.04, 0.2, 0.04), { color:P.graphite, t:[0.35, 0.78, 0.69] });
    if(o.open){
      m.add(shift(block(K, 1.4, 0.1, 1.4, 0.02), 0, 0, 0.7), { color:lid, t:[0, 1.16, -0.7], r:[-35, 0, 0] });
      m.add(bake(K, dodeca(K, 0.5), { r:[17, 29, 6] }), { color:mix(P.soil, F().INK, 0.3), s:[1.1, 0.7, 1.1], t:[0, 1.12, 0] });
      m.add([[-0.25, 1.32, 0.1], [0.28, 1.28, -0.14]].map(([x, y, z]) => shift(ico(K, 0.1, 0), x, y, z)).flat(), { color:P.red });
      m.add(ico(K, 0.18, 1), { color:P.leafLight, s:[1, 0.4, 1], t:[0.05, 1.3, 0.28] });
    } else m.add(block(K, 1.48, 0.1, 1.48, 0.03), { color:lid, t:[0, 1.16, 0] });
    return m;
  }

  // ================= HÁRMAS KOMPOSZTÁLÓ =================
  function compost3(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wd = plank(P), dk = dkWood(P), done = mix(P.trunk, F().INK, 0.25), mid = mix(P.soil, F().INK, 0.2);
    m.add(block(K, 3.5, 1.0, 0.06, 0.015), { color:wd, t:[0, 0, -0.52] });
    m.add([-1.75, -0.585, 0.585, 1.75].map(x => shift(block(K, 0.1, 1.1, 1.14, 0.02), x, 0, 0)).flat(), { color:dk });
    const board = (cx, n) => row(n, i => shift(block(K, 1.06, 0.18, 0.05, 0.012), cx, 0.04 + i * 0.22, 0.56)).flat();
    m.add([board(-1.17, 2), board(0, 3), board(1.17, 1)].flat(), { color:wd });
    m.add(bake(K, dodeca(K, 0.5), { r:[10, 20, 5] }), { color:mix(P.soil, P.leaf, 0.25), s:[1.05, 0.9, 0.95], t:[-1.17, 0.46, -0.02] });
    m.add(bake(K, dodeca(K, 0.4), { r:[40, 10, 30] }), { color:P.leaf, s:[1.0, 0.45, 0.9], t:[-1.2, 0.84, 0.02] });
    m.add([[-1.4, 0.88, 0.2], [-0.95, 0.9, 0.15]].map(([x, y, z]) => shift(ico(K, 0.09, 0), x, y, z)).flat(), { color:P.red });
    m.add(bake(K, dodeca(K, 0.5), { r:[17, 29, 6] }), { color:mid, s:[1.05, 0.95, 0.95], t:[0, 0.46, -0.02] });
    m.add(block(K, 1.12, 0.07, 1.08, 0.02), { color:mix(wd, P.trunk, 0.3), t:[0, 0.96, 0] });
    m.add(bake(K, dodeca(K, 0.5), { r:[3, 55, 17] }), { color:done, s:[1.0, 0.55, 0.9], t:[1.17, 0.28, 0] });
    return m;
  }

  Object.assign(FM, { pond, rainBarrel, compostBox, compost3 });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
