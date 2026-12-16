// ============================================================
//  F KERT – NÖVÉNYEK 1 – fák, sövény, bokor, levendula (F stílus, Méz és olíva). Az F_MODELS-be kerülnek. A többi (málna, rét, vadvirág, lomb, ágyás, spirál): f-kert-novenyek2.js
//
//  Állapot: JAVASLAT – a Fenntartható otthonom kertje (docs/jatek-iranyelvek.md 7.: az állapot a tárgyon látszik, szám nélkül). Lépték: a játék egysége (haz.json), a talp y = 0, az eleje +Z.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Betöltés: f-stilus.js, f-modellek.js, EZ. Node-ban require is elég. A méz (#FECF39) nincs rajtuk: az a kiemelésé.
//  Tónus: a fő tömeg sötét erdő- és levélzöld (L* 39 / 60), hogy a fűtől (#A8C64A, L* 76) legalább 15 L*-gal elváljon; a világos csak apró kiemelés.
//  fruitTree opts: kind 'apple' | 'pear' | 'plum' | 'cherry' · season 'tavasz' | 'nyar' | 'osz' | 'tel' (tavasz: rózsaszín-krém virágzó korona; ősz: a lomb áthangolva; tél: csupasz ágak)
//    fruit (bool, alapból igaz nyáron és ősszel) · h (magasság, alapból 4,2: a haz.json gtree_m) · crown (koronasugár, alapból 1,9) · seed.
//  shadeTree opts: kind 'oak' | 'linden' | 'walnut' | 'birch' · season · h (alapból 6) · crown (alapból 2,7) · seed. (A haz.json „tree” 5 magas: a sima F_MODELS.tree 1,7-szeresre nagyítva is jó.)
//  hedge opts: length (13,5) · h (1,5) · state 'fence' (csupasz léckerítés) | 'native' (a kerítés előtt őshonos, bogyós cserjék, virág és bogyó) · hossz mentén X, vastagság Z (a játékban ry 90°).
//  shrub opts: kind 'green' | 'rose' | 'berry' · season · seed. 1,2 × 1,0 × 1,0 (a haz.json bush).   lavender opts: color 'violet' | 'blue' | 'lilac' · size (1).
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kert-novenyek.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, rod, ico, mass, rng, bake } = FM.shape, deg = r => r * 180 / Math.PI;
  const mix = (a, b, k) => F().mix(a, b, k), INK = () => F().INK;
  const pack = (K, f) => { const t = K.model(); f(t, 0xFFFFFF); return [...t.groups().values()].flat(); };                               // egy színű tárgycsoport: egyetlen elem
  const rods = (K, list, seg) => pack(K, t => list.forEach(([a, b, r]) => rod(t, K, a, b, r, seg || 5, 0xFFFFFF)));
  const balls = (K, list, r, d) => list.flatMap(p => shift(ico(K, p[3] || r, d || 0), p[0], p[1], p[2]));
  const pink = P => mix(P.cream, P.red, 0.36);
  // kis lombcsomó a [sugár, x, y, z] tömb külső-felső vállán: a tömb befoglaló méretén belül marad, de megtöri a sima gömböt
  const tuft = (m, K, c, [q, x, y, z], sq, R) => { const d = Math.hypot(x, z) || 1; m.add(bake(K, ico(K, q * 0.45, 0), { r:[R() * 172, R() * 172, R() * 172] }), { color:c, s:[1, sq, 1], t:[x + x / d * q * 0.45, y + q * sq * 0.55, z + z / d * q * 0.45] }); };

  // ---------------- FÁK: közös mag. Koronatömbök [sugár, x, y, z] a koronasugár (Rc) arányában, y a korona közepétől; sq = lapítás; dy = a korona közepe ennyivel (Rc-ben) a csúcs alatt
  const TREES = {
    apple:  { b:[[.6, -.5, -.05, .05], [.58, .55, 0, .12], [.56, .05, -.1, -.55], [.54, .1, .02, .52], [.6, -.05, .45, 0]], sq:.8, dy:.8, tw:.2, fr:'red' },
    cherry: { b:[[.5, -.45, -.1, .05], [.5, .5, 0, 0], [.48, 0, .05, -.5], [.46, .05, .0, .5], [.52, 0, .5, .02], [.4, .3, .9, .2]], sq:.9, dy:.95, tw:.15, fr:'red' },
    pear:   { b:[[.52, 0, -.62, 0], [.48, .3, -.2, .12], [.46, -.3, .1, -.12], [.42, .1, .5, .05], [.3, 0, .92, 0]], sq:1, dy:1.0, tw:.17, fr:'pear' },
    plum:   { b:[[.58, -.45, -.1, -.05], [.55, .5, -.05, .1], [.5, 0, .2, -.4], [.5, .05, .15, .42], [.46, 0, .5, 0]], sq:.72, dy:.7, tw:.2, fr:'plum' },
    oak:    { b:[[.55, -.6, -.15, 0], [.55, .6, -.1, .1], [.5, 0, -.05, -.62], [.5, .05, 0, .6], [.55, -.2, .4, .1], [.45, .35, .55, -.2]], sq:.8, dy:.78, tw:.22, fr:null },
    linden: { b:[[.5, -.35, -.35, 0], [.5, .38, -.3, .05], [.48, 0, .05, -.4], [.48, 0, .0, .42], [.5, 0, .5, 0], [.36, .05, .95, 0]], sq:.95, dy:1, tw:.17, fr:null },
    walnut: { b:[[.55, -.72, -.1, 0], [.55, .72, -.05, .1], [.5, .05, -.1, -.7], [.5, .1, 0, .7], [.55, 0, .45, 0], [.42, -.3, .75, .3]], sq:.75, dy:.8, tw:.24, fr:null },
    birch:  { b:[[.4, .05, -.75, 0], [.4, -.14, -.25, .1], [.38, .12, .25, -.1], [.34, 0, .75, 0], [.26, 0, 1.1, 0]], sq:1.2, dy:1.25, tw:.1, fr:null },
  };
  function crownTree(K, o, kind, H0, R0){
    const S = F(), P = pal(K, o), sp = TREES[kind] || TREES.apple, R = rng(o.seed || 3), season = o.season || '', H = o.h || H0, Rc = o.crown || R0, k = H / 4.2, m = K.model();
    const cy = H - Rc * sp.dy, birch = kind === 'birch', winter = season === 'tel', spring = season === 'tavasz';
    const bark = birch ? mix(P.stone, P.cream, 0.1) : P.trunk;
    const tone = [spring ? mix(P.leaf, P.forest, 0.35) : P.forest, spring ? pink(P) : season === 'osz' ? P.forest : mix(P.leaf, P.forest, 0.25), spring ? mix(P.cream, P.red, 0.14) : P.leaf];   // sötét (fő tömeg) · közép · fény; őszön a narancs lomb csak az sötétebb árnyalatban válik el a fűtől
    m.add(up(K, sp.tw * k * 0.55, sp.tw * k, cy + 0.1, 7), { color:bark }); m.add(up(K, sp.tw * k * 0.96, sp.tw * k * 1.55, 0.3 * k, 7), { color:bark });   // törzs + kiszélesedő gyökérnyak
    const dir = [[1, 0], [-.5, .87], [-.5, -.87], [.7, .7], [-.8, -.2]], reach = Rc * (winter ? 0.55 : 0.42);   // nyáron a három főág a lomb alatt, láthatóan ágazik el
    m.add(rods(K, dir.slice(0, winter ? 5 : 3).map(([x, z], i) => [[0, cy * (winter ? 0.7 - i * 0.03 : 0.46 - i * 0.05), 0], [x * reach, cy + Rc * (winter ? 0.55 : 0.1), z * reach], sp.tw * k * (winter ? 0.4 : 0.36)]), 6), { color:P.trunk });
    if(winter) m.add(rods(K, dir.map(([x, z], i) => [[x * reach, cy + Rc * 0.55, z * reach], [x * reach * 1.6, cy + Rc * 0.95, z * reach * 1.6], 0.04 * k]), 4), { color:P.trunk });
    if(birch) m.add(pack(K, t => dir.slice(0, 3).forEach(([x, z], i) => t.add(up(K, sp.tw * k * 0.58, sp.tw * k * 0.62, 0.1 * k, 7), { color:0xFFFFFF, t:[0, 0.6 + i * 0.8 + R() * 0.2, 0] }))), { color:P.graphite });
    if(!winter) sp.b.forEach(([r, x, y, z], i) => mass(m, K, r * Rc, tone[y > 0.4 ? 2 : (i % 3 === 1 ? 1 : 0)], x * Rc, cy + y * Rc, z * Rc, sp.sq, R));
    if(!winter) sp.b.forEach(([r, x, y, z]) => { if(y <= 0.4) tuft(m, K, tone[2], [r * Rc, x * Rc, cy + y * Rc, z * Rc], sp.sq, R); });   // világos csomók a sötét oldaltömbök vállán
    const spots = sp.b.concat(sp.b).map(([r, x, y, z], i) => { const a = 0.5 + (i * 1.7) % 2.2; return [x * Rc + Math.cos(a) * r * Rc * 1.0, cy + (y - 0.3 * r) * Rc, z * Rc + Math.sin(a) * r * Rc * 1.0]; });   // a gyümölcs a tömbök kamera felé néző, külső-alsó felületén ül
    const fruit = o.fruit == null ? !!sp.fr && (season === '' || season === 'nyar' || season === 'osz') : o.fruit && !winter;
    if(fruit && sp.fr) m.add(balls(K, spots, (kind === 'cherry' ? 0.12 : 0.19) * k), { color:sp.fr === 'red' ? P.red : sp.fr === 'plum' ? mix(P.red, INK(), 0.58) : mix(P.leafLight, P.wood, 0.5) });
    return m;
  }
  const fruitTree = (K, o) => { o = o || {}; return crownTree(K, o, o.kind || 'apple', 4.2, 1.9); };
  const shadeTree = (K, o) => { o = o || {}; return crownTree(K, o, o.kind || 'oak', 6, 2.7); };

  // ---------------- SÖVÉNY: léckerítés (sötétített fa, L* ~55) + őshonos cserjék elöl. Hossz mentén X.
  function hedge(K, o){
    o = o || {}; const S = F(), P = pal(K, o), R = rng(o.seed || 5), L = o.length || 13.5, H = o.h || 1.5, native = o.state === 'native', m = K.model();
    const slat = mix(P.wood, P.soil, 0.5), n = Math.max(2, Math.round(L / 1.5)), step = L / n, sn = Math.round(L / 0.6);
    m.add(pack(K, t => { for(let i = 0; i <= n; i++) t.add(shift(K.box(0.12, H + 0.1, 0.12), 0, (H + 0.1) / 2, 0), { color:0xFFFFFF, t:[-L / 2 + i * step, 0, -0.1] }); }), { color:P.trunk });
    m.add(pack(K, t => { for(const y of [0.35, H - 0.2]) t.add(shift(K.box(L, 0.1, 0.06), 0, y, 0), { color:0xFFFFFF, t:[0, 0, -0.04] }); for(let i = 0; i < sn; i++) t.add(shift(K.box(0.2, H - 0.1, 0.05), 0, (H - 0.1) / 2 + 0.05, 0), { color:0xFFFFFF, t:[-L / 2 + (i + 0.5) * (L / sn), 0, 0.0] }); }), { color:slat });
    if(!native) return m;
    const dk = P.forest, md = P.leaf, X = i => -L / 2 + (i + 0.5) * step, bl = (r, x, y, z, sx, sy) => ({ r, x, y, z, sx, sy });   // hosszan elnyúló, egymásba érő tömbök
    m.add(pack(K, t => { for(let i = 0; i < n; i++) t.add(ico(K, 0.62 + (i % 3) * 0.06, 1), { color:0xFFFFFF, s:[1.5, 0.95, 1], r:[0, i * 40, 0], t:[X(i), 0.6, 0.3 + (i % 2) * 0.08] }); }), { color:dk });
    m.add(pack(K, t => { for(let i = 0; i < n; i++) t.add(ico(K, 0.46, 0), { color:0xFFFFFF, s:[1.4, 0.9, 1], r:[0, i * 55, 0], t:[X(i) + (i % 2 ? 0.35 : -0.35), 1.12 + (i % 3) * 0.1, 0.22] }); }), { color:md });
    m.add(pack(K, t => { for(let i = 0; i < n; i++) t.add(ico(K, 0.34, 0), { color:0xFFFFFF, s:[1.3, 0.8, 1], r:[0, i * 30, 0], t:[X(i) + step / 2, 0.42, 0.62] }); }), { color:mix(P.leaf, P.forest, 0.45) });
    m.add(balls(K, Array.from({ length:n }, (_, i) => [X(i) + (i % 2 ? -0.5 : 0.45), 0.95 + (i % 3) * 0.12, 0.95]), 0.09), { color:P.red });
    m.add(balls(K, Array.from({ length:n }, (_, i) => [X(i) + (i % 2 ? 0.4 : -0.4), 1.5 + (i % 2) * 0.05, 0.5]), 0.1), { color:P.cream });
    return m;
  }

  // ---------------- BOKOR: négy-öt lombtömb; rose: rózsák (piros-krém), berry: sötét bogyók (lilás), green: sima
  function shrub(K, o){
    o = o || {}; const S = F(), P = pal(K, o), R = rng(o.seed || 9), kind = o.kind || 'green', m = K.model();
    const dk = mix(P.forest, INK(), 0.2), md = mix(P.leaf, P.forest, kind === 'green' ? 0.7 : 0.8);   // tónus-lépcső: a bokor a fűnél ≥ 15 L*-gal sötétebb
    const B = [[0.46, dk, 0, 0.4, 0], [0.38, md, 0.42, 0.34, 0.1], [0.36, dk, -0.4, 0.3, -0.1], [0.3, md, 0.05, 0.72, 0.04], [0.2, md, -0.12, 0.18, 0.24]], lt = mix(P.leaf, P.forest, 0.42);
    for(const [r, c, x, y, z] of B) mass(m, K, r, c, x, y, z, 0.85, R);
    for(const [r, , x, y, z] of B.slice(0, 3)) tuft(m, K, lt, [r, x, y, z], 0.85, R);                                              // világosabb csomók a tetején
    m.add(rods(K, [[0.5, 0.3], [-0.52, 0.22], [0.2, 0.42]].map(([x, z]) => [[x * 0.5, 0.03, z * 0.5], [x * 1.1, 0.3, z * 0.9], 0.022]), 5), { color:P.trunk });   // ágas alj
    const spots = [[0.2, 0.52, 0.42], [-0.3, 0.46, 0.34], [0.55, 0.42, 0.3], [0.05, 0.9, 0.2], [-0.55, 0.38, 0.12], [0.35, 0.68, 0.32], [-0.1, 0.62, 0.42], [0.62, 0.55, -0.1]];
    if(kind === 'rose'){ m.add(balls(K, spots.slice(0, 6), 0.1), { color:P.red }); m.add(balls(K, spots.slice(6), 0.09), { color:P.cream }); }
    if(kind === 'berry') m.add(balls(K, spots, 0.07), { color:mix(P.red, INK(), 0.6) });
    return m;
  }

  // ---------------- LEVENDULA: szürkészöld lombtő, 11 szár, kúpos kalász. color: három tompított lila/kék
  const LAV = { violet:0x7A66A8, blue:0x6A7AB8, lilac:0x8E6AA0 };   // levendula-színek: a palettában nincs lila; tompított, L* ≈ 45–50, a világos fűtől ≥ 15 L* (JAVASLAT)
  function lavender(K, o){
    o = o || {}; const S = F(), P = pal(K, o), R = rng(o.seed || 4), sc = o.size || 1, m = K.model(), q = LAV[o.color] || LAV.violet;
    const flower = q, foliage = mix(P.forest, P.stone, 0.28);
    mass(m, K, 0.36 * sc, foliage, 0, 0.14 * sc, 0, 0.55, R); mass(m, K, 0.28 * sc, mix(foliage, P.forest, 0.4), 0.14 * sc, 0.12 * sc, 0.1 * sc, 0.5, R);
    const st = Array.from({ length:11 }, (_, i) => { const a = i * 2.4, r = (0.06 + (i % 4) * 0.07) * sc, h = (0.5 + (i % 3) * 0.1) * sc; return [[Math.cos(a) * r * 0.5, 0.1 * sc, Math.sin(a) * r * 0.5], [Math.cos(a) * r * 1.5, h, Math.sin(a) * r * 1.5], 0.012 * sc]; });
    m.add(rods(K, st, 4), { color:foliage });
    m.add(pack(K, t => st.forEach(([a, b]) => t.add(up(K, 0.02 * sc, 0.065 * sc, 0.3 * sc, 5), { color:0xFFFFFF, t:[b[0], b[1] - 0.06 * sc, b[2]] }))), { color:flower });
    return m;
  }

  Object.assign(FM, { fruitTree, shadeTree, hedge, shrub, lavender });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
