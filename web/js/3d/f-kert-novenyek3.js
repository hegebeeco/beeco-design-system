// ============================================================
//  F KERT – NÖVÉNYEK 3 – fajra szabott vadvirágok és őshonos cserjék közelről (a Kert lakói nézegetőhöz és a kerthez). Az F_MODELS-be kerülnek.
//  A rét, a vadvirág-csokor, a levendula és a sövény (általános formák): f-kert-novenyek.js, f-kert-novenyek2.js – ezeket nem rajzoljuk újra.
//
//  Állapot: JAVASLAT – a forma és a szín valódi fotók alapján (docs/f-rovar-referenciak.md). Lépték: 1 egység = 0,5 m, a talp y = 0, az eleje +Z.
//  wildflower(K, o)   opts: kind 'poppy' (pipacs, ~50 cm) | 'cornflower' (búzavirág, ~60 cm) | 'daisy' (margitvirág, ~55 cm) · s (nagyítás, alap 1) · seed.
//    A szirom kihúzott, kissé felhajló lap; a pipacs fekete tőfoltja és a búzavirág tölcsérei megépített elemek.
//  nativeShrub(K, o)  opts: kind 'hawthorn' (egybibés galagonya) | 'blackthorn' (kökény) | 'dogrose' (gyepűrózsa) · season 'tavasz' | 'nyar' | 'osz' · h (magasság, alap 2,4 = 1,2 m) · seed.
//    tavasz: a galagonya és a kökény fehéren virágzik (a kökény lomb nélkül, sötét ágakon); nyár: a gyepűrózsa rózsaszín virága; ősz: termés (galagonya bogyó, kökény hamvas kék, csipkebogyó).
//  A méz-sárga (#FECF39) csak a margitvirág közepén van (a jelenet egyetlen méz-eleme, ha ez a kiemelt tárgy).
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kert-novenyek3.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, rod, ico, mass, rng, bake } = FM.shape, mix = (a, b, k) => F().mix(a, b, k), INK = () => F().INK, deg = r => r * 180 / Math.PI;
  const pack = (K, f) => { const t = K.model(); f(t, 0xFFFFFF); return [...t.groups().values()].flat(); };   // egy színű elemcsoport egy hálóba
  // csillag-sokszög: n szirom/karéj, r külső, k a belső arány
  const star = (n, r, k, rot) => Array.from({ length:n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2 + (rot || 0), rr = i % 2 ? r * k : r; return [Math.cos(a) * rr, Math.sin(a) * rr]; });
  const lay = (K, poly, th) => K.extrude(poly, th);                       // a lap a XY síkban; a hívó fekteti és forgatja
  // szirom: lekerekített, a tövénél keskeny lap (hossz = 1), a XY síkban, a tő az origóban, +X felé nő
  const PETAL = [[0, 0], [0.25, 0.22], [0.62, 0.42], [0.92, 0.34], [1, 0.02], [0.92, -0.32], [0.62, -0.42], [0.25, -0.22]];
  const RAY = [[0, 0], [0.12, 0.08], [0.94, 0.1], [1, 0], [0.94, -0.1], [0.12, -0.08]];
  // virágfej: n szirom körben, cup fokkal felhajlik; at = a fej közepe, size = a szirom hossza
  function corolla(t, K, poly, n, size, cup, at, th, twist){
    for(let i = 0; i < n; i++) t.add(bake(K, lay(K, poly.map(([x, y]) => [x * size, y * size]), th), { r:[-90, 0, cup] }), { color:0xFFFFFF, r:[0, deg(i / n * Math.PI * 2 + (twist || 0)), 0], t:at });   // előbb felhajlik, aztán körbe áll
  }
  // levél: lándzsás vagy karéjos lap, a száron ferdén
  const LEAF = [[0, 0], [0.3, 0.12], [0.7, 0.1], [1, 0], [0.7, -0.1], [0.3, -0.12]];
  const LOBED = [[0, 0], [0.18, 0.1], [0.26, 0.24], [0.36, 0.1], [0.5, 0.2], [0.6, 0.08], [0.76, 0.14], [1, 0], [0.76, -0.14], [0.6, -0.08], [0.5, -0.2], [0.36, -0.1], [0.26, -0.24], [0.18, -0.1]];

  // ---------------- VADVIRÁG: egy tő közelről
  function wildflower(K, o){
    o = o || {}; const P = pal(K, o), R = rng(o.seed || 5), s = o.s || 1, kind = o.kind || 'poppy', m = K.model(), ink = INK();
    const stemC = kind === 'cornflower' ? mix(P.leaf, P.stone, 0.35) : mix(P.leaf, P.forest, 0.5), H = { poppy:1.0, cornflower:1.15, daisy:1.05 }[kind] * s, th = 0.012 * s;
    const heads = [[0, H, 0.02], [0.16 * s, H * 0.82, -0.1 * s], [-0.14 * s, H * 0.72, 0.12 * s]];
    m.add(pack(K, t => heads.forEach(([x, y, z]) => rod(t, K, [x * 0.2, 0, z * 0.2], [x, y, z], 0.016 * s, 5, 0xFFFFFF))), { color:stemC });   // szárak
    m.add(pack(K, t => { for(let i = 0; i < 6; i++){ const a = i * 1.05 + R() * 0.3, L = (kind === 'poppy' ? 0.36 : 0.3) * s;           // tőlevelek, kifelé dőlve
      t.add(bake(K, lay(K, (kind === 'poppy' || kind === 'daisy' ? LOBED : LEAF).map(([x, y]) => [x * L, y * L * (kind === 'cornflower' ? 0.6 : 1)]), th), { r:[-90, 0, 24 + R() * 14] }), { color:0xFFFFFF, r:[0, deg(a), 0], t:[0, 0.03 * s, 0] }); } }), { color:mix(stemC, P.forest, 0.25) });
    if(kind === 'poppy'){
      const red = mix(P.red, P.orange, 0.12), blot = mix(P.graphite, ink, 0.6);
      m.add(pack(K, t => heads.slice(0, 2).forEach(at => corolla(t, K, PETAL, 4, 0.2 * s, 34, at, th, R()))), { color:red });
      m.add(pack(K, t => heads.slice(0, 2).forEach(at => corolla(t, K, PETAL.map(([x, y]) => [x * 0.34, y * 0.5]), 4, 0.2 * s, 34, [at[0], at[1] + th * 1.2, at[2]], th, 0))), { color:blot });   // fekete tőfolt
      m.add(pack(K, t => heads.slice(0, 2).forEach(([x, y, z]) => t.add(ico(K, 0.032 * s, 0), { color:0xFFFFFF, s:[1, 1.1, 1], t:[x, y + 0.03 * s, z] }))), { color:mix(P.leaf, P.stone, 0.3) });   // magtok
      m.add(pack(K, t => heads.slice(0, 2).forEach(([x, y, z]) => t.add(lay(K, star(7, 0.034 * s, 0.5), th), { color:0xFFFFFF, r:[-90, 0, 0], t:[x, y + 0.065 * s, z] }))), { color:blot });   // bibekorona a tok tetején
      const bud = heads[2]; m.add(ico(K, 0.05 * s, 0), { color:mix(P.leaf, P.forest, 0.3), s:[0.8, 1.2, 0.8], r:[0, 0, 150], t:[bud[0] - 0.03 * s, bud[1] - 0.02 * s, bud[2]] });   // bókoló bimbó
    } else if(kind === 'cornflower'){
      const blue = 0x4F78C8, center = mix(0x4F78C8, ink, 0.45);   // a búzavirág kékje a palettán kívül van (JAVASLAT)
      m.add(pack(K, t => heads.forEach(([x, y, z]) => t.add(K.lathe([[0.012 * s, -0.06 * s], [0.04 * s, -0.03 * s], [0.032 * s, 0]], 7), { color:0xFFFFFF, t:[x, y, z] }))), { color:mix(stemC, P.forest, 0.35) });   // fészekpikkely-kehely
      m.add(pack(K, t => heads.forEach(([x, y, z]) => { for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2;
        t.add(bake(K, K.cylinder(0.022 * s, 0.004 * s, 0.085 * s, 7), { r:[0, 0, -62] }), { color:0xFFFFFF, r:[0, deg(a), 0], t:[x + Math.cos(a) * 0.04 * s, y + 0.01 * s, z - Math.sin(a) * 0.04 * s] }); } })), { color:blue });   // tölcséres szélső virágok
      m.add(pack(K, t => heads.forEach(([x, y, z]) => t.add(ico(K, 0.026 * s, 0), { color:0xFFFFFF, s:[1, 0.6, 1], t:[x, y + 0.012 * s, z] }))), { color:center });
    } else {
      m.add(pack(K, t => heads.slice(0, 2).forEach(at => corolla(t, K, RAY, 16, 0.12 * s, 6, at, th, R()))), { color:P.white });   // margitvirág: fehér nyelves virágok
      m.add(pack(K, t => heads.slice(0, 2).forEach(([x, y, z]) => t.add(ico(K, 0.038 * s, 1), { color:0xFFFFFF, s:[1, 0.45, 1], t:[x, y + 0.012 * s, z] }))), { color:P.honey });   // sárga korong
      const bud = heads[2]; m.add(ico(K, 0.04 * s, 0), { color:mix(P.leaf, P.forest, 0.3), s:[1, 0.7, 1], t:bud });
    }
    return m;
  }

  // ---------------- ŐSHONOS CSERJE: lombtömbök + évszakos virág vagy termés
  function nativeShrub(K, o){
    o = o || {}; const P = pal(K, {}), R = rng(o.seed || 11), kind = o.kind || 'hawthorn', season = o.season || 'nyar', h = (o.h || 2.4) / 2.4, m = K.model(), ink = INK();
    const bare = kind === 'blackthorn' && season === 'tavasz';                    // a kökény lomb előtt virágzik
    const autumn = season === 'osz' ? 0.3 : 0, wood = mix(P.trunk, ink, 0.3), dk = mix(mix(P.forest, ink, 0.2), P.wood, autumn), md = mix(mix(P.leaf, P.forest, 0.75), P.wood, autumn);   // ősszel a lomb csak melegebb, nem narancs: a termés így látszik
    const stems = [[0, 0, 0, -0.2, 1.7, 0.1], [0, 0, 0, 0.55, 1.5, -0.1], [0, 0, 0, -0.6, 1.3, -0.2], [0, 0, 0, 0.3, 1.9, 0.35], [0, 0, 0, 0.05, 1.2, -0.55]];
    m.add(pack(K, t => stems.forEach(([x0, y0, z0, x, y, z]) => rod(t, K, [x0, y0, z0], [x * h, y * h, z * h], (kind === 'dogrose' ? 0.035 : 0.05) * h, 5, 0xFFFFFF))), { color:wood });
    const L = [[0.55, dk, 0, 1.25, 0], [0.48, md, 0.55, 1.05, 0.12], [0.46, dk, -0.52, 0.95, -0.12], [0.4, md, 0.1, 1.7, 0.08], [0.36, dk, -0.25, 1.5, 0.35], [0.34, md, 0.42, 1.55, -0.3]];
    if(!bare) for(const [r, c, x, y, z] of L) mass(m, K, r * h, kind === 'dogrose' ? mix(c, P.leafLight, 0.12) : c, x * h, y * h, z * h, 0.8, R);
    // a virág vagy a termés a lomb felszínén: [x, y, z] pontok a tömbök külső oldalán
    const out = kind === 'dogrose' ? 1.06 : 0.95;   // a rózsa lapos virága a lomb elé kerül, a gömbös virág és termés félig bele
    const spots = Array.from({ length:24 }, (_, i) => { const [r, , x, y, z] = L[i % L.length], a = i * 2.39996, e = (i % 3 - 1) * 0.5; return [x * h + Math.cos(a) * Math.cos(e) * r * h * out, y * h + Math.sin(e) * r * h * 0.8 * out, z * h + Math.sin(a) * Math.cos(e) * r * h * out]; });
    const balls = (list, r, c, sq) => m.add(pack(K, t => list.forEach(p => t.add(ico(K, r * h, 0), { color:0xFFFFFF, s:[1, sq || 1, 1], t:p }))), { color:c });
    if(season === 'tavasz' && kind !== 'dogrose'){                               // fehér virágfürtök
      const twigs = stems.flatMap(([, , , x, y, z], i) => [0.55, 0.8].map((k, j) => { const a = [x * h * k, y * h * k, z * h * k], sd = (i + j) % 2 ? 1 : -1; return [a, [a[0] + sd * 0.32 * h, a[1] + 0.22 * h, a[2] + (j ? 0.18 : -0.18) * h]]; }));
      if(bare) m.add(pack(K, t => twigs.forEach(([a, b]) => rod(t, K, a, b, 0.03 * h, 5, 0xFFFFFF))), { color:wood });   // a kökény oldalágai
      const pts = bare ? stems.map(([, , , x, y, z]) => [x * h, y * h, z * h]).concat(twigs.flatMap(([a, b]) => [b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.04 * h, (a[2] + b[2]) / 2]])) : spots;
      balls(pts, bare ? 0.1 : 0.11, P.white); if(!bare) balls(spots.slice(0, 6).map(([x, y, z]) => [x, y + 0.05 * h, z]), 0.05, P.cream);
    } else if(kind === 'dogrose' && season !== 'osz'){                           // gyepűrózsa: 5 szirmú, halvány rózsaszín virág, sárga porzó
      const pink = mix(P.cream, P.red, 0.3);
      m.add(pack(K, t => spots.slice(0, 10).forEach((p, i) => { const c = L[i % L.length]; t.add(lay(K, star(5, 0.19 * h, 0.72, 0.3), 0.016), { color:0xFFFFFF, r:[-25 - (R() * 30), deg(Math.atan2(p[0] - c[2] * h, p[2] - c[4] * h)), 0], t:p }); })), { color:pink });   // a virág kifelé néz (a lombtömb közepétől)
      balls(spots.slice(0, 10).map(([x, y, z], i) => { const c = L[i % L.length], d = Math.hypot(x - c[2] * h, z - c[4] * h) || 1; return [x + (x - c[2] * h) / d * 0.02, y, z + (z - c[4] * h) / d * 0.02]; }), 0.045, mix(P.honey, P.wood, 0.4));
    } else if(season === 'osz'){                                                 // termés
      if(kind === 'hawthorn') balls(spots, 0.06, mix(P.red, ink, 0.25));
      else if(kind === 'blackthorn') balls(spots, 0.065, mix(0x5A6FA0, ink, 0.3));   // hamvas kék kökény (a palettán kívül, JAVASLAT)
      else balls(spots.slice(0, 14), 0.06, mix(P.red, P.orange, 0.2), 1.45);    // ovális csipkebogyó
    } else if(kind !== 'dogrose') balls(spots.slice(0, 10), 0.035, mix(P.leaf, P.leafLight, 0.5));   // nyár: zöld, éretlen termés
    return m;
  }

  Object.assign(FM, { wildflower, nativeShrub });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
