// ============================================================
//  F KÖZKERT II. – övárok, szerszámkamra esővízhordóval, hirdetőtábla, közös asztal, gilisztakomposztáló (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a „Fenntartható otthonom” közösségi kertje. Méz nincs a modelleken; minden szín a palettából + mix. Helyi tengelyek: Y fel, talp y = 0, az eleje +Z, egység ≈ méter.
//  swale (6,9 × 0,4 × 2,6): ívelt övárok a domboldal mentén (az ív közepe −Z felé néz = a domb felfelé): fölső padka, sekély árok, lejtő felöli töltés cserjékkel. opts.water 0…1 (alap 0,6): vízszint az árokban; 0 = száraz, kövekkel.
//  toolShed (4,1 × 2,3 × 1,7 a hordóval): fa szerszámkamra félnyeregtetővel (a lejtő a +X oldalra), elöl ajtó, a falon gereblye, ásó, kapa; az ereszcsatorna a +X oldalról lefolyóval a F_MODELS.rainBarrel-be vezet (kell hozzá az f-kert-viz.js).
//  noticeBoard (1,9 × 2,25 × 0,5): két oszlop, kis nyeregtető, a parafa-tábla előtt színes cédulák (szöveg nélkül).
//  communityTable (3,6 × 0,85 × 2,15): hosszú deszkalapos asztal két paddal (±Z), az asztalon két tál saláta, alma. opts.food: bool (alap true).
//  wormBin (1,0 × 1,25 × 0,7): gilisztakomposztáló: három egymásra rakott fa láda lábakon, alul a csapos gyűjtőláda és vödör. opts.open: bool – a fedél hátul felnyitva, látszik a komposzt, héj és giliszták.
//  Betöltési sorrend: 3d/f-modellek.js, f-kert-viz.js (csak a toolShed) UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kozkert2.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, rod, ico, bake, dodeca } = FM.shape, S = Math.sin, C = Math.cos, rad = d => d * Math.PI / 180;
  const mix = (a, b, k) => F().mix(a, b, k), INK = () => F().INK, row = (n, f) => Array.from({ length:n }, (_, i) => f(i)), slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);
  const plank = P => mix(P.wood, P.soil, 0.5), dkWood = P => mix(P.soil, P.trunk, 0.5), steelOf = P => mix(P.graphite, P.cream, 0.12), pink = P => mix(P.cream, P.red, 0.3);
  const pack = (K, f) => { const t = K.model(); f(t, 0xFFFFFF); return [...t.groups().values()].flat(); };
  const rods = (K, list, seg) => pack(K, t => list.forEach(([a, b, r]) => rod(t, K, a, b, r, seg || 5, 0xFFFFFF)));
  const flat = (K, list, sq, d) => pack(K, t => list.forEach(([x, y, z, rr]) => t.add(ico(K, rr, d || 0), { color:0xFFFFFF, s:[1, sq, 1], t:[x, y, z] })));
  const balls = (K, list, r) => list.flatMap(p => shift(ico(K, r, 0), p[0], p[1], p[2]));

  // ================= ÖVÁROK =================
  // ív: középpont (0, 0, −4,2), sugár 4,2; az árok a 3,75…4,35 sugarak közt, a töltés lejtő felé (nagyobb sugár)
  function swale(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), w = Math.max(0, Math.min(1, o.water == null ? 0.6 : o.water)), bank = mix(P.soil, P.stone, 0.15), soil = mix(P.soil, INK(), 0.25), RC = 4.2, A = row(10, i => -45 + i * 10);
    const at = (r, a, y) => [r * S(rad(a)), y, r * C(rad(a)) - RC];
    const strip = prof => A.flatMap(a => [K.hull([a, a + 10].flatMap(b => prof.map(([r, y]) => at(r, b, y))))]).flat();
    m.add(strip([[3.2, 0], [3.8, 0], [3.35, 0.13], [3.75, 0.13]]), { color:bank });             // fölső padka
    m.add(strip([[3.7, 0], [4.4, 0], [3.7, 0.05], [4.4, 0.05]]), { color:soil });               // árokfenék
    m.add(strip([[4.3, 0], [5.3, 0], [4.55, 0.38], [4.95, 0.38]]), { color:bank });             // töltés
    if(w > 0.04) m.add(strip([[3.85, 0.05], [4.25, 0.05], [3.85, 0.05 + 0.1 * w], [4.25, 0.05 + 0.1 * w]]), { color:mix(P.water, INK(), 0.3) });
    else m.add(row(5, i => bake(K, dodeca(K, 0.14 + (i % 2) * 0.05), { r:[i * 30, i * 50, 0], t:at(4.05, -30 + i * 15, 0.1) })).flat(), { color:mix(P.stone, P.graphite, 0.45) });
    const sh = row(6, i => at(4.75 + (i % 2) * 0.1, -38 + i * 15, 0.44));
    m.add(flat(K, sh.filter((_, i) => i % 2 === 0).map(p => [...p, 0.3]), 0.8, 1), { color:P.leaf });
    m.add(flat(K, sh.filter((_, i) => i % 2 === 1).map(p => [...p, 0.26]), 0.85, 1), { color:P.forest });
    m.add(balls(K, row(5, i => at(4.92, -30 + i * 15, 0.78)), 0.06), { color:P.red });
    return m;
  }

  // ================= SZERSZÁMKAMRA =================
  function toolShed(K, o){
    if(!FM.rainBarrel) throw new Error('toolShed: előbb az f-kert-viz.js töltődjön be (rainBarrel)');
    const P = pal(K, o), m = K.model(), wd = plank(P), dk = dkWood(P), roof = mix(P.graphite, P.trunk, 0.4), steel = steelOf(P);
    m.add(K.hull([[-1, 0, -0.65], [1, 0, -0.65], [-1, 0, 0.65], [1, 0, 0.65], [-1, 2.15, -0.65], [-1, 2.15, 0.65], [1, 1.75, -0.65], [1, 1.75, 0.65]]), { color:wd });
    m.add(K.hull([[-1.15, 2.18, -0.82], [-1.15, 2.18, 0.82], [1.25, 1.7, -0.82], [1.25, 1.7, 0.82], [-1.15, 2.3, -0.82], [-1.15, 2.3, 0.82], [1.25, 1.82, -0.82], [1.25, 1.82, 0.82]]), { color:roof });
    m.add(row(5, i => slab(K, 2.02, 0.025, 0.03)).map((s, i) => shift(s, 0, 0.3 + i * 0.32, 0.66)).flat(), { color:dk });   // deszkaosztás
    m.add(block(K, 0.78, 1.6, 0.06, 0.012), { color:dk, t:[0.3, 0, 0.66] });                 // ajtó
    m.add(slab(K, 0.05, 0.16, 0.05), { color:steel, t:[0.6, 0.85, 0.72] });
    m.add(rods(K, [[[-0.8, 0.15, 0.7], [-0.8, 1.75, 0.7], 0.022], [[-0.55, 0.3, 0.7], [-0.55, 1.65, 0.7], 0.022], [[-0.3, 0.3, 0.7], [-0.3, 1.55, 0.7], 0.022]], 5), { color:dk });   // nyelek
    m.add([[-0.8, 0.2, 0.7, 0.34, 0.04], [-0.55, 0.14, 0.7, 0.2, 0.3], [-0.3, 1.5, 0.7, 0.26, 0.05]].map(([x, y, z, w, h]) => shift(K.box(w, h, 0.03), x, y, z)).flat(), { color:steel });   // gereblye-, ásó-, kapafej
    m.add(rods(K, [[[1.27, 1.7, -0.78], [1.27, 1.7, 0.78], 0.05], [[1.27, 1.7, 0.7], [1.27, 1.45, 0.7], 0.04], [[1.27, 1.45, 0.7], [1.6, 1.33, 0.6], 0.04]], 6), { color:steel });   // ereszcsatorna és lefolyó
    m.merge(FM.rainBarrel(K, Object.assign({ level:0.8 }, o)), { t:[1.65, 0, 0.55] });
    return m;
  }

  // ================= HIRDETŐTÁBLA =================
  function noticeBoard(K, o){
    const P = pal(K, o), m = K.model(), dk = dkWood(P), cork = mix(P.wood, P.soil, 0.3), roof = mix(P.graphite, P.trunk, 0.4);
    m.add([-1, 1].map(s => bake(K, block(K, 0.1, 2.0, 0.1, 0.015), { t:[s * 0.78, 0, 0] })).flat(), { color:dk });
    m.add(block(K, 1.6, 0.95, 0.06, 0.012), { color:cork, t:[0, 0.85, 0.02] });
    m.add(block(K, 1.7, 0.08, 0.1, 0.012), { color:dk, t:[0, 0.8, 0.04] });
    m.add(K.hull([[-0.95, 2.0, -0.25], [0.95, 2.0, -0.25], [-0.95, 2.0, 0.25], [0.95, 2.0, 0.25], [-0.95, 2.24, 0], [0.95, 2.24, 0]]), { color:roof });
    const notes = [[-0.5, 1.5, 0.3, 0.26, -6, 0], [-0.1, 1.55, 0.28, 0.22, 4, 1], [0.35, 1.5, 0.3, 0.3, -3, 2], [-0.45, 1.1, 0.26, 0.3, 5, 2], [0.0, 1.12, 0.34, 0.26, -4, 0], [0.5, 1.1, 0.24, 0.24, 7, 1]];
    [P.cream, pink(P), P.leafLight].forEach((c, k) => m.add(notes.filter(n => n[5] === k).map(([x, y, w, h, r]) => bake(K, slab(K, w, h, 0.012), { r:[0, 0, r], t:[x, y - h / 2, 0.07] })).flat(), { color:c }));
    return m;
  }

  // ================= KÖZÖS ASZTAL =================
  function communityTable(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wd = plank(P), dk = dkWood(P);
    m.add(row(4, i => bake(K, block(K, 3.6, 0.06, 0.22, 0.012), { t:[0, 0.74, -0.35 + i * 0.235] })).flat(), { color:wd });
    m.add(rods(K, [-1.4, 1.4].flatMap(x => [[[x, 0, -0.42], [x, 0.74, -0.14], 0.045], [[x, 0, 0.42], [x, 0.74, 0.14], 0.045]]), 6), { color:dk });
    m.add(block(K, 3.0, 0.08, 0.1, 0.012), { color:dk, t:[0, 0.45, 0] });
    for(const s of [-1, 1]){
      m.add(block(K, 3.4, 0.06, 0.36, 0.012), { color:wd, t:[0, 0.42, s * 0.85] });
      m.add([-1.45, 1.45].map(x => bake(K, block(K, 0.07, 0.42, 0.3, 0.01), { t:[x, 0, s * 0.85] })).flat(), { color:dk });
    }
    if(o.food !== false){
      m.add([-0.7, 0.5].map(x => shift(K.lathe([[0.1, 0], [0.22, 0.1], [0.2, 0.12], [0.09, 0.03]], 8), x, 0.8, 0.05)).flat(), { color:P.cream });
      m.add(flat(K, [[-0.7, 0.9, 0.05, 0.17], [0.5, 0.9, 0.05, 0.17]], 0.55, 1), { color:P.leaf });
      m.add(balls(K, [[0.0, 0.86, -0.1], [0.12, 0.86, 0.12], [1.1, 0.86, 0.0]], 0.07), { color:P.red });
    }
    return m;
  }

  // ================= GILISZTAKOMPOSZTÁLÓ =================
  function wormBin(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wd = plank(P), dk = dkWood(P), steel = steelOf(P), cmp = mix(P.soil, INK(), 0.5);
    m.add([-0.42, 0.42].flatMap(x => [-0.26, 0.26].map(z => bake(K, block(K, 0.08, 0.18, 0.08, 0.012), { t:[x, 0, z] }))).flat(), { color:dk });
    m.add(block(K, 0.96, 0.2, 0.66, 0.015), { color:dk, t:[0, 0.18, 0] });                    // gyűjtőláda
    m.add([0, 1].map(i => bake(K, block(K, 0.96, 0.3, 0.66, 0.015), { t:[0, 0.38 + i * 0.3, 0] })).flat(), { color:wd });   // két emelet
    m.add([0, 1].flatMap(i => row(4, k => bake(K, slab(K, 0.14, 0.03, 0.02), { t:[-0.33 + k * 0.22, 0.5 + i * 0.3, 0.335] }))).flat(), { color:dk });   // szellőző rések
    m.add(rods(K, [[[0.3, 0.26, 0.34], [0.3, 0.26, 0.5], 0.03]], 6), { color:steel });         // csap
    m.add(up(K, 0.1, 0.075, 0.15, 8), { color:steel, t:[0.3, 0, 0.6] });                       // vödör
    const open = !!o.open, lid = block(K, 1.02, 0.06, 0.72, 0.012);
    if(open){
      m.add(lid, { color:dk, r:[-55, 0, 0], t:[0, 0.98, -0.36] });
      m.add(ico(K, 0.4, 1), { color:cmp, s:[1.1, 0.35, 0.75], t:[0, 0.98, 0] });
      m.add(balls(K, [[-0.2, 1.08, 0.1], [0.25, 1.06, -0.1]], 0.08), { color:P.red });
      m.add(rods(K, [[[-0.12, 1.15, 0.05], [0.06, 1.17, 0.12], 0.03], [[0.1, 1.15, -0.1], [0.28, 1.17, -0.04], 0.03], [[-0.32, 1.13, -0.05], [-0.18, 1.15, 0.0], 0.03]], 4), { color:pink(P) });
      m.add(flat(K, [[0.0, 1.12, 0.2, 0.12]], 0.4, 0), { color:P.leaf });
    } else m.add(lid, { color:dk, t:[0, 0.98, 0] });
    return m;
  }

  Object.assign(FM, { swale, toolShed, noticeBoard, communityTable, wormBin });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
