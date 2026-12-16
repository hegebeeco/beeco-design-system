// ============================================================
//  F UTCA I. – autó, utcai fa, lámpaoszlop, villanyoszlop, utca-színek (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom utcája (docs/jatek-iranyelvek.md 4–4a., 7.). Lépték: a játék egysége (haz.json). Y fel, talp y = 0, az eleje +Z. Méz és kontúr nincs rajta.
//  car opts: w (3,4), d (8,2 – a hossz), h (2,6), color (hex; a palettához tompítva), kind 'sedan' | 'hatch'. Oldalanként kerék + felni, sötét kerékív, ablaksáv (üvegtest + tetőlemez), lámpák, rács, lökhárítók.
//    A karosszéria tónusa az úttesttől (streetTones().road) legalább 15 L*-gal elválik: ha a megadott szín túl közel esne, krém vagy tinta felé tolódik. Elemszám 8.
//  streetTree opts: h (18), crown (8 = a lomb ÁTMÉRŐJE, mint a haz.json „crown”), season 'tavasz' | 'nyar' | 'osz' | 'tel', seed. Fa-rács a talpán (a játék is rajzol ilyet), kiszélesedő törzs, négy ág, kilenc lombtömb (tél: csupasz ágak, tavasz: rózsaszín-krém virágzás).
//  streetLamp opts: h (2,6; a lámpás a tetejétől 0,38-ra), on (meleg krém búra + halvány fényfolt a talajon (r 0,65), nem méz · alapból tompa búra).
//  powerPole opts: h (3,6): betonlábazat, kúpos acélszár, bilincsek, kapcsolódoboz, fa kereszttartó, két merevítő és két szigetelő, sapka.
//  streetTones(K) → { road, roadLine, crossing, pavement, kerb } (hex számok): út–járda ≥ 15 L*, felfestés–út ≥ 30 L*; a kint világos fűtől (L* ≈ 76–80) a járda is elválik. A játék lapos doboz-felületeihez.
//  Elemszám = model.add hívások: autó 8 · fa ≈ 15 (tél ≈ 7) · lámpa 9 (on: 10) · villanyoszlop 11. Betöltési sorrend: 3d/f-modellek.js és f-epulet.js UTÁN (annak pile-ját használja). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-utca.js: előbb a 3d/f-modellek.js töltődjön be');
  if(!FM.epulet && node) require('./f-epulet.js');
  const { pal, shift, up, rng, mass, rod, bake } = FM.shape, { pile } = FM.epulet;
  const mix = (a, b, k) => F().mix(a, b, k), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lstar = h => { const y = 0.2126 * lin(h >> 16 & 255) + 0.7152 * lin(h >> 8 & 255) + 0.0722 * lin(h & 255); return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y; };
  const num = (c, d) => typeof c === 'number' ? c : typeof c === 'string' && c[0] === '#' ? parseInt(c.slice(1), 16) : d;
  const place = (t, f) => t.map(q => q.map(f));                      // pontonkénti átalakítás
  const hull = (K, pts) => K.hull(pts);

  // ================= UTCA-SZÍNEK =================
  function streetTones(K){
    const P = pal(K, {});
    return { road:mix(P.graphite, P.stone, 0.1), roadLine:mix(P.cream, P.stone, 0.3), crossing:mix(P.cream, P.stone, 0.5), pavement:mix(P.stone, P.graphite, 0.52), kerb:mix(P.stone, P.graphite, 0.15) };
  }
  // a szín L*-ja legalább min-nel eltér a ref-étől: ha közel van, a távolabbi irányba (krém / tinta) tolódik
  function apart(c, ref, min){ const dark = lstar(c) < lstar(ref); let k = 0, out = c;
    while(Math.abs(lstar(out) - lstar(ref)) < min && k < 20){ k++; out = mix(c, dark ? F().INK : 0xFFF8E7, k * 0.06); } return out; }

  // ================= AUTÓ =================
  function car(K, o){
    o = o || {}; const P = pal(K, o), S = F(), T = streetTones(K), w = o.w || 3.4, L = o.d || 8.2, h = o.h || 2.6, sedan = o.kind !== 'hatch', u = L / 8.2, hs = h / 2.6, hw = w / 2 - 0.04;
    const body = apart(mix(mix(num(o.color, 0x5D7A96), P.graphite, 0.12), P.stone, 0.1), T.road, 15), m = K.model(), p = pile(K);
    const C = { glass:mix(P.water, S.INK, 0.8), tire:mix(P.graphite, S.INK, 0.55), rim:mix(P.stone, P.graphite, 0.12), trim:mix(P.graphite, S.INK, 0.35), lamp:P.cream, tail:mix(P.red, S.INK, 0.12), seam:mix(body, S.INK, 0.42) };
    const Z = z => z * u, Y = y => y * hs;
    const ring = (z, y0, y1, k) => [[-1, 0], [1, 0], [-1, 1], [1, 1]].flatMap(([s, top]) => [[s * hw * k, Y(top ? y1 - 0.2 : y0 + 0.12), Z(z)]]).concat([[-hw * k * 0.84, Y(y1), Z(z)], [hw * k * 0.84, Y(y1), Z(z)], [-hw * k, Y(y0), Z(z)], [hw * k, Y(y0), Z(z)]]);
    const rings = [[-4.1, 0.55, 1.16, 0.8], [-3.8, 0.38, 1.5, 0.95], [-3.3, 0.38, 1.77, 1], [3.3, 0.38, 1.72, 1], [3.85, 0.4, 1.44, 0.93], [4.1, 0.5, 1.2, 0.82]];
    m.add(hull(K, rings.flatMap(r => ring(...r))), { color:body });
    const zb = sedan ? -3.0 : -3.55, zt = sedan ? -1.6 : -2.2, cab = (z0, z1, y, k) => [[-1, z0], [1, z0], [-1, z1], [1, z1]].map(([s, z]) => [s * hw * k, Y(y), Z(z)]);
    m.add(hull(K, [...cab(zb, 2.05, 1.6, 0.78), ...cab(zb + 0.4, 1.7, 2.1, 0.7), ...cab(zt, 0.75, 2.5, 0.55)]), { color:C.glass });
    m.add(hull(K, [...cab(zt - 0.1, 0.8, 2.52, 0.5), ...cab(zt - 0.2, 0.9, 2.36, 0.61)]), { color:body });   // tetőlemez
    for(const s of [-1, 1]){
      p.box(C.trim, s * (hw + 0.005) - 0.025, s * (hw + 0.005) + 0.025, Y(0.4), Y(1.4), Z(-3.2), Z(-1.9));                                 // kerékívek (sötét lap a karosszérián)
      p.box(C.trim, s * (hw + 0.005) - 0.025, s * (hw + 0.005) + 0.025, Y(0.4), Y(1.4), Z(1.9), Z(3.3));
      p.box(C.lamp, Math.min(s * 0.62, s * 1.12), Math.max(s * 0.62, s * 1.12), Y(0.9), Y(1.08), Z(4.06), Z(4.13));                                              // fényszóró
      p.box(C.tail, Math.min(s * 0.62, s * 1.12), Math.max(s * 0.62, s * 1.12), Y(0.94), Y(1.12), Z(-4.13), Z(-4.06));                                                             // hátsó lámpa
    }
    p.box(C.trim, -0.5, 0.5, Y(0.84), Y(1.05), Z(4.07), Z(4.12)); p.box(C.trim, -1.22, 1.22, Y(0.4), Y(0.7), Z(3.84), Z(4.125)); p.box(C.trim, -1.22, 1.22, Y(0.4), Y(0.7), Z(-4.125), Z(-3.84));   // rács, lökhárítók
    p.box(C.lamp, -0.4, 0.4, Y(0.46), Y(0.64), Z(4.125), Z(4.14)); p.box(C.lamp, -0.4, 0.4, Y(0.46), Y(0.64), Z(-4.14), Z(-4.125));                                                     // rendszámtáblák
    for(const s of [-1, 1]){ const X = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)], side = (c, z0, z1, y0, y1) => p.box(c, ...X(hw - 0.01, hw + 0.014), Y(y0), Y(y1), Z(z0), Z(z1));
      for(const z of [1.78, -0.1, -1.86]) side(C.seam, z - 0.022, z + 0.022, 0.52, 1.56);                                                                                                // ajtóvonalak
      side(C.trim, -1.9, 1.9, 0.392, 0.5); for(const z of [1.2, -0.72]) side(C.lamp, z, z + 0.34, 1.3, 1.37);                                                                            // küszöb, kilincsek
      p.box(body, ...X(hw * 0.84, hw + 0.075), Y(1.57), Y(1.8), Z(1.72), Z(1.98)); p.box(C.trim, ...X(hw * 0.86, hw + 0.07), Y(1.6), Y(1.77), Z(1.7), Z(1.72));                         // visszapillantó tükör
      m.add(hull(K, [[0.795, 1.58], [0.715, 2.1], [0.568, 2.488]].flatMap(([k, y]) => [-0.22, 0.06].flatMap(z => [[s * hw * k, Y(y), Z(z)], [s * hw * (k - 0.06), Y(y), Z(z)]]))), { color:body });   // B oszlop az üvegen
    }
    const wr = 0.6 * clamp(hs, 0.8, 1.2), cx = hw - 0.15;
    for(const sx of [-1, 1]) for(const sz of [-1, 1]){
      const cyl = (r, wd, c) => p.tris(c, place(K.cylinder(r, r, wd, 8), q => [sx * cx + q[1], wr + 0.02 + q[0], sz * Z(2.6) + q[2]]).map(t => [t[0], t[2], t[1]]));   // a henger Y tengelye az X-re fordítva (tükrözés: a körüljárás megfordul)
      cyl(wr, 0.42, C.tire); cyl(wr * 0.62, 0.436, C.rim); cyl(wr * 0.47, 0.444, C.trim); cyl(wr * 0.17, 0.46, C.rim);                                                                 // gumi, felni, sötét tárcsa, kerékagy
      const wx = sx * cx, wy = wr + 0.02, wz = sz * Z(2.6), a = wr * 0.5, b = wr * 0.085;
      p.box(C.rim, wx - 0.226, wx + 0.226, wy - b, wy + b, wz - a, wz + a); p.box(C.rim, wx - 0.226, wx + 0.226, wy - a, wy + a, wz - b, wz + b);                                       // küllők (kereszt)
    }
    return p.flush(m);
  }

  // ================= UTCAI FA =================
  const CROWN = [[.55, -.55, -.1, .1], [.55, .55, -.05, 0], [.5, .05, -.1, -.6], [.5, 0, -.05, .62], [.6, 0, .3, 0], [.42, .45, .5, .25], [.42, -.4, .55, -.2], [.34, 0, .95, 0], [.4, .8, -.35, -.3]];
  function streetTree(K, o){
    o = o || {}; const P = pal(K, o), S = F(), R = rng(o.seed || 3), H = o.h || 18, Rc = (o.crown || 8) / 2, season = o.season || '', winter = season === 'tel', spring = season === 'tavasz', k = H / 18, m = K.model();
    const bark = mix(P.trunk, P.stone, 0.12), cy = H - Rc * 0.95, grate = mix(P.graphite, S.INK, 0.2), p = pile(K);
    for(const s of [-1, 1]){ p.box(grate, -0.75, 0.75, 0, 0.1, s * 0.7 - 0.05, s * 0.7 + 0.05); p.box(grate, s * 0.7 - 0.05, s * 0.7 + 0.05, 0, 0.1, -0.65, 0.65); }
    p.flush(m); m.add(up(K, 0.62, 0.62, 0.05, 8), { color:P.soil });
    m.add(up(K, 0.4 * k + 0.1, 0.62, 0.8, 8), { color:bark }); m.add(up(K, 0.26 * k + 0.12, 0.4 * k + 0.1, cy - 0.7, 8), { color:bark, t:[0, 0.8, 0] });
    const dir = [[0.55, -0.2], [-0.5, 0.22], [0.12, 0.55], [-0.15, -0.5]], reach = Rc * (winter ? 0.7 : 0.45);
    const br = (a, b, r) => { const t = K.model(); rod(t, K, a, b, r, 6, 0xFFFFFF); return [...t.groups().values()].flat(); };
    m.add(dir.flatMap(([x, z], i) => br([0, H * 0.45, 0], [x * reach, cy + Rc * (winter ? 0.5 : 0.1), z * reach], 0.26 * k + 0.05)).concat(winter ? dir.flatMap(([x, z]) => [-1, 1].flatMap(e => [br([x * reach, cy + Rc * 0.5, z * reach], [x * reach * 1.5 - e * z * Rc * 0.5, cy + Rc * 0.95, z * reach * 1.5 + e * x * Rc * 0.5], 0.1), br([x * reach * 1.25 - e * z * Rc * 0.25, cy + Rc * 0.72, z * reach * 1.25 + e * x * Rc * 0.25], [x * reach * 2 - e * z * Rc * 0.75, cy + Rc * 1.25, z * reach * 2 + e * x * Rc * 0.75], 0.05)].flat())) : []), { color:bark });
    if(!winter){
      const tone = spring ? [mix(P.leaf, P.forest, 0.35), mix(P.cream, P.red, 0.36), mix(P.cream, P.red, 0.14)] : [P.forest, season === 'osz' ? P.forest : mix(P.leaf, P.forest, 0.25), P.leaf];
      CROWN.forEach(([r, x, y, z], i) => mass(m, K, r * Rc, tone[y > 0.4 ? 2 : i % 3 === 1 ? 1 : 0], x * Rc, cy + y * Rc, z * Rc, 0.85, R));
      CROWN.forEach(([r, x, y, z]) => { if(y > 0.4) return; const q = r * Rc, d = Math.hypot(x, z) || 1;                           // világos csomók a sötét oldaltömbök vállán (a tömb befoglaló méretén belül)
        m.add(bake(K, FM.shape.ico(K, q * 0.45, 0), { r:[R() * 172, R() * 172, R() * 172] }), { color:tone[2], s:[1, 0.85, 1], t:[x * Rc + x / d * q * 0.45, cy + y * Rc + q * 0.85 * 0.55, z * Rc + z / d * q * 0.45] }); });
    }
    return m;
  }

  // ================= LÁMPAOSZLOP =================
  function streetLamp(K, o){
    o = o || {}; const P = pal(K, o), S = F(), H = o.h || 2.6, on = !!o.on, m = K.model(), p = pile(K), T = streetTones(K), yl = H - 0.38;
    const dark = mix(P.graphite, S.INK, 0.3), metal = mix(P.graphite, P.stone, 0.3), glass = on ? P.cream : mix(P.stone, P.graphite, 0.6);
    m.add(up(K, 0.2, 0.24, 0.1, 8), { color:mix(P.stone, P.graphite, 0.15) }); m.add(up(K, 0.12, 0.17, 0.5, 8), { color:dark, t:[0, 0.1, 0] });
    m.add(up(K, 0.075, 0.075, 0.05, 8), { color:metal, t:[0, 0.6, 0] }); m.add(up(K, 0.04, 0.07, H - 0.88, 8), { color:dark, t:[0, 0.65, 0] });
    for(const y of [1.35, H - 0.4]) p.box(metal, -0.06, 0.06, y, y + 0.04, -0.06, 0.06);
    p.box(metal, -0.15, 0.15, yl, yl + 0.04, -0.15, 0.15); p.box(metal, -0.16, 0.16, yl + 0.34, yl + 0.38, -0.16, 0.16);
    for(const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.box(dark, a * 0.125 - 0.016, a * 0.125 + 0.016, yl + 0.04, yl + 0.34, b * 0.125 - 0.016, b * 0.125 + 0.016);
    p.box(glass, -0.12, 0.12, yl + 0.04, yl + 0.34, -0.12, 0.12);
    p.flush(m); m.add(up(K, 0, 0.25, 0.2, 6), { color:dark, t:[0, yl + 0.38, 0] }); m.add(shift(K.icosphere ? K.icosphere(0.045, 0) : F().icosphere(0.045, 0), 0, yl + 0.62, 0), { color:metal });
    if(on) m.add(up(K, 0.65, 0.65, 0.012, 8), { color:mix(T.pavement, P.cream, 0.45), t:[0, 0.004, 0] });
    return m;
  }

  // ================= VILLANYOSZLOP =================
  function powerPole(K, o){
    o = o || {}; const P = pal(K, o), S = F(), H = o.h || 3.6, m = K.model(), p = pile(K), steel = mix(P.stone, P.graphite, 0.45), wood = mix(P.wood, P.trunk, 0.5), dark = mix(P.graphite, S.INK, 0.3), ins = mix(P.water, P.stone, 0.35);
    m.add(up(K, 0.2, 0.24, 0.35, 8), { color:mix(P.stone, P.graphite, 0.15) }); m.add(up(K, 0.07, 0.11, H - 0.35, 8), { color:steel, t:[0, 0.35, 0] });
    for(const [y, r] of [[0.9, 0.115], [2.1, 0.098]]) m.add(up(K, r, r, 0.06, 8), { color:dark, t:[0, y - 0.03, 0] });
    p.box(mix(P.stone, P.cream, 0.4), 0.08, 0.2, 1.39, 1.61, -0.045, 0.045); p.box(wood, -0.5, 0.5, H - 0.33, H - 0.23, -0.05, 0.05);
    for(const s of [-1, 1]){
      rod(m, K, [s * 0.07, H - 0.65, 0], [s * 0.4, H - 0.3, 0], 0.02, 5, wood);   // merevítő
      p.box(dark, s * 0.4 - 0.012, s * 0.4 + 0.012, H - 0.2, H - 0.12, -0.012, 0.012); p.tris(ins, place(K.cylinder(0.04, 0.05, 0.08, 6), q => [q[0] + s * 0.4, q[1] + H - 0.1, q[2]]));
    }
    p.flush(m); m.add(up(K, 0, 0.09, 0.14, 8), { color:dark, t:[0, H - 0.0, 0] });
    return m;
  }

  FM.street = { pile, lstar, num, place, apart };   // az f-utca2.js ezt használja
  Object.defineProperty(FM, 'street', { enumerable:false });
  Object.assign(FM, { streetTones, car, streetTree, streetLamp, powerPole });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
