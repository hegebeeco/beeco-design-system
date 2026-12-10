// ============================================================
//  F KÖZKERT I. – kulcslyukas magaságyás, mandalakert, dombágy, mélymulcsos ágyás (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a „Fenntartható otthonom” közösségi kertje (permakultúra-elemek: varosipermakultura.hu). Méz nincs a modelleken; minden szín a palettából + mix.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Lépték: a játék egysége (≈ méter).
//  Tónus: a fű (L* 76) és a föld/növény közt legalább 15 L*; a mulcs (szalma) világosabb a gyepnél, a csupasz föld sötétebb.
//  keyholeBed (2,6 × 0,75 × 2,6): kör alakú magaságy, az eleje (+Z) felé ék alakú bejáró a közepéig, ott kis drótkosár komposzttal. opts.planted: bool (alap true) – false = csak föld és rögök.
//  mandalaBed (5,9 × 0,5 × 5,9): kavicsalapon három koncentrikus, alacsony körágy (közép, belső, külső), négy keresztösvénnyel; vegyes zöldség, fűszer, virág.
//  moundBed (4,0 × 1,0 × 1,45; a rönkvégekkel 4,4 hosszú): hosszú, lekerekített földhát (X mentén), szalmafoltok közt tökféle levelek, sütőtök, két rönkvég a földből.
//  mulchBed (3,0 × 0,5 × 1,1): fa szegélyes ágyás. opts.mulch: false (alap) = csupasz, kiszáradt, repedezett föld, száraz szárak; true = vastag szalmamulcs és élő növények (saláta, brokkoli, paradicsom).
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég. A swale, toolShed, noticeBoard, communityTable, wormBin: f-kozkert2.js.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kozkert.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, rod, ico, bake, dodeca } = FM.shape, S = Math.sin, C = Math.cos, rad = d => d * Math.PI / 180;
  const mix = (a, b, k) => F().mix(a, b, k), INK = () => F().INK, slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0), row = (n, f) => Array.from({ length:n }, (_, i) => f(i));
  const plank = P => mix(P.wood, P.soil, 0.5), soilOf = P => mix(P.soil, INK(), 0.25), compostOf = P => mix(P.soil, INK(), 0.5), strawOf = P => mix(P.cream, P.wood, 0.25);
  const pack = (K, f) => { const t = K.model(); f(t, 0xFFFFFF); return [...t.groups().values()].flat(); };
  const flat = (K, r, list, sq, d) => pack(K, t => list.forEach(([x, y, z, rr]) => t.add(ico(K, rr || r, d || 0), { color:0xFFFFFF, s:[1, sq, 1], t:[x, y, z] })));   // lapított zöld tömbök
  const balls = (K, list, r) => list.flatMap(p => shift(ico(K, r, 0), p[0], p[1], p[2]));
  const rods = (K, list, seg) => pack(K, t => list.forEach(([a, b, r]) => rod(t, K, a, b, r, seg || 5, 0xFFFFFF)));
  // körcikk-hasáb: a szög a +Z-től a +X felé (fok), r0…r1 sugár, 0…h magasság
  const sector = (K, a0, a1, r0, r1, h) => K.hull([a0, a1].flatMap(a => [Math.max(r0, 0.001), r1].flatMap(r => [0, h].map(y => [r * S(rad(a)), y, r * C(rad(a))]))));
  const pol = (r, a, y) => [r * S(rad(a)), y, r * C(rad(a))];

  // ================= KULCSLYUKAS MAGASÁGY =================
  function keyholeBed(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wd = plank(P), soil = soilOf(P), cmp = compostOf(P), R = 1.3, H = 0.42, planted = o.planted !== false;
    m.add(row(11, i => bake(K, block(K, 0.7, 0.5, 0.14, 0.015), { r:[0, 30 * (i + 1), 0], t:pol(R, 30 * (i + 1), 0) })).flat(), { color:wd });   // gyűrű: a +Z-n kihagyott szakasz a bejáró
    m.add([-1, 1].map(s => bake(K, block(K, 0.1, 0.46, 1.0, 0.012), { r:[0, s * 15, 0], t:pol(0.8, s * 15, 0) })).flat(), { color:wd });   // a bejáró két oldalfala
    m.add(row(11, i => sector(K, 30 * (i + 1) - 15, 30 * (i + 1) + 15, 0, 1.2, H)).flat(), { color:soil });
    m.add(K.hull([[-0.12, 0, 0.2], [0.12, 0, 0.2], [-0.12, 0.03, 0.2], [0.12, 0.03, 0.2], [-0.36, 0, 1.5], [0.36, 0, 1.5], [-0.36, 0.03, 1.5], [0.36, 0.03, 1.5]]), { color:mix(P.stone, P.soil, 0.6) });   // kavicsösvény
    m.add(rods(K, row(6, i => [pol(0.2, i * 60, 0.3), pol(0.2, i * 60, 0.74), 0.022]), 4), { color:wd });   // drótkosár-vesszők
    m.add(K.lathe([[0.24, 0.7], [0.24, 0.75], [0.19, 0.75], [0.19, 0.7]], 8), { color:wd });
    m.add(ico(K, 0.2, 1), { color:cmp, s:[1, 0.7, 1], t:[0, 0.5, 0] });   // komposzt a kosárban
    if(planted){
      const pl = row(11, i => [pol(0.78 + (i % 2) * 0.26, 30 * (i + 1), H + 0.1), i]).map(([p, i]) => [p[0], p[1], p[2], 0.2 + (i % 3) * 0.02]);
      m.add(flat(K, 0.2, pl.filter((_, i) => i % 2 === 0), 0.65, 0), { color:P.leaf });
      m.add(flat(K, 0.2, pl.filter((_, i) => i % 2 === 1), 0.8, 1), { color:P.forest });
      m.add(balls(K, pl.filter((_, i) => i % 2 === 0).map(p => [p[0] + 0.12, H + 0.22, p[2] + 0.1]), 0.07), { color:P.red });
      m.add(balls(K, row(8, i => pol(1.08, 30 * (i + 1) + 15 - (i % 2) * 5, H + 0.16)), 0.065), { color:P.orange });
    } else m.add(row(6, i => bake(K, dodeca(K, 0.1 + (i % 3) * 0.03), { r:[i * 40, i * 70, 0], t:pol(0.5 + (i % 3) * 0.28, 30 + i * 55, H + 0.04) })).flat(), { color:cmp });
    return m;
  }

  // ================= MANDALAKERT =================
  function mandalaBed(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), soil = soilOf(P), H = 0.24, rings = [[0, 0.55, 1, 0.3, 1], [0.95, 1.55, 2, 1.25, 3], [2.0, 2.6, 4, 2.3, 5]];
    m.add(K.lathe([[2.95, 0], [2.95, 0.03], [0, 0.03]], 12), { color:mix(P.stone, P.soil, 0.6) });   // kavicsalap: L* ≈ 58, a gyeptől és a földtől is ≥ 15-tel
    m.add(rings.flatMap(([r0, r1, n]) => row(4, q => row(n, j => { const w = 80 / n, a = q * 90 + 10 + j * w; return sector(K, a, a + w, r0, r1, H); }).flat()).flat()), { color:soil });
    const pl = rings.flatMap(([r0, r1, n, rm, per]) => row(4, q => row(per, j => { const a = q * 90 + 10 + (j + 0.5) * 80 / per, p = pol(rm, a, H + 0.06); return [p[0], p[1], p[2], 0.17 + ((j + q) % 3) * 0.03, (j + q) % 3, a]; })).flat());
    const col = [P.leaf, P.forest, P.leafLight];
    col.forEach((c, k) => m.add(flat(K, 0.2, pl.filter(p => p[4] === k), k === 1 ? 0.8 : 0.6, 0), { color:c }));
    m.add(ico(K, 0.26, 1), { color:P.forest, s:[1, 0.9, 1], t:[0, H + 0.2, 0] });   // középen magas fűszercserje
    m.add(balls(K, pl.filter((p, i) => p[4] === 0 && i % 2 === 0).map(p => pol(Math.hypot(p[0], p[2]) + 0.22, p[5] - 3, H + 0.2)), 0.07), { color:P.red });
    m.add(balls(K, pl.filter((p, i) => p[4] === 1 && i % 2 === 0).map(p => pol(Math.hypot(p[0], p[2]) - 0.2, p[5] - 3, H + 0.18)), 0.07), { color:P.orange });
    m.add(balls(K, pl.filter((p, i) => p[4] === 2 && i % 2 === 0).map(p => pol(Math.hypot(p[0], p[2]) + 0.18, p[5] - 3, H + 0.16)), 0.065), { color:mix(P.cream, P.red, 0.3) });
    return m;
  }

  // ================= DOMBÁGY =================
  function moundBed(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), A = 2.0, B = 0.72, Hh = 0.72, top = (x, z) => Hh * Math.sqrt(Math.max(0, 1 - (x / A) ** 2 - (z / B) ** 2)), straw = strawOf(P);
    m.add(K.lathe([[1, 0], [0.96, 0.33], [0.8, 0.68], [0.46, 0.92], [0.001, 1]], 10), { color:soilOf(P), s:[A, Hh, B] });
    const sp = [[-1.45, 0.1], [-0.95, -0.2], [-0.5, 0.25], [0, -0.1], [0.45, 0.28], [0.95, -0.15], [1.4, 0.12], [-0.1, 0.38], [0.2, -0.4]];
    m.add(flat(K, 0.3, sp.map(([x, z]) => [x * 0.96, top(x, z) - 0.02, z, 0.24]), 0.3, 0), { color:straw });
    m.add(flat(K, 0.3, sp.filter((_, i) => i % 2 === 0).map(([x, z]) => [x + 0.15, top(x + 0.15, z + 0.1) + 0.08, z + 0.1, 0.3]), 0.5, 1), { color:P.leaf });
    m.add(flat(K, 0.3, sp.filter((_, i) => i % 2 === 1).map(([x, z]) => [x - 0.1, top(x - 0.1, z - 0.1) + 0.06, z - 0.1, 0.26]), 0.55, 1), { color:P.forest });
    m.add(balls(K, [[-0.75, 0.3], [0.7, 0.2], [0.05, 0.4]].map(([x, z]) => [x, top(x, z) + 0.1, z]), 0.15), { color:P.orange });
    m.add(row(2, i => bake(K, K.cylinder(0.11, 0.11, 0.6, 6), { r:[0, 0, 90], t:[(i ? 1 : -1) * 1.85, 0.2 + i * 0.08, (i ? -1 : 1) * 0.1] })).flat(), { color:plank(P) });   // rönkvégek
    m.add(balls(K, [[-1.2, -0.3], [1.1, -0.35], [0.5, 0.45]].map(([x, z]) => [x, top(x, z) + 0.08, z]), 0.06), { color:mix(P.cream, P.red, 0.3) });
    return m;
  }

  // ================= MÉLYMULCSOS ÁGYÁS =================
  function mulchBed(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), W = 3.0, D = 1.1, wd = plank(P), dry = mix(P.soil, P.stone, 0.3), crack = mix(P.soil, P.trunk, 0.5), straw = strawOf(P);
    m.add([[0, D / 2 - 0.04, W, 0.08], [0, -D / 2 + 0.04, W, 0.08]].map(([x, z, w, d]) => bake(K, block(K, w, 0.2, d, 0.012), { t:[x, 0, z] })).flat(), { color:wd });
    m.add([-1, 1].map(s => bake(K, block(K, 0.08, 0.2, D, 0.012), { t:[s * (W / 2 - 0.04), 0, 0] })).flat(), { color:wd });
    if(!o.mulch){   // hagyományos: csupasz, kiszáradt föld
      m.add(slab(K, W - 0.16, 0.12, D - 0.16), { color:dry });
      m.add(row(7, i => bake(K, slab(K, 0.28 + (i % 3) * 0.1, 0.015, 0.02), { r:[0, 25 + i * 37, 0], t:[-1.1 + i * 0.37, 0.12, ((i * 5) % 7 - 3) * 0.11] })).flat(), { color:crack });
      m.add(row(6, i => bake(K, dodeca(K, 0.07 + (i % 2) * 0.03), { r:[i * 30, i * 60, 0], t:[-1.2 + i * 0.5, 0.13, ((i * 3) % 5 - 2) * 0.17] })).flat(), { color:mix(dry, P.stone, 0.4) });
      m.add(rods(K, [[[-0.6, 0.1, 0.1], [-0.5, 0.45, 0.14], 0.018], [[0.2, 0.1, -0.2], [0.34, 0.38, -0.16], 0.018], [[0.9, 0.1, 0.2], [0.78, 0.5, 0.16], 0.018]], 4), { color:mix(P.wood, P.soil, 0.7) });   // elszáradt szárak
      return m;
    }
    m.add(slab(K, W - 0.16, 0.22, D - 0.16), { color:straw });
    m.add(flat(K, 0.3, row(6, i => [-1.15 + i * 0.46, 0.2, ((i * 3) % 5 - 2) * 0.12, 0.27]), 0.28, 1), { color:straw });   // vastag szalmatakaró
    const xs = [-1.1, -0.55, 0, 0.55, 1.1];
    m.add(flat(K, 0.2, xs.map((x, i) => [x, 0.33, i % 2 ? 0.2 : -0.22, 0.2]), 0.7, 0), { color:P.leaf });
    m.add(flat(K, 0.2, xs.map((x, i) => [x + 0.2, 0.36, i % 2 ? -0.25 : 0.24, 0.18]), 0.85, 1), { color:P.forest });
    m.add(balls(K, xs.map((x, i) => [x - 0.14, 0.5, (i % 2 ? 0.28 : -0.12)]), 0.065), { color:P.red });
    return m;
  }

  Object.assign(FM, { keyholeBed, mandalaBed, moundBed, mulchBed });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
