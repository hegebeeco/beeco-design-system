// ============================================================
//  F PINCE – TÁROLÓ – fagyasztóláda, pince-polc, pinceajtó, szekrény (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom pincéje (docs/jatek-iranyelvek.md 4a.). Játéktárgyak: az állapotuk a tárgyon látszik (7. pont), szám és felirat nincs; méz nincs rajtuk.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z, a hátuk −Z (a fal oldala). Lépték: 1 egység ≈ 0,5 m. A pince padlója középszürke: a tárgyak fehér, világos fa vagy sötét tónust kapnak.
//  chestFreezer 1,6 × 0,8 × 1 (X × Z × Y; zárva) · cellarShelf 2 × 0,9 × 2,4 (a haz.json: w 0,9 × d 2 → a játékban ry = 90°) · cellarDoor 1,6 × 0,1 × 4 (a keret 1,6 × 4,1; talp y = 0; az ajtólap a keret közepén, z = 0) · utilityCabinet 1,2 × 0,9 × 1,2.
//  chestFreezer opts: open (a fedél hátrabillen 105°-ra: y legfeljebb 1,75, z −0,5 … −0,4; a tetején nyitott láda, benne fagyasztott dobozok; a hinge a hátsó felső él) · Elemszám 10 (nyitva 13).
//  cellarShelf opts: full (a „pince_eleskamra” ingyenes lépése: középen befőttes üvegek sora, alul egy burgonyás és egy almás láda; alapból üres, csak a váz) · Elemszám 2 (teli 10).
//  cellarDoor opts: sealed (alap false: az ajtólap alatt ujjnyi rés, amelyen át világos fénycsík látszik, a padlón fényfolt – a „huzat_res”; true: az ajtólap lejjebb ül és sötét kefés tömítőcsík zárja a rést – a „pinceajto” ingyenes lépése). Elemszám 6 / 5.
//  utilityCabinet: kétajtós szekrény sötét lábazattal, vékony lapos teteje és két fogantyú; nincs opciója. Elemszám 6.
//  A játék pince-játékládája: az F_MODELS.toyChest (ha a padlás-készlet már betöltött), itt nincs dupla.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-pince3.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, ico, bake } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k), dark = P => mix(P.graphite, F().INK, 0.3), white = P => mix(P.white, P.cream, 0.3), sage = P => mix(P.leaf, P.cream, 0.5);
  const box = (K, w, h, d, x, y, z) => shift(slab(K, w, h, d), x, y, z);                              // hasáb a (x, y alja, z) pontnál
  const blob = (K, r, d, sx, sy, sz, x, y, z) => shift(ico(K, r, d).map(t => t.map(p => [p[0] * sx, p[1] * sy, p[2] * sz])), x, y, z);   // lapított gömb: előbb méretez, aztán tol
  const disc = (K, r, h, x, y, z) => shift(bake(K, up(K, r, r, h, 8), { r:[90, 0, 0] }), x, y, z);

  // ================= FAGYASZTÓLÁDA =================
  // fehér láda (1,6 × 0,8 × 1): sötét lábazat, test, elöl három szellőzőrés, zöld üzemjelző, grafit fogantyús fedél. open: a fedél a hátsó éle körül 105°-ra föltárul; látszik a sötét belső és három fagyasztott doboz.
  function chestFreezer(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), dk = dark(P), body = white(P), lid = K.model();
    m.add(box(K, 1.5, 0.08, 0.7, 0, 0, 0), { color:dk });
    m.add(shift(block(K, 1.6, 0.62, 0.8, 0.03), 0, 0.08, 0), { color:body });
    m.add([box(K, 1.6, 0.2, 0.1, 0, 0.7, 0.35), box(K, 1.6, 0.2, 0.1, 0, 0.7, -0.35), box(K, 0.1, 0.2, 0.6, -0.75, 0.7, 0), box(K, 0.1, 0.2, 0.6, 0.75, 0.7, 0)].flat(), { color:body });   // peremfalak
    m.add([0.2, 0.3, 0.4].map(y => box(K, 0.5, 0.025, 0.02, -0.4, y - 0.02, 0.4)).flat(), { color:dk });
    m.add(disc(K, 0.03, 0.03, 0.62, 0.5, 0.4), { color:P.leaf });
    lid.add(shift(block(K, 1.6, 0.1, 0.8, 0.03), 0, 0, 0.4), { color:body }); lid.add(box(K, 0.7, 0.06, 0.06, 0, 0.1, 0.78), { color:dk });
    if(o.open){
      m.add(box(K, 1.4, 0.01, 0.6, 0, 0.7, 0), { color:mix(P.graphite, P.cream, 0.55) });
      m.add([box(K, 0.4, 0.14, 0.3, -0.45, 0.71, 0.05), box(K, 0.36, 0.12, 0.28, 0.05, 0.71, -0.05), box(K, 0.4, 0.14, 0.3, 0.5, 0.71, 0.08)].flat(), { color:mix(P.water, P.cream, 0.6) });
      m.add(box(K, 0.3, 0.02, 0.2, -0.45, 0.85, 0.05), { color:mix(P.red, P.cream, 0.45) });
      m.merge(lid, { r:[-105, 0, 0], t:[0, 0.9, -0.4] });
    } else m.merge(lid, { t:[0, 0.9, -0.4] });
    return m;
  }

  // ================= PINCE-POLC =================
  // nyitott fa polc (2 × 0,9 × 2,4): négy láb, négy deszka, hátlap nélkül. full: a második deszkán hat befőttes üveg (piros, narancs, krém tartalom, sötét fedél), alul két rekesz – burgonya és alma.
  function cellarShelf(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wd = mix(P.wood, P.cream, 0.3), cr = mix(P.wood, P.soil, 0.35), W = 2, D = 0.9, ys = [0.18, 0.98, 1.78, 2.36];
    m.add([-1, 1].flatMap(sx => [-1, 1].map(sz => box(K, 0.1, 2.4, 0.1, sx * (W / 2 - 0.05), 0, sz * (D / 2 - 0.05)))).flat(), { color:wd });
    m.add(ys.map(y => box(K, W, 0.06, D, 0, y, 0)).flat(), { color:wd });
    if(o.full){
      const jx = [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75], y = ys[1] + 0.06, col = [mix(P.red, P.graphite, 0.1), mix(P.orange, P.graphite, 0.1), P.cream];
      col.forEach((c, k) => m.add(jx.filter((x, i) => i % 3 === k).map(x => shift(up(K, 0.115, 0.115, 0.3, 8), x, y, 0.05)).flat(), { color:c }));   // az üveg tartalmától színes
      m.add(jx.map(x => shift(up(K, 0.1, 0.1, 0.05, 8), x, y + 0.3, 0.05)).flat(), { color:cr });
      m.add([box(K, 0.8, 0.34, 0.5, -0.45, ys[0] + 0.06, 0), box(K, 0.7, 0.34, 0.5, 0.5, ys[0] + 0.06, 0)].flat(), { color:cr });
      m.add(box(K, 0.82, 0.03, 0.52, -0.45, ys[0] + 0.2, 0), { color:wd });
      m.add([[-0.7, 0.1], [-0.45, -0.1], [-0.2, 0.08], [-0.55, 0.15], [-0.3, -0.05]].map(([x, z]) => blob(K, 0.1, 0, 1.2, 0.8, 1, x, ys[0] + 0.45, z)).flat(), { color:mix(P.stone, P.soil, 0.35) });
      m.add([[0.3, 0.08], [0.55, -0.1], [0.75, 0.08]].map(([x, z]) => shift(ico(K, 0.09, 0), x, ys[0] + 0.47, z)).flat(), { color:mix(P.red, P.graphite, 0.1) });
    }
    return m;
  }

  // ================= PINCEAJTÓ =================
  // ajtókeret (1,6 × 4,1) sötétebb fából, zsálya ajtólap lécekkel és két vízszintes kereszttel, grafit kilincs. Nyitott résnél az ajtólap lejjebb nem ér a padlóra: a résen fehér fénycsík, a padlón fényfolt; sealed: sötét tömítőcsík.
  function cellarDoor(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), fr = mix(P.wood, P.soil, 0.4), lf = sage(P), dk = dark(P), s = !!o.sealed, y = s ? 0.05 : 0.16, h = 3.9 - y;
    m.add([box(K, 0.12, 4.1, 0.14, -0.74, 0, 0), box(K, 0.12, 4.1, 0.14, 0.74, 0, 0), box(K, 1.6, 0.12, 0.14, 0, 4.0, 0)].flat(), { color:fr });
    m.add(box(K, 1.36, h, 0.08, 0, y, 0), { color:lf });
    m.add([box(K, 1.2, 0.14, 0.02, 0, y + 0.3, 0.05), box(K, 1.2, 0.14, 0.02, 0, y + h - 0.4, 0.05), box(K, 0.04, h - 0.7, 0.02, 0, y + 0.35, 0.05)].flat(), { color:mix(lf, P.cream, 0.4) });
    m.add([box(K, 0.1, 0.34, 0.03, 0.5, 1.8, 0.05), box(K, 0.3, 0.06, 0.08, 0.4, 1.94, 0.08)].flat(), { color:dk });
    if(s) m.add(box(K, 1.36, 0.09, 0.12, 0, 0, 0), { color:dk });
    else { m.add(box(K, 1.36, 0.16, 0.02, 0, 0, -0.06), { color:P.white }); m.add(box(K, 1.2, 0.012, 0.6, 0, 0, 0.4), { color:mix(P.white, P.cream, 0.4) }); }
    return m;
  }

  // ================= SZEKRÉNY =================
  // közműszekrény (1,2 × 0,9 × 1,2): sötét lábazat, világos fa test, két ajtólap, két fogantyú, lapos krém tető.
  function utilityCabinet(K){
    const P = pal(K, {}), m = K.model(), wd = mix(P.wood, P.cream, 0.4), dk = dark(P);
    m.add(box(K, 1.1, 0.08, 0.8, 0, 0, 0), { color:dk });
    m.add(box(K, 1.2, 1.0, 0.9, 0, 0.08, 0), { color:wd });
    m.add([-1, 1].map(sx => box(K, 0.54, 0.9, 0.02, sx * 0.29, 0.13, 0.45)).flat(), { color:mix(wd, P.cream, 0.35) });
    m.add([-1, 1].map(sx => box(K, 0.04, 0.26, 0.04, sx * 0.07, 0.5, 0.47)).flat(), { color:dk });
    m.add(box(K, 1.24, 0.06, 0.94, 0, 1.08, 0), { color:mix(P.stone, P.cream, 0.5) });
    m.add(box(K, 1.1, 0.03, 0.02, 0, 0.1, 0.44), { color:mix(wd, P.soil, 0.25) });
    return m;
  }

  Object.assign(FM, { chestFreezer, cellarShelf, cellarDoor, utilityCabinet });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
