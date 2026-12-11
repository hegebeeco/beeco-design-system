// ============================================================
//  F GYEREKSZOBA I. – gyerekágy, kisággy, gyerek-könyvespolc + a mozgó részek (rig) közös segédei (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom gyerekszobája (docs/jatek-iranyelvek.md 4a.). Díszlet / játéktárgy; méz nincs rajtuk, szám és felirat nincs.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z, a fal a −Z oldalon. Lépték: 1 egység ≈ 0,5 m.
//  Tónus-lépcső: a padló tölgy #988265 (L* 55,7), a fal #F6EED8. A fő felületek L* ≥ 75 (világos tölgy 86 · zsálya 83 · terrakotta 75 · krém 98) vagy ≤ 41 (olíva 35 · dió 29): ≥ 19 L* a padlótól.
//  kidsBed 2,6 × 3,6 × 1,6 (X × Z × Y): egyszemélyes gyerekágy – a fejvég (magas, 1,6) a −Z falnál, a lábvég 1,0; matrac teteje 0,9; terrakotta paplan krém hajtókával, zsálya párna, plüssmackó. opts: color (a váz), blanket. Elemszám 11. Nem mozog.
//  toddlerBed 1,5 × 3,0 × 1,2: kisággy rácsos oldalakkal (2 × 8 pálca), tömör fejvég (−Z), alacsony lábvég, matrac teteje 0,52, zsálya takaró, terrakotta párna. opts: color, blanket. Elemszám 8. Nem mozog.
//  kidsShelf 1,43 × 0,56 × 2,4: zsálya gyerek-könyvespolc, négy rekesz: lent játékdoboz kockákkal, két sor színes könyv, fent cserepes növény. opts: color (a váz), seed (a könyvek sorrendje). Elemszám 12. Nem mozog.
//  Közös segédek (FM.shape): kidsTones(P) – a gyerekszoba színei · kidsRigAt(K, rig, k) – a rig az állapotában (k = 0 nyugalom, 1 a „to” szerint elmozdult; a spin k × to fordulat) · kidsRigParts(rig) → { body, <part-id>… } a katalógus „Részek” nézetéhez.
//  A rig-builderek a sima tárgyat a rig k = 0 állapotából adják: X(K, o) = kidsRigAt(K, XRig(K, o), 0) – nyugalomban pontosan ugyanaz a forma.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-gyerek.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, color, shift, bake, ico, up, block, rng } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const box = (K, w, h, d, x, y, z) => shift(slab(K, w, h, d), x, y, z);                              // hasáb: közepe (x, z), alja y
  const soft = (K, w, h, d, x, y, z, c) => shift(block(K, w, h, d, c), x, y, z);                      // letört élű hasáb (párna, matrac)
  const mix = (a, b, k) => F().mix(a, b, k);
  const tones = P => ({ oak:mix(mix(P.wood, P.stone, 0.7), P.cream, 0.15), cream:P.cream, sage:mix(P.leaf, P.cream, 0.6), terra:mix(P.red, P.cream, 0.55), olive:mix(P.forest, F().INK, 0.3),
    walnut:mix(P.trunk, P.soil, 0.3), blue:mix(mix(P.water, P.graphite, 0.35), P.cream, 0.45), dark:mix(P.graphite, F().INK, 0.3), steel:mix(P.graphite, P.cream, 0.82), screen:mix(P.water, P.cream, 0.4), red:P.red, leaf:P.leaf });

  // ---- rig-segédek: a rész a pivot-körüli koordinátáival; k = 0 nyugalom, 1 teljesen elmozdult ----
  const AX = { x:0, y:1, z:2 };
  function rigAt(K, rig, k){
    const m = K.model(); m.merge(rig.body);
    for(const p of rig.parts){
      const v = (p.to || 0) * (k || 0), o = { t:p.pivot.slice() }, i = AX[p.axis];
      if(p.kind === 'slide') o.t[i] += v; else { o.r = [0, 0, 0]; o.r[i] = p.kind === 'spin' ? v * 360 : v; }
      m.merge(p.model, o);
    }
    return m;
  }
  const rigParts = rig => Object.assign({ body:rig.body }, ...rig.parts.map(p => ({ [p.id]:p.model })));

  // ================= GYEREKÁGY =================
  function kidsBed(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), c = color(P, o.color, null) || T.oak, bl = color(P, o.blanket, null) || T.terra, R = rng(5);
    m.add([-1, 1].flatMap(s => [box(K, 0.12, 1.6, 0.12, s * 1.24, 0, -1.74), box(K, 0.12, 1.0, 0.12, s * 1.24, 0, 1.74), box(K, 0.08, 0.28, 3.4, s * 1.24, 0.3, 0)]).flat(), { color:c });   // négy láb + két oldalléc
    m.add([box(K, 2.4, 0.06, 3.4, 0, 0.54, 0), soft(K, 2.36, 0.85, 0.1, 0, 0.6, -1.74, 0.03), soft(K, 2.36, 0.45, 0.08, 0, 0.5, 1.74, 0.03)].flat(), { color:c });   // ágydeszka, fejvég, lábvég
    m.add([soft(K, 2.34, 0.3, 3.3, 0, 0.6, 0, 0.05), soft(K, 2.46, 0.13, 0.3, 0, 0.9, -0.5, 0.03)].flat(), { color:T.cream });   // matrac + a paplan krém hajtókája
    m.add(soft(K, 2.44, 0.11, 2.0, 0, 0.9, 0.65, 0.04), { color:bl });                                                              // paplan
    m.add(soft(K, 1.3, 0.2, 0.8, -0.35, 0.9, -1.3, 0.08), { color:T.sage });                                                        // párna
    const bear = [shift(ico(K, 0.19, 0), 0.78, 1.08, -1.0), shift(ico(K, 0.14, 0), 0.78, 1.36, -1.0), shift(ico(K, 0.055, 0), 0.9, 1.5, -1.0), shift(ico(K, 0.055, 0), 0.66, 1.5, -1.0),
      shift(ico(K, 0.07, 0), 0.62, 0.99, -0.85), shift(ico(K, 0.07, 0), 0.94, 0.99, -0.85)].flat();
    m.add(bear, { color:T.walnut }); m.add(shift(ico(K, 0.06, 0), 0.78, 1.33, -0.87), { color:T.cream });                           // plüssmackó + kerek pofa
    return m;
  }

  // ================= KISÁGY =================
  function toddlerBed(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), c = color(P, o.color, null) || T.oak, bl = color(P, o.blanket, null) || T.sage, slats = [];
    for(const s of [-1, 1]) for(let i = 0; i < 8; i++) slats.push(box(K, 0.04, 0.62, 0.05, s * 0.7, 0.34, -1.12 + i * 0.32));
    m.add([-1, 1].flatMap(s => [box(K, 0.1, 1.2, 0.1, s * 0.7, 0, -1.45), box(K, 0.1, 0.7, 0.1, s * 0.7, 0, 1.45), box(K, 0.06, 0.08, 2.8, s * 0.7, 0.28, 0), box(K, 0.07, 0.08, 2.8, s * 0.7, 0.95, 0)]).flat(), { color:c });   // lábak + alsó/felső korlát
    m.add([...slats, box(K, 1.3, 0.06, 2.8, 0, 0.24, 0), soft(K, 1.3, 0.9, 0.08, 0, 0.3, -1.46, 0.03), soft(K, 1.3, 0.36, 0.06, 0, 0.3, 1.46, 0.03)].flat(), { color:c });   // rács, deszka, fej- és lábvég
    m.add(soft(K, 1.24, 0.22, 2.7, 0, 0.3, 0, 0.04), { color:T.cream });                                                            // matrac
    m.add(soft(K, 1.28, 0.08, 1.7, 0, 0.52, 0.5, 0.03), { color:bl });                                                              // takaró
    m.add(soft(K, 0.76, 0.1, 0.5, 0, 0.52, -1.05, 0.04), { color:T.terra });                                                        // párna
    return m;
  }

  // ================= GYEREK-KÖNYVESPOLC =================
  function kidsShelf(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), c = color(P, o.color, null) || T.sage, R = rng(3 + ((o.seed | 0) % 5)), w = 1.43, d = 0.56, iw = w - 0.1;
    m.add([...[-1, 1].map(s => box(K, 0.05, 2.4, d, s * (w / 2 - 0.025), 0, 0)), soft(K, iw, 0.15, d, 0, 0, 0, 0.02), ...[0.7, 1.3, 1.9].map(y => box(K, iw, 0.05, d - 0.03, 0, y, 0.015)), box(K, iw, 0.05, d, 0, 2.35, 0)].flat(), { color:c });   // oldalak, lábazat, három deszka, tető
    m.add(box(K, iw, 2.2, 0.03, 0, 0.15, -d / 2 + 0.015), { color:T.cream });                                                         // hátlap
    const col = [T.terra, T.olive, T.blue, T.cream], groups = col.map(() => []);
    [[0.75, 0.92], [1.35, 0.7]].forEach(([y, fill], r) => { let x = -iw / 2 + 0.05, i = r * 2, end = -iw / 2 + 0.05 + iw * fill - 0.1;
      while(x < end){ const t = 0.06 + R() * 0.05, h = 0.36 + R() * 0.14; groups[i++ % 4].push(box(K, t, h, 0.34, x + t / 2, y, 0.04)); x += t + 0.004; }
      if(r === 0) groups[2].push(shift(bake(K, slab(K, 0.07, 0.4, 0.33), { r:[0, 0, -14] }), Math.min(x + 0.12, iw / 2 - 0.25), y, 0.04));   // dőlő könyv a sor végén
    });
    groups.forEach((g, k) => m.add(g.flat(), { color:col[k] }));
    m.add(soft(K, 0.78, 0.36, 0.4, -0.25, 0.15, 0.02, 0.03), { color:T.terra }); m.add(soft(K, 0.84, 0.05, 0.44, -0.25, 0.51, 0.02, 0.02), { color:T.cream });   // játékdoboz + fedele
    m.add([0.35, 0.52].map(x => box(K, 0.14, 0.14, 0.14, x, 0.15, 0.1)).flat(), { color:T.olive });                          // két kocka
    m.add(up(K, 0.1, 0.07, 0.13, 8), { color:T.terra, t:[0.1, 1.95, 0.02] });                                                          // cserép
    m.add([shift(ico(K, 0.11, 0), 0.1, 2.2, 0.02), shift(ico(K, 0.08, 0), 0.2, 2.12, 0.04), shift(ico(K, 0.08, 0), 0.0, 2.14, 0.0)].flat(), { color:T.leaf });   // növény
    return m;
  }

  Object.assign(FM, { kidsBed, toddlerBed, kidsShelf });
  Object.assign(FM.shape, { kidsTones:tones, kidsRigAt:rigAt, kidsRigParts:rigParts });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
