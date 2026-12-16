// ============================================================
//  F TÁRGYAK – az F stílus (low poly, Méz és olíva) saját készlete: csempe, növények, apróságok, és az „állapot a tárgyon” két mintája
//
//  Állapot: JAVASLAT (docs/javaslatok/44-f-stilus-3d.md). Szabályok: docs/3d-vilag.md 9. pont; a számok: F_STYLE.RULES.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K; a sima MODEL-lel is megépül, de akkor az anyagot te adod meg).
//  Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Lépték: a lombos fa kb. 2,9 egység magas, az alap csempe sugara 3,1.
//  Évszak: opts.season = 'osz' | 'tel' (vagy F_STYLE.withSeason('osz') készlettel) – csak a fű és a lomb színe változik.
//  Mozgatható részek: tree és bin { parts:true } hívással RÉSZEKET ad vissza, a saját forgáspontjukhoz mérve: tedd a rész csoportját a pivots[név] helyre.
//  Kell hozzá: js/art/art.js, js/art/model-kit.js, js/3d/f-stilus.js. Katalógus: 3d/katalogus.js („F low poly”), galéria: modellek.html.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  const deg = r => r * 180 / Math.PI;
  const pal = (K, o) => F().palette((o && o.season) || (K && K.season) || '');
  const color = (P, c, fallback) => c == null ? P[fallback] : typeof c === 'number' ? c : P[c] != null ? P[c] : P[fallback];

  // ---- segédek ---- (rng: ismételhető álvéletlen, Park–Miller – ugyanaz a mag mindig ugyanazt a tárgyat adja)
  function rng(seed){ let s = Math.max(1, Math.floor(seed || 7)) % 2147483647; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const shift = (tris, x, y, z) => tris.map(t => t.map(p => [p[0] + x, p[1] + y, p[2] + z]));
  const bake = (K, tris, o) => [...K.model().add(tris, Object.assign({}, o, { color:0xFFFFFF })).groups().values()][0];   // forgatás / eltolás a háromszögekbe írva
  const ico = (K, r, detail) => (K.icosphere || F().icosphere)(r, detail);
  const up = (K, rTop, rBottom, h, seg) => shift(K.cylinder(rTop, rBottom, h, seg), 0, h / 2, 0);                       // álló henger, a talpa az origóban (onnan dől)
  const block = (K, w, h, d, c) => shift(K.chamferBox(w, h, d, c), 0, h / 2, 0);                                        // letört élű hasáb, a talpa az origóban
  function mass(m, K, r, c, x, y, z, squash, R){ m.add(bake(K, ico(K, r, 1), { r:[R() * 172, R() * 172, R() * 172] }), { color:c, s:[1, squash || 0.82, 1], t:[x, y, z] }); }   // „lombtömb”: szabályos, 80 lapú gömb, elforgatva és lapítva (soha nem gyűrve)
  // tizenkét lapú tömb (szikla, komposzthalom): a dodekaéder 20 csúcsának burka
  function dodeca(K, r){ const p = (1 + Math.sqrt(5)) / 2, q = 1 / p, P = [], k = r / Math.sqrt(3);
    for(const x of [-1, 1]) for(const y of [-1, 1]){ for(const z of [-1, 1]) P.push([x, y, z]); P.push([0, x * q, y * p], [x * q, y * p, 0], [x * p, 0, y * q]); }
    return K.hull(P.map(v => v.map(n => n * k))); }
  function rod(m, K, a, b, r, seg, c){ const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1e-6;
    m.add(K.cylinder(r, r, L, seg), { color:c, t:[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r:[deg(Math.acos(Math.max(-1, Math.min(1, d[1] / L)))), deg(Math.atan2(d[0], d[2])), 0] }); }
  const place = (dst, src, x, z, ry, s) => dst.merge(src, { s:[s || 1, s || 1, s || 1], r:[0, deg(ry || 0), 0], t:[x, 0, z] });

  // ================= CSEMPE =================
  // hatszög-csempe: fű két közeli zöldben (néhány nagy folt), két földréteg, alatta lógó szikla. opts: radius (3,1), rock:false = szikla nélkül
  function tile(K, o){
    o = o || {}; const S = F(), P = pal(K, o), R = o.radius || 3.1, m = K.model();
    const plate = (r, top, h, b, c) => m.add(K.lathe([[r - b, top - h], [r, top - h + b], [r, top - b], [r - b, top]], 6), { color:c });
    plate(R, 0, 0.26, 0.06, P.grass); plate(R - 0.08, -0.24, 0.5, 0.06, P.soil); plate(R - 0.2, -0.72, 0.3, 0.05, S.mix(P.soil, S.INK, 0.28));
    for(const [x, z, sx, sz, ry] of [[-0.36, 0.3, 0.4, 0.27, 0.5], [0.4, -0.24, 0.33, 0.24, 2.1], [0.1, 0.52, 0.24, 0.17, 1.2]])
      m.add(up(K, 1, 1, 0.014, 7), { color:S.mix(P.grass, P.leaf, 0.7), s:[sx * R, 1, sz * R], r:[0, deg(ry), 0], t:[x * R, 0, z * R] });
    if(o.rock !== false) for(const [x, z, rt, rb, h, drop, ry] of [[0, 0, 0.84, 0.4, 0.42, 0, 0.2], [0.06, 0.04, 0.4, 0.13, 0.3, 0.42, 0.9], [-0.44, 0.16, 0.26, 0.08, 0.34, 0.2, 2.2], [0.4, -0.3, 0.22, 0.07, 0.26, 0.16, 1.4]])
      m.add(K.cylinder(rt * R, rb * R, h * R, 6), { color:S.mix(P.stone, S.INK, 0.5), r:[0, deg(ry), 0], t:[x * R, -1.02 - drop * R - h * R / 2, z * R] });
    return m;
  }

  // ================= NÖVÉNYEK =================
  // lombos fa: vékony, hajló törzs, három ág, hat külön lombtömb három zöldben. Az állapot a lombon látszik:
  // opts.mood 0 = szomjas (kevesebb, kisebb, sárguló, lejjebb lógó lomb) · 1 = rendben · 2 = jól van (nagyobb lomb, gyümölcs)
  // opts.fruit (alapból csak mood 2-nél) · opts.patch = a tövénél földfolt: száraz + lehullott levél / sima / sötét + virág · opts.parts → { trunk, crown, pivots } (a lomb a pivots.crown körül méretezhető)
  function tree(K, o){
    o = o || {}; const S = F(), P = pal(K, o), R = rng(o.seed), mood = o.mood == null ? 1 : o.mood, dry = mood === 0, k = dry ? 0.7 : mood === 2 ? 1.1 : 1, trunk = K.model(), crown = K.model();
    let c1 = P.leaf, c2 = P.leafLight, c3 = P.forest;
    if(dry){ c1 = S.mix(P.leaf, P.honey, 0.5); c2 = S.mix(P.leafLight, P.wood, 0.5); c3 = S.mix(P.forest, P.wood, 0.45); }
    for(const [rt, rb, h, x, y, rx, rz] of [[0.1, 0.2, 1.0, 0, 0, 0, 0], [0.06, 0.1, 0.95, 0, 0.95, 0, 0.18], [0.04, 0.07, 0.8, 0, 0.9, 0, -0.8], [0.04, 0.07, 0.8, 0.05, 1.3, 0, 0.9], [0.04, 0.07, 0.8, 0, 0.9, 0.8, 0]])
      trunk.add(up(K, rt, rb, h, 6), { color:P.trunk, r:[deg(rx), 0, deg(rz)], t:[x, y, 0] });
    let L = [[0.5, c1, 0.62, 1.58, 0], [0.46, c2, -0.62, 1.92, 0.05], [0.6, c2, -0.14, 2.42, 0], [0.42, c1, 0.02, 1.62, 0.6], [0.45, c3, -0.15, 2.0, -0.5], [0.32, c2, 0.66, 2.16, -0.2]];
    if(dry) L = [L[0], L[1], L[2], L[4]];
    const pivots = { crown:[0, 1.9, 0] }, py = pivots.crown[1];
    for(const [r, c, x, y, z] of L) mass(crown, K, r * k, c, x, y - (dry ? 0.14 : 0) - py, z, dry ? 0.64 : 0.82, R);
    if(o.fruit == null ? mood === 2 : o.fruit) for(const [x, y, z] of [[0.72, 1.2, 0.3], [-0.5, 1.56, 0.42], [0.2, 1.3, 0.92], [0.26, 2.02, 0.5]]) crown.add(shift(ico(K, 0.09, 0), x, y - py, z), { color:P.red });
    if(o.patch){
      trunk.add(up(K, 0.62, 0.62, 0.03, 7), { color:dry ? S.mix(P.soil, P.stone, 0.5) : mood === 2 ? S.mix(P.soil, S.INK, 0.3) : P.soil });
      if(dry) for(const [x, z, ry] of [[0.5, 0.3, 0.4], [-0.42, 0.5, 1.9], [0.15, -0.55, 3.0], [-0.6, -0.2, 0.9]]) trunk.add(up(K, 0.09, 0.09, 0.02, 5), { color:S.mix(P.leafLight, P.wood, 0.6), s:[1, 1, 0.6], r:[0, deg(ry), 0], t:[x, 0.03, z] });
      if(mood === 2) for(const [x, z, c] of [[0.5, 0.42, 'blossom'], [-0.46, 0.5, 'honey'], [0.1, -0.62, 'blossom']]) place(trunk, flower(K, { color:c, season:o.season }), x, z, 0, 1.3);
    }
    return o.parts ? { trunk, crown, pivots } : trunk.merge(crown, { t:pivots.crown });
  }
  // fenyő: négy egymásra tett, hétoldalú kúp, mindegyik kicsit elfordítva; télen és ősszel is olíva marad
  function pine(K, o){
    const P = pal(K, o), m = K.model();
    m.add(up(K, 0.08, 0.14, 0.55, 6), { color:P.trunk });
    [[0.78, 0.4], [0.64, 0.82], [0.5, 1.24], [0.34, 1.66]].forEach(([r, y], i) => m.add(up(K, 0, r, 0.78, 7), { color:i % 2 ? P.pineLight : P.pine, r:[0, deg(i * 0.5), 0], t:[0, y, 0] }));
    return m;
  }
  // bokor: négy lombtömb, négy bogyó
  function bush(K, o){
    const P = pal(K, o), R = rng(o && o.seed), m = K.model();
    for(const [r, c, x, y, z] of [[0.36, P.leaf, 0, 0.28, 0], [0.28, P.leafLight, 0.36, 0.22, 0.14], [0.26, P.forest, -0.32, 0.2, -0.06], [0.22, P.leafLight, 0.04, 0.5, 0.06]]) mass(m, K, r, c, x, y, z, 0.82, R);
    for(const [x, y, z] of [[0.2, 0.42, 0.3], [-0.14, 0.34, 0.3], [0.44, 0.3, 0.3], [0.02, 0.62, 0.22]]) m.add(shift(ico(K, 0.05, 0), x, y, z), { color:P.red });
    return m;
  }
  // palánta: szár, két lapított levél
  function seedling(K, o){
    const P = pal(K, o), R = rng(o && o.seed), m = K.model();
    m.add(up(K, 0.02, 0.025, 0.22, 6), { color:P.leaf }); mass(m, K, 0.11, P.leafLight, 0.09, 0.24, 0, 0.35, R); mass(m, K, 0.1, P.leaf, -0.08, 0.2, 0.02, 0.35, R);
    return m;
  }
  // fűcsomó: öt fűszál (szórásnak – nem számít tárgynak)
  function tuft(K, o){
    const P = pal(K, o), R = rng(o && o.seed), m = K.model();
    for(let i = 0; i < 5; i++) m.add(up(K, 0, 0.04, 0.32, 4), { color:i % 2 ? P.leaf : P.forest, r:[deg((R() - 0.5) * 0.5), 0, deg((i - 2) * -0.24)], t:[(i - 2) * 0.04, 0, (i % 2) * 0.05] });
    return m;
  }
  // virág: szár és egy kis fej. opts.color = színszerep ('blossom', 'honey', 'red', 'orange') vagy szám
  function flower(K, o){
    const P = pal(K, o), m = K.model(), c = color(P, o && o.color, 'blossom'), lf = s => [[[0, 0.08, 0], [s * 0.035, 0.11, 0.022], [s * 0.066, 0.19, 0]], [[0, 0.08, 0], [s * 0.066, 0.19, 0], [s * 0.035, 0.11, -0.022]]];
    m.add(up(K, 0.012, 0.014, 0.31, 4), { color:P.leaf }); m.add([lf(1), lf(-1)].flat().flatMap(t => [t, [t[0], t[2], t[1]]]), { color:P.leaf }); m.add(up(K, 0.07, 0.022, 0.07, 6), { color:c, t:[0, 0.3, 0] }); m.add(shift(ico(K, 0.036, 0), 0, 0.37, 0), { color:c === P.honey ? P.trunk : P.honey });   // szár, két levél (mindkét oldaluk látszik), sziromkehely, közép
    return m;
  }
  // gomba: szár és hétoldalú kalap
  function mushroom(K, o){
    const P = pal(K, o), m = K.model();
    m.add(up(K, 0.03, 0.04, 0.12, 6), { color:P.cream }); m.add(up(K, 0, 0.11, 0.1, 7), { color:P.red, t:[0, 0.12, 0] });
    return m;
  }

  // ================= TÁJ-ELEMEK =================
  // szikla: két tizenkét lapú tömb, nyújtva és döntve
  function rock(K, o){
    const P = pal(K, o), m = K.model();
    m.add(bake(K, dodeca(K, 0.5), { r:[23, 40, 11], t:[0, 0.5, 0] }), { color:P.stone, s:[1.3, 0.8, 1] });
    m.add(bake(K, dodeca(K, 0.5), { r:[63, 17, 29], t:[0, 0.5, 0] }), { color:P.stone, s:[0.8, 0.6, 0.7], t:[0.58, 0, 0.3] });
    return m;
  }
  // fekvő farönk világos vágásfelülettel és egy ágcsonkkal
  function log(K, o){
    const S = F(), P = pal(K, o), b = K.model(), m = K.model();
    b.add(up(K, 0.17, 0.17, 1.1, 8), { color:P.wood }); b.add(up(K, 0.13, 0.13, 0.02, 8), { color:S.mix(P.wood, S.CREAM, 0.55), t:[0, 1.1, 0] });
    b.add(up(K, 0.05, 0.07, 0.26, 6), { color:P.wood, r:[0, 0, deg(-1.0)], t:[0, 0.6, 0] });
    return m.merge(b, { r:[0, 0, 90], t:[0.55, 0.17, 0] });
  }
  // felhő: három lapított fehér tömb (a játékban ne vessen árnyékot: toThree(THREE, { castShadow:false }))
  function cloud(K, o){
    const P = pal(K, o), R = rng(o && o.seed), m = K.model();
    mass(m, K, 0.55, P.white, 0, 0, 0, 0.62, R); mass(m, K, 0.4, P.white, 0.55, -0.05, 0.1, 0.6, R); mass(m, K, 0.36, P.white, -0.5, -0.06, -0.05, 0.6, R);
    return m;
  }

  // ================= KERT ÉS UDVAR =================
  // magaságyás sarokoszlopokkal, három káposztával és négy répával
  function bed(K, o){
    const S = F(), P = pal(K, o), m = K.model();
    m.add(block(K, 2.0, 0.42, 1.0, 0.05), { color:P.wood }); m.add(block(K, 1.78, 0.1, 0.78, 0.02), { color:P.soil, t:[0, 0.36, 0] });
    for(const [x, z] of [[-0.93, -0.43], [0.93, -0.43], [-0.93, 0.43], [0.93, 0.43]]) m.add(block(K, 0.14, 0.52, 0.14, 0.02), { color:S.mix(P.wood, S.INK, 0.18), t:[x, 0, z] });
    for(let i = 0; i < 3; i++) m.add(ico(K, 0.2, 1), { color:P.leafLight, s:[1, 0.82, 1], t:[-0.6 + i * 0.6, 0.56, 0.08] });
    for(let i = 0; i < 4; i++){ m.add(up(K, 0, 0.05, 0.2, 7), { color:P.leaf, t:[-0.66 + i * 0.44, 0.44, -0.24] }); m.add(up(K, 0.04, 0.02, 0.05, 6), { color:P.orange, t:[-0.66 + i * 0.44, 0.42, -0.24] }); }
    return m;
  }
  // locsolókanna: test, kiöntő mézszínű rózsával, fogantyú
  function can(K, o){
    const P = pal(K, o), m = K.model(), A = [90, 150, 210, 270].map(a => [-0.2 + Math.cos(a * Math.PI / 180) * 0.15, 0.28 + Math.sin(a * Math.PI / 180) * 0.15, 0]);
    m.add(up(K, 0.2, 0.23, 0.42, 8), { color:P.water }); m.add(up(K, 0.035, 0.05, 0.46, 6), { color:P.water, r:[0, 0, deg(-1.0)], t:[0.2, 0.2, 0] });
    m.add(up(K, 0.085, 0.045, 0.06, 8), { color:P.honey, r:[0, 0, deg(-1.0)], t:[0.585, 0.44, 0] });
    for(let i = 0; i < 3; i++) rod(m, K, A[i], A[i + 1], 0.03, 5, P.water);
    return m;
  }
  // komposztáló: léces láda nyitott tetővel, benne halom és konyhai maradék; a fedele az oldalának támasztva
  function compost(K, o){
    const S = F(), P = pal(K, o), R = rng(o && o.seed), m = K.model(), dk = S.mix(P.wood, S.INK, 0.2);
    for(const [x, z] of [[-0.62, -0.52], [0.62, -0.52], [-0.62, 0.52], [0.62, 0.52]]) m.add(block(K, 0.13, 1.0, 0.13, 0.02), { color:dk, t:[x, 0, z] });
    for(let i = 0; i < 3; i++){ const y = 0.1 + i * 0.3;
      m.add(block(K, 1.24, 0.2, 0.06, 0.015), { color:P.wood, t:[0, y, -0.52] }); if(i < 2) m.add(block(K, 1.24, 0.2, 0.06, 0.015), { color:P.wood, t:[0, y, 0.52] });
      for(const x of [-0.62, 0.62]) m.add(block(K, 0.06, 0.2, 1.04, 0.015), { color:P.wood, t:[x, y, 0] }); }
    m.add(bake(K, dodeca(K, 0.5), { r:[17, 29, 6] }), { color:S.mix(P.soil, S.INK, 0.3), s:[1.2, 0.62, 1.0], t:[0, 0.4, 0] });
    m.add(shift(ico(K, 0.09, 0), -0.2, 0.72, 0.14), { color:P.red }); m.add(shift(ico(K, 0.08, 0), 0.24, 0.7, -0.06), { color:P.orange }); mass(m, K, 0.13, P.leafLight, 0.02, 0.74, 0.22, 0.4, R);
    m.add(block(K, 0.06, 1.0, 1.0, 0.02), { color:dk, r:[0, 0, deg(-0.27)], t:[-0.98, 0, 0.05] }); m.add(block(K, 0.05, 0.1, 0.4, 0.015), { color:P.graphite, r:[0, 0, deg(-0.27)], t:[-1.05, 0.45, 0.05] });
    return m;
  }
  // kerekes kuka. Az állapot a kukán látszik: opts.fill 0…1 → szintcsík az elején; 1-nél a fedél nem csukódik le, és három darab kilóg.
  // fill nélkül: krémszínű hatszög-jel az elején. opts.color = 'binYellow' | 'binBlue' | szám.
  // opts.parts → { body, lid, level, over } a saját forgáspontjukhoz mérve; a helyük: pivots (lid: X körül nyílik, level: Y mentén nő, over: méretezve bukkan elő)
  function bin(K, o){
    o = o || {}; const S = F(), P = pal(K, o), c = color(P, o.color, 'binYellow'), dk = S.mix(c, S.INK, 0.2), fill = o.fill == null ? null : Math.max(0, Math.min(1, o.fill)), full = fill != null && fill >= 1;
    const body = K.model(), lid = K.model(), level = K.model(), over = K.model(), pivots = { lid:[0, 1.2, -0.45], level:[0, 0.34, 0.42], over:[0, 1.2, 0.05] };
    body.add(K.cylinder(0.96 * 0.7071, 0.8 * 0.7071, 1.1, 4), { color:c, r:[0, 45, 0], t:[0, 0.65, 0] });                    // fölfelé szélesedik, mint a valódi
    for(const x of [0.32, -0.32]) body.add(K.cylinder(0.13, 0.13, 0.09, 8), { color:P.graphite, r:[0, 0, 90], t:[x, 0.13, -0.38] });
    body.add(up(K, 0.035, 0.035, 0.9, 6), { color:dk, r:[0, 0, -90], t:[-0.45, 1.3, -0.44] });                                // fogantyú hátul
    lid.add(block(K, 1.02, 0.15, 0.94, 0.05), { color:dk, t:[0, 0, 0.47] }); lid.add(block(K, 0.5, 0.06, 0.1, 0.02), { color:dk, t:[0, 0.13, 0.89] });
    if(fill == null) body.add(K.cylinder(0.19, 0.19, 0.03, 6), { color:P.cream, r:[deg(Math.PI / 2 - 0.07), 0, 0], t:[0, 0.72, 0.46] });
    else {
      body.add(shift(K.box(0.2, 0.74, 0.03), 0, 0.37, 0), { color:S.mix(c, S.INK, 0.62), r:[deg(0.073), 0, 0], t:[0, 0.3, 0.42] });
      level.add(bake(K, shift(K.box(0.13, 0.66, 0.03), 0, 0.33, 0.012), { r:[deg(0.073), 0, 0] }), { color:P.cream });
    }
    over.add(K.box(0.34, 0.4, 0.3), { color:P.cream, r:[11, 29, 14], t:[-0.2, 0.1, 0.07] }); over.add(K.box(0.3, 0.34, 0.26), { color:P.wood, r:[-11, -23, -11], t:[0.2, 0.07, 0.15] });
    over.add(up(K, 0.1, 0.1, 0.4, 6), { color:S.mix(P.water, S.CREAM, 0.3), r:[17, 0, -20], t:[0.02, 0.02, -0.17] });
    if(o.parts) return fill == null ? { body, lid, pivots } : { body, lid, level, over, pivots };
    body.merge(lid, { r:[full ? deg(-0.62) : 0, 0, 0], t:pivots.lid });
    if(fill != null && fill > 0.02) body.merge(level, { s:[1, Math.max(0.03, fill), 1], t:pivots.level });
    if(full) body.merge(over, { t:pivots.over });
    return body;
  }

  // ================= MINTA: minta-sziget a csempe-szabályra: 1 főszereplő (komposztáló), 2 kísérő (fa, fenyő), 3 apróság (bokor, palánták, kanna), szórás (fűcsomó, virág)
  function sampleTile(K, o){
    const t = tile(K, o), hero = K.model(), companions = K.model(), small = K.model(), scatter = K.model();
    place(hero, compost(K, o), 0.5, 0.55, -0.35, 1.25);
    place(companions, tree(K, Object.assign({ fruit:true }, o)), -1.5, -1.2, 0.3, 1.15); place(companions, pine(K, o), 1.55, -1.6, 0, 1.25);
    place(small, bush(K, o), -2.0, 0.75, 0, 1.2); place(small, can(K, o), 2.0, 1.25, -0.9, 1.4);
    for(const [x, z] of [[-1.05, 1.75], [-0.6, 2.0], [-0.15, 1.85]]) place(small, seedling(K, o), x, z, x * 3, 1.5);
    for(const [x, z] of [[2.3, -0.2], [-0.4, -2.1], [1.2, 2.2]]) place(scatter, tuft(K, o), x, z, z, 1.5);
    place(scatter, flower(K, Object.assign({}, o, { color:'blossom' })), -2.3, -0.3, 0, 1.6); place(scatter, flower(K, Object.assign({}, o, { color:'honey' })), -2.0, -0.65, 0, 1.6);
    return { tile:t, hero, companions, small, scatter };
  }

  const F_MODELS = Object.defineProperty({ tile, tree, pine, bush, seedling, tuft, flower, mushroom, rock, log, cloud, bed, can, compost, bin, sampleTile }, 'shape', { value:{ pal, color, rng, shift, bake, ico, up, block, mass, dodeca, rod, place } });   // shape: a közös segédek a többi F fájlnak (3d/f-haztartas.js) – nem felsorolható, nem builder
  if(node){ module.exports = F_MODELS; return; }
  root.F_MODELS = F_MODELS;
})(typeof window !== 'undefined' ? window : globalThis);
