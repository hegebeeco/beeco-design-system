// ============================================================
//  F GYEREKSZOBA III. – játékláda (nyitható fedél) és földgömb (forgó gömb) – mozgó részekkel (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom gyerekszobája (docs/jatek-iranyelvek.md 4a.). A rig szerződése és a nyugalmi-állapot szabály: lásd 3d/f-gyerek2.js. Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. 1 egység ≈ 0,5 m.
//  toyChestRig 1 × 0,8 × 0,73 (X × Z × Y): a meglévő F_MODELS.toyChest (3d/f-padlas3.js) azonos formája – zsálya láda, vaspántok, résnyire nyitott fedél (−22°), kandikáló maci, labda, kocka –, a fedél külön részként.
//    Egyetlen eltérés a toyChest-hez: a láda belsejében sötét betét és három elrejtett kocka (két krém, egy olíva), hogy nyitva ne üres tömb látsszon; zárt (−22°) állásban a résen át alig látszik.
//    Rig: id lid – pivot [0 · 0,42 · −0,4] (a hátsó felső él), rot x, to −53 (a nyugalmi −22° + 53° = −75°, felfelé nyílik), dur 0,5. A toyChest builder és kinézete változatlan.
//  globe 0,4 × 0,4 × 0,5 (X × Z × Y; talp y = 0): földgömb állványon – dió talp és oszlop, csésze, kék tenger-gömb (80 lap), öt zöld/olíva szárazföld-folt, két pólus-csap. Elemszám 6.
//    Rig: id sphere – a gömb a foltokkal és a pólus-csapokkal, pivot [0 · 0,3 · 0], spin y, to 1 (egy fordulat). A tengely EGYENES Y (nem döntött): a döntött tengely körüli forgás nem fejezhető ki a rig x/y/z tengelyeivel.
//  Betöltési sorrend: 3d/f-modellek.js, 3d/f-padlas.js (atticTones) és 3d/f-gyerek.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-gyerek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM || !FM.shape.kidsTones || !FM.shape.atticTones) throw new Error('f-gyerek3.js: előbb a 3d/f-modellek.js, a 3d/f-padlas.js és a 3d/f-gyerek.js töltődjön be');
  const { pal, shift, bake, ico, up, block, kidsTones:tones, kidsRigAt:rigAt, atticTones } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);
  const mix = (a, b, k) => F().mix(a, b, k);
  const rig = (body, parts) => ({ body, parts });

  // ================= JÁTÉKLÁDA (rig) =================
  function toyChestRig(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), tk = tones(P), body = K.model(), lid = K.model(), sage = mix(P.leaf, P.cream, 0.45), toy = mix(P.wood, P.soil, 0.5);
    body.add(block(K, 1, 0.42, 0.8, 0.03), { color:sage });
    body.add([-0.32, 0.32].map(x => shift(slab(K, 0.08, 0.425, 0.82), x, 0.005, 0)).flat(), { color:T.heavy });                                // vaspántok
    body.add(shift(slab(K, 0.88, 0.015, 0.68), 0, 0.417, 0), { color:tk.dark });                                                           // a belső tér sötét betétje
    body.add([[0.14, -0.28, -0.2, 12], [0.12, 0.3, -0.22, 42]].map(([w, x, z, a]) => shift(bake(K, slab(K, w, w, w), { r:[0, a, 0] }), x, 0.43, z)).flat(), { color:tk.cream });   // két elrejtett kocka
    body.add([shift(ico(K, 0.1, 1), -0.22, 0.5, 0.25), shift(ico(K, 0.04, 0), -0.3, 0.58, 0.25), shift(ico(K, 0.04, 0), -0.14, 0.58, 0.25)].flat(), { color:toy });   // maci feje + fülei
    body.add(shift(ico(K, 0.09, 0), 0.26, 0.5, 0.28), { color:P.red });                                                                   // labda
    body.add(block(K, 0.14, 0.14, 0.14, 0.01), { color:T.kraft, r:[0, 25, 0], t:[0.0, 0.42, 0.2] });                                      // fakocka
    body.add(shift(slab(K, 0.12, 0.12, 0.12), 0.0, 0.43, -0.12), { color:tk.olive });
    lid.add(block(K, 1.02, 0.06, 0.82, 0.02), { color:sage, t:[0, 0, 0.41] });
    lid.add([-0.32, 0.32].map(x => shift(slab(K, 0.08, 0.075, 0.83), x, -0.005, 0.41)).flat(), { color:T.heavy });
    return rig(body, [{ id:'lid', model:K.model().merge(lid, { r:[-22, 0, 0] }), pivot:[0, 0.42, -0.4], kind:'rot', axis:'x', to:-53, dur:0.5 }]);
  }

  // ================= FÖLDGÖMB =================
  // szárazföld-folt: két sokszög-gyűrű a gömbön (a külső kissé a felszín alatt, a belső fölötte) → lapos, kiemelkedő tábla; (lat, lon) fokban, ang a folt szögmérete
  function land(K, r, lat, lon, ang, bumps){
    const rad = d => d * Math.PI / 180, la = rad(lat), lo = rad(lon), c = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
    const e1 = [Math.cos(lo), 0, -Math.sin(lo)], e2 = [c[1] * e1[2] - c[2] * e1[1], c[2] * e1[0] - c[0] * e1[2], c[0] * e1[1] - c[1] * e1[0]], pts = [];
    bumps.forEach((b, i) => { const th = i / bumps.length * Math.PI * 2;
      for(const [k, rr] of [[1, 0.985], [0.55, 1.05]]){ const a = rad(ang) * b * k, ph = th + (k < 1 ? 0.5 : 0);
        pts.push([0, 1, 2].map(j => (c[j] * Math.cos(a) + (e1[j] * Math.cos(ph) + e2[j] * Math.sin(ph)) * Math.sin(a)) * r * rr)); } });
    return K.hull(pts);
  }
  function globeRig(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), body = K.model(), sph = K.model(), r = 0.17, cy = 0.3;
    body.add([up(K, 0.2, 0.2, 0.04, 8), shift(up(K, 0.035, 0.045, 0.07, 8), 0, 0.04, 0), shift(up(K, 0.1, 0.06, 0.07, 8), 0, 0.1, 0)].flat(), { color:T.walnut });   // talp, oszlop, csésze
    sph.add(ico(K, r, 1), { color:mix(P.water, P.graphite, 0.18) });                                                                      // tenger
    sph.add([land(K, r, 48, 20, 36, [1, 0.9, 1.1, 0.8, 1, 0.9]), land(K, r, 10, 30, 28, [1, 0.8, 1.1, 0.9, 1.1, 0.8]), land(K, r, 15, -78, 34, [0.9, 1, 1.1, 0.85, 1, 1]),
      land(K, r, -20, -58, 26, [1, 0.8, 1, 1.1, 0.8, 0.9]), land(K, r, 28, 100, 40, [1.1, 0.9, 1, 1, 0.8, 1])].flat(), { color:T.leaf });   // szárazföld-foltok
    sph.add(land(K, r, -78, 0, 30, [1, 1, 1, 1, 1, 1]), { color:T.cream });                                                               // jégsapka
    sph.add([shift(up(K, 0.02, 0.02, 0.04, 6), 0, r - 0.01, 0), shift(up(K, 0.02, 0.02, 0.04, 6), 0, -r - 0.03, 0)].flat(), { color:T.walnut });   // pólus-csapok
    return rig(body, [{ id:'sphere', model:sph, pivot:[0, cy, 0], kind:'spin', axis:'y', to:1 }]);
  }

  Object.assign(FM, { toyChestRig, globeRig, globe:(K, o) => rigAt(K, globeRig(K, o), 0) });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
