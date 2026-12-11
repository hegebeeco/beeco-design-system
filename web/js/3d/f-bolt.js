// ============================================================
//  F BOLT I. – csomagolásmentes bolt: utcai homlokzat, a bolt héja, adagoló-silósor, mérleg (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom szomszédos telkének boltja (25 × 75-ös telek utcai frontja). Lépték: 1 egység ≈ 1 méter (a játékos szemmagassága ~1,6). Y fel, talp y = 0, az eleje +Z (az utca felé). Méz, textúra és kontúr nincs rajta.
//  Valódi bolt neve, logója nincs: a cégtábla üres színfolt (krém mező olíva kerettel) – a játék tesz rá feliratot, ha kell.
//  Tengelyek (shopFront + shopShell együtt egy zárt épület): mindkettő origója a HOMLOKFAL síkjának közepe (x = 0, z = 0 az utcai oldal), a bolt hátrafelé, −Z irányba nyúlik; a fal vastagsága 0,3 (z −0,3 … 0).
//  shopFront opts: w (12), h (4: a parapet tetejéig). Középen bejárati ajtónyílás (1,5 széles × 2,5 magas; a nyílás szabad, a nyitott üvegajtólap befelé fordítva a bal oldalfalnál áll, a küszöb 0,08), két nagy kirakat
//    ('glass:1' áttetsző üveggel; mögötte kirakat-pad befőttesüvegekkel és vászonzsákokkal), lábazat, ferde csíkos vászon előtető (1,3 kinyúlás), üres cégtábla-mező az ajtó fölött.
//  shopShell opts: w (12), d (10: a homlokfaltól a hátfalig), h (3,6: a BELSŐ belmagasság; a tető teteje h + 0,2, a parapet h + 0,4 – a shopFront h = 4 alapjával egyezik). Oldal- és hátfal, lapos tető attikával, padló (felső éle y = 0,08),
//    mennyezeti gerendák, hátul ajtó az udvarra (x = 3,05, 1,0 széles). A falak belül ugyanolyan világosak, mint kívül. A homlokfalat a shopFront adja (a héj z −0,3-nál ér hozzá).
//  bulkSilos opts: n (5, 4–6), fills (a tartalmak: színek vagy tónus-nevek – rice, beans, oats, lentil, nut, coffee, muesli –, ciklikusan; alap: rice, beans, oats, lentil). A HÁTLAP a z = 0 síkban, a berendezés +Z felé nyúlik; szélesség n · 0,42 + 0,12, y 0,95 … 2,4. Falitartó deszkán n henger (a teli magasságú 'glass:1' cső mögött/benn a tartalom: rizs, bab, zab, lencse), tölcsér, kifolyó, kar, alatta tálca-polc.
//  tareScale: 0,42 × 0,36 alapon mérleg (kijelző = üres sötétzöld színfolt) + egy üvegedény rizzsel. Pultra tehető, a talpa y = 0.
//  Közös segédek: F_MODELS.bolt (nem builder, nem felsorolható) – az f-bolt2.js is ezt használja.
//  Elemszám (model.add): homlokzat 8 · héj 7 · silók 8 · mérleg 6 – az azonos színű hasábok egy tömbbe gyűjtve. Betöltési sorrend: 3d/f-modellek.js és f-epulet.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-bolt.js: előbb a 3d/f-modellek.js töltődjön be');
  if(!FM.epulet && node) require('./f-epulet.js');
  const { pal, shift, up, block } = FM.shape, { pile } = FM.epulet;
  const mix = (a, b, k) => F().mix(a, b, k), G = 'glass:1';

  // a bolt színei egy helyen (Méz és olíva: zsálya fal, sötét olajfa-barna fa, krém vászon); a padló középtónusú, meleg, sötét szürkésbarna (L* ≈ 28; a játék fénye a tónusokat összenyomja: a renderen ≈ 54): a fal és a bútor is ≥ 12–15 L*-gal világosabb nála a renderen
  const tones = P => { const INK = F().INK, timber = mix(mix(P.wood, P.soil, 0.62), INK, 0.12);
    return { wall:mix(P.leaf, P.cream, 0.74), plinth:mix(P.stone, P.graphite, 0.5), timber, timberLight:mix(timber, P.cream, 0.4), top:mix(P.wood, P.stone, 0.5), floor:mix(mix(P.soil, P.graphite, 0.5), 0x1c1814, 0.3), roof:mix(P.cream, P.stone, 0.3),
      cream:P.cream, olive:mix(P.forest, P.graphite, 0.3), metal:mix(P.graphite, P.stone, 0.12), steel:mix(P.stone, P.graphite, 0.3), screen:mix(P.leaf, INK, 0.6),
      rice:mix(P.cream, P.stone, 0.4), nut:mix(P.soil, P.cream, 0.42), coffee:mix(mix(P.soil, INK, 0.5), P.trunk, 0.3), muesli:mix(mix(P.soil, P.cream, 0.62), P.leaf, 0.12), beans:mix(mix(P.red, P.soil, 0.55), INK, 0.1), oats:mix(P.wood, P.soil, 0.25), lentil:mix(P.leaf, P.soil, 0.5) }; };
  // a pile-hoz: álló henger (a talpa y-on), X körül forgatott / Y körül forgatott háromszög-lista, döntött hasáb, vászonzsák, befőttesüveg
  const cyl = (K, p, c, rT, rB, x, y, z, h, seg) => p.tris(c, shift(up(K, rT, rB, h, seg || 8), x, y, z));
  const rotX = (tris, a, py, pz) => { const c = Math.cos(a), s = Math.sin(a); return tris.map(t => t.map(q => [q[0], q[1] * c - q[2] * s + py, q[1] * s + q[2] * c + pz])); };
  const rotY = (tris, a, px, pz) => { const c = Math.cos(a), s = Math.sin(a); return tris.map(t => t.map(q => [q[0] * c + q[2] * s + px, q[1], -q[0] * s + q[2] * c + pz])); };
  const tilt = (K, p, c, w, h, d, a, x, y, z) => p.tris(c, shift(rotX(K.box(w, h, d), a, 0, 0), x, y, z));
  const sack = (K, p, c, x, y, z, r, h) => { cyl(K, p, c, r * 0.6, r, x, y, z, h * 0.78, 8); cyl(K, p, c, r * 0.28, r * 0.5, x, y + h * 0.78, z, h * 0.22, 6); };
  // befőttesüveg: alul a tartalom (fill) 62%-ig, fölötte áttetsző üveg, vékony fedő; fill = null: üres, teljesen áttetsző
  const jar = (K, p, T, x, y, z, r, h, fill, seg, lid) => { seg = seg || 6;
    if(fill != null){ cyl(K, p, fill, r, r, x, y, z, h * 0.62, seg); cyl(K, p, G, r * 1.02, r * 1.02, x, y + h * 0.62, z, h * 0.38, seg); } else cyl(K, p, G, r * 1.02, r * 1.02, x, y, z, h, seg);
    if(lid !== false) cyl(K, p, T.timber, r * 1.05, r * 1.05, x, y + h, z, 0.03, seg); };
  // egy segéd-pile tartalmát (színenként) átemeli a p-be, közben a háromszögeket f függvénnyel átalakítja
  const carry = (K, p, build, f) => { const sub = K.model(), q = pile(K); build(q); q.flush(sub); for(const [c, t] of sub.groups()) p.tris(c, f(t)); };
  FM.bolt = { tones, cyl, rotX, rotY, tilt, sack, jar, carry, G, pile };
  Object.defineProperty(FM, 'bolt', { enumerable:false });

  // ================= UTCAI HOMLOKZAT =================
  function shopFront(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), w = o.w || 12, h = o.h || 4, hw = w / 2, dW = 0.75, dH = 2.5, wx0 = 1.35, wx1 = hw - 0.55, wy0 = 0.65, wy1 = 2.7, m = K.model(), p = pile(K);
    const side = (s, a, b) => s < 0 ? [-b, -a] : [a, b];                                    // az x-tartomány tükrözése a bal oldalra
    p.box(T.plinth, -hw, -dW, 0, wy0, -0.3, 0.05); p.box(T.plinth, dW, hw, 0, wy0, -0.3, 0.05); p.box(T.plinth, -dW, dW, 0, 0.08, -0.3, 0.3);   // lábazat + küszöb
    p.box(T.wall, -hw, hw, wy1, h - 0.1, -0.3, 0); p.box(T.wall, -dW, dW, dH, wy1, -0.3, 0); p.box(T.plinth, -hw - 0.05, hw + 0.05, h - 0.1, h, -0.36, 0.08);   // szemöldök-sáv, ajtó fölötti rész, párkány
    for(const s of [-1, 1]){ p.box(T.wall, ...side(s, dW, wx0), wy0, wy1, -0.3, 0); p.box(T.wall, ...side(s, wx1, hw), wy0, wy1, -0.3, 0);
      const [x0, x1] = side(s, wx0, wx1), xm = (x0 + x1) / 2;                                // kirakat: keret, üveg, pad, rajta az áru
      p.box(T.timber, x0 - 0.04, x1 + 0.04, wy0, wy0 + 0.07, -0.24, 0.1); p.box(T.timber, x0 - 0.04, x1 + 0.04, wy1 - 0.08, wy1, -0.24, 0.04);
      for(const xe of [x0, x1]) p.box(T.timber, xe - 0.04, xe + 0.04, wy0 + 0.07, wy1 - 0.08, -0.24, 0); p.box(T.timber, xm - 0.025, xm + 0.025, wy0 + 0.07, wy1 - 0.08, -0.2, -0.04);
      p.box(G, x0 + 0.04, x1 - 0.04, wy0 + 0.07, wy1 - 0.08, -0.13, -0.1);
      p.box(T.timber, x0, x1, 0.08, wy0, -0.95, -0.3); p.box(T.timber, x0 + 0.4, x1 - 0.4, wy0, wy0 + 0.3, -0.95, -0.6);
      [[-1.5, T.oats], [-0.5, T.beans], [0.5, T.oats], [1.5, T.beans]].forEach(([dx, c], i) => jar(K, p, T, xm + dx * 0.95 * s, wy0, -0.45, 0.1, i % 2 ? 0.26 : 0.32, c, 6, false));
      for(const dx of [-0.3, 0.3]) jar(K, p, T, xm + dx * s, wy0 + 0.3, -0.78, 0.085, 0.22, dx < 0 ? T.beans : T.oats, 6, false);
      sack(K, p, T.cream, xm - 0.75 * s, wy0, -0.78, 0.17, 0.4); sack(K, p, T.oats, xm + 0.75 * s, wy0, -0.78, 0.15, 0.36); }
    p.box(T.timber, dW - 0.08, dW, 0, dH - 0.08, -0.26, 0); p.box(T.timber, -dW, -dW + 0.08, 0, dH - 0.08, -0.26, 0); p.box(T.timber, -dW, dW, dH - 0.08, dH, -0.26, 0);   // ajtókeret
    carry(K, p, q => { q.box(T.timber, 0, 0.1, 0, 2.4, -0.025, 0.025); q.box(T.timber, 1.24, 1.34, 0, 2.4, -0.025, 0.025); q.box(T.timber, 0.1, 1.24, 0, 0.3, -0.025, 0.025); q.box(T.timber, 0.1, 1.24, 2.3, 2.4, -0.025, 0.025); q.box(G, 0.1, 1.24, 0.3, 2.3, -0.012, 0.012); },
      t => rotY(t, Math.PI / 2, -dW + 0.08, -0.12));                                         // a nyitott üvegajtólap: befelé fordítva, a bal ajtófélfánál
    p.box(T.olive, -2.4, 2.4, 3.05, h - 0.18, 0, 0.07); p.box(T.cream, -2.2, 2.2, 3.17, h - 0.3, 0.07, 0.09);   // cégtábla: olíva keret, üres krém mező
    const n = Math.max(4, Math.round(w / 0.6)), sw = (w - 0.4) / n, proj = 1.3, drop = 0.5, ang = Math.atan2(drop, proj), len = Math.hypot(proj, drop);   // előtető: ferde csíkok
    for(let i = 0; i < n; i++){ const c = i % 2 ? T.olive : T.cream, x = -w / 2 + 0.2 + sw * (i + 0.5);
      tilt(K, p, c, sw * 0.98, 0.04, len, ang, x, 3.05 - drop / 2, 0.05 + proj / 2); p.box(c, x - sw * 0.49, x + sw * 0.49, 3.05 - drop - 0.17, 3.05 - drop, 0.05 + proj - 0.02, 0.05 + proj + 0.02); }
    return p.flush(m);
  }

  // ================= A BOLT HÉJA =================
  function shopShell(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), w = o.w || 12, d = o.d || 10, h = o.h || 3.6, hw = w / 2, t = 0.3, top = h + 0.3, m = K.model(), p = pile(K);
    for(const s of [-1, 1]){ const [x0, x1] = s < 0 ? [-hw, -hw + t] : [hw - t, hw];          // oldalfal: lábazat + fal + párkány
      p.box(T.plinth, x0 - 0.04 * (s < 0), x1 + 0.04 * (s > 0), 0, 0.5, -d - 0.04, -0.3); p.box(T.wall, x0, x1, 0.5, top, -d, -0.3); p.box(T.plinth, x0 - 0.04, x1 + 0.04, top, top + 0.1, -d - 0.04, -0.3);
      p.box(T.plinth, x0 + (s < 0 ? t : -0.03), x1 + (s < 0 ? 0.03 : -t), 0.08, 0.2, -d + t, -0.3); }   // belső szegély
    const dx0 = 2.55, dx1 = 3.55, dh = 2.3;                                                  // hátfal ajtónyílással
    p.box(T.plinth, -hw, dx0, 0, 0.5, -d - 0.04, -d + t); p.box(T.plinth, dx1, hw, 0, 0.5, -d - 0.04, -d + t);
    p.box(T.wall, -hw, dx0, 0.5, top, -d, -d + t); p.box(T.wall, dx1, hw, 0.5, top, -d, -d + t); p.box(T.wall, dx0, dx1, dh, top, -d, -d + t); p.box(T.plinth, -hw - 0.04, hw + 0.04, top, top + 0.1, -d - 0.04, -d + t + 0.04);
    p.box(T.timber, dx0, dx0 + 0.07, 0, dh, -d, -d + t); p.box(T.timber, dx1 - 0.07, dx1, 0, dh, -d, -d + t);                       // ajtókeret + az udvari ajtó (zárt lap, kilincs)
    p.box(T.olive, dx0 + 0.07, dx1 - 0.07, 0, dh - 0.02, -d + 0.1, -d + 0.2); p.box(T.cream, dx1 - 0.22, dx1 - 0.14, 1.0, 1.08, -d + 0.2, -d + 0.27);
    p.box(T.floor, -hw + t, hw - t, 0, 0.08, -d + t, -0.3);                                   // padló
    p.box(T.roof, -hw + t, hw - t, h, h + 0.2, -d + t, -0.3);                                 // lapos tető (belül mennyezet)
    for(let i = 1; i <= 3; i++) p.box(T.timber, -hw + t, hw - t, h - 0.22, h, -d * i / 4 - 0.1, -d * i / 4 + 0.1);   // mennyezeti gerendák
    return p.flush(m);
  }

  // ================= ADAGOLÓ-SILÓSOR =================
  function bulkSilos(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), n = Math.max(4, Math.min(6, Math.round(o.n || 5))), W = n * 0.42 + 0.12, m = K.model(), p = pile(K), fills = Array.isArray(o.fills) && o.fills.length ? o.fills.map(c => typeof c === 'string' ? (T[c] != null ? T[c] : T.rice) : c) : [T.rice, T.beans, T.oats, T.lentil];
    p.box(T.timber, -W / 2, W / 2, 0.95, 2.4, 0, 0.04); p.box(T.metal, -W / 2 + 0.03, W / 2 - 0.03, 1.8, 1.88, 0.04, 0.08); p.box(T.metal, -W / 2 + 0.03, W / 2 - 0.03, 1.22, 1.3, 0.04, 0.08);   // hátlap + két tartósín
    p.box(T.timber, -W / 2, W / 2, 1.0, 1.05, 0.0, 0.5);                                      // tálca-polc a kifolyók alatt
    for(let i = 0; i < n; i++){ const x = -W / 2 + 0.06 + 0.21 + i * 0.42, z = 0.2;
      cyl(K, p, fills[i % fills.length], 0.125, 0.125, x, 1.6, z, 0.5, 8); cyl(K, p, G, 0.145, 0.145, x, 1.55, z, 0.7, 8);                       // tartalom + áttetsző cső
      cyl(K, p, T.metal, 0.15, 0.15, x, 2.25, z, 0.05, 8); cyl(K, p, T.metal, 0.145, 0.045, x, 1.38, z, 0.17, 8); cyl(K, p, T.metal, 0.035, 0.035, x, 1.26, z, 0.12, 6);   // fedő, tölcsér, kifolyó
      p.box(T.metal, x - 0.015, x + 0.015, 1.4, 1.44, z, z + 0.16); }                         // kar
    return p.flush(m);
  }

  // ================= MÉRLEG =================
  function tareScale(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), p = pile(K);
    m.add(block(K, 0.42, 0.06, 0.36, 0.012), { color:T.metal });                              // alap
    p.box(T.steel, -0.18, 0.18, 0.06, 0.08, -0.12, 0.15);                                      // mérőtálca
    tilt(K, p, T.metal, 0.3, 0.17, 0.07, -0.35, 0, 0.17, -0.12); tilt(K, p, T.screen, 0.22, 0.09, 0.012, -0.35, 0, 0.17, -0.07);      // kijelző-ház + üres kijelző-folt
    for(const x of [-0.06, 0, 0.06]) p.box(x ? T.cream : T.olive, x - 0.02, x + 0.02, 0.06, 0.075, 0.16, 0.2);                         // három gomb az elő élen
    jar(K, p, T, 0.02, 0.08, 0.02, 0.085, 0.17, T.rice, 8);
    return p.flush(m);
  }

  Object.assign(FM, { shopFront, shopShell, bulkSilos, tareScale });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
