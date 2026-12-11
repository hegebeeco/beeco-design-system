// ============================================================
//  F KÖZKERT III. – pergola futónövénnyel (F stílus, Méz és olíva). Az F_MODELS-be kerül.
//
//  Állapot: JAVASLAT – a „Fenntartható otthonom” közösségi kertjének árnyékoló pergolája. Méz nincs a modellen; minden szín a palettából + mix. Helyi tengelyek: Y fel, talp y = 0, az eleje +Z, egység ≈ méter.
//  pergola (5,2 × 2,6 × 4,2 – az oszlopok 5,0 × 3,8 m-es téglalapban; a lécek a gerendák fölött 4,2-ig nyúlnak): négy fa oszlop kő-alapkockán, két hosszgerenda (X mentén, elöl és hátul), kilenc keresztléc (Z mentén, árnyékoló), sarokmerevítők.
//    Kristóf (2026-12-11): „dúsabb, tágasabb” – a belső tér a 3,6 × 2,15-ös közös asztal körül is körbejárható.
//    Alatta nincs bútor (a játék a communityTable-t és a bench-et teszi alá). A belseje üres: az oszlopok közt szabad az átjárás.
//    opts.vine 0…1 (alap 0,85): futónövény (szőlő) – egymásba érő, lapos lombfoltok a léceken (vine 1-nél szinte zárt lombtető, alatta árnyék) és két oszlopon felfutva; a foltok száma a vine-nal nő (a kisebb érték részhalmaza a nagyobbnak); 0 = csupasz fa.
//    opts.grapes: bool (alap: vine ≥ 0,5) – néhány lelógó mélylila szőlőfürt a lécek alatt.
//  Háromszögkeret: ≤ 2000 (az F keret, vine 1-nél is) – a dús lombtető kevesebb, de nagyobb foltból áll.
//  Mérés (node: F_MODELS.pergola(K, { vine }).stats().tris): vine 0 = 708 · vine 0,7 = 1 620 · vine 0,85 = 1 760 · vine 1 = 1 980 háromszög.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kozkert3.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, block, rod, ico, bake } = FM.shape, S = Math.sin;
  const mix = (a, b, k) => F().mix(a, b, k), INK = () => F().INK, row = (n, f) => Array.from({ length:n }, (_, i) => f(i));
  const plank = P => mix(P.wood, P.soil, 0.5), dkWood = P => mix(P.soil, P.trunk, 0.5);
  const pack = (K, f) => { const t = K.model(); f(t, 0xFFFFFF); return [...t.groups().values()].flat(); };
  const rods = (K, list, seg) => pack(K, t => list.forEach(([a, b, r]) => rod(t, K, a, b, r, seg || 5, 0xFFFFFF)));
  const flat = (K, list, sq) => pack(K, t => list.forEach(([x, y, z, rr, ry]) => t.add(ico(K, rr, 0), { color:0xFFFFFF, s:[1, sq, 1], r:[0, ry || 0, 0], t:[x, y, z] })));
  const balls = (K, list, r) => list.flatMap(p => shift(ico(K, r, 0), p[0], p[1], p[2]));
  const hash = i => { const v = S(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

  // ================= PERGOLA =================
  const PX = 2.5, PZ = 1.9, BASEH = 0.12, TOPP = 2.36, LATH_X = row(9, i => -2.4 + i * 0.6), LATH_L = 4.2;
  function pergola(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wd = plank(P), dk = dkWood(P), foot = mix(P.stone, P.graphite, 0.25);
    const vine = Math.max(0, Math.min(1, o.vine == null ? 0.85 : o.vine)), grapes = o.grapes == null ? vine >= 0.5 : !!o.grapes;
    const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => [sx * PX, sz * PZ]);
    m.add(corners.map(([x, z]) => bake(K, block(K, 0.3, BASEH, 0.3, 0.02), { t:[x, 0, z] })).flat(), { color:foot });                   // alapkockák
    m.add(corners.map(([x, z]) => bake(K, block(K, 0.16, TOPP - BASEH, 0.16, 0.015), { t:[x, BASEH, z] })).flat(), { color:dk });         // oszlopok
    m.add([-1, 1].map(sz => bake(K, block(K, 5.4, 0.18, 0.13, 0.014), { t:[0, TOPP, sz * PZ] })).flat(), { color:dk });                    // hosszgerendák
    m.add(LATH_X.map(x => shift(K.box(0.08, 0.09, LATH_L), x, TOPP + 0.18 + 0.045, 0)).flat(), { color:wd });                     // keresztlécek (árnyékoló)
    m.add(rods(K, corners.flatMap(([x, z]) => { const sx = Math.sign(x), sz = Math.sign(z);                                                // sarokmerevítők: oszlop → gerenda és oszlop → léc irányban
      return [[[x, TOPP - 0.55, z], [x - sx * 0.5, TOPP, z], 0.032], [[x, TOPP - 0.55, z], [x, TOPP, z - sz * 0.5], 0.032]]; }), 5), { color:dk });
    if(vine > 0.01){
      // lombtető: lécenként 4 lapos folt, a lécek közét is áthidalva (r 0,42–0,54 > fél lécköz) → vine 1-nél szinte zárt tető; sorrend = prioritás (kevesebb vine → részhalmaz)
      const ZS = row(4, k => -1.65 + k * 1.1), N = LATH_X.length * ZS.length, n = Math.round(vine * N), order = row(N, i => i).sort((a, b) => hash(a * 3 + 1) - hash(b * 3 + 1)), tone = [[], [], []];
      order.slice(0, n).forEach((slot, k) => {
        const x = LATH_X[slot % 9] + 0.3 * (Math.floor(slot / 9) % 2) + (hash(slot + 9) - 0.5) * 0.14, z = ZS[Math.floor(slot / 9)] + (hash(slot) - 0.5) * 0.3;
        tone[k % 3].push([Math.max(-2.45, Math.min(2.45, x)), TOPP + 0.3 + hash(slot + 2) * 0.06, z, 0.42 + hash(slot + 5) * 0.12, hash(slot + 7) * 6]);
      });
      m.add(flat(K, tone[0], 0.42), { color:P.leaf });
      m.add(flat(K, tone[1], 0.42), { color:mix(P.leaf, P.leafLight, 0.4) });   // a teljes leafLight alulról mézbe hajlik
      m.add(flat(K, tone[2], 0.42), { color:P.forest });
      // a lombtető széle lecsüng: a két hosszanti gerenda mentén lelógó levélfüzér (vine ≥ 0,6)
      if(vine >= 0.6) m.add(flat(K, row(Math.round((vine - 0.5) * 8), i => [-2.2 + i * 1.1 + hash(i + 31) * 0.2, TOPP - 0.08, (i % 2 ? 1 : -1) * (PZ + 0.08), 0.2, i]), 0.9), { color:P.forest });
      // futás az oszlopokon: két oszlop (elöl-bal, hátul-jobb), a vine-nal egyre magasabbra
      const climb = Math.round(vine * 5), stems = [[corners[2], 1], [corners[1], -1]];
      stems.forEach(([[x, z]], si) => {
        const pts = row(climb, i => [x + (i % 2 ? 0.07 : -0.07), BASEH + 0.35 + i * 0.36, z + (si ? -0.07 : 0.07), 0.12 + hash(i + si * 5) * 0.05, i]);
        m.add(flat(K, pts.filter((_, i) => i % 2 === 0), 0.8), { color:P.forest });
        m.add(flat(K, pts.filter((_, i) => i % 2 === 1), 0.8), { color:P.leaf });
        m.add(rods(K, [[[x, BASEH, z], [x + (si ? -0.03 : 0.03), TOPP - 0.1, z], 0.02]], 4), { color:mix(P.trunk, P.forest, 0.4) });   // vékony inda az oszlopon
      });
      // szőlőfürtök: lelógó kis gömbcsoportok a lécek alatt
      if(grapes){
        const g = mix(mix(P.red, P.binBlue, 0.4), INK(), 0.5), spots = [[-0.9, -0.6], [0.9, 0.55], [0, 0.0], [1.8, -0.7]], cnt = Math.max(1, Math.round(vine * spots.length));
        m.add(spots.slice(0, cnt).flatMap(([x, z]) => balls(K, [[x, TOPP + 0.08, z], [x - 0.05, TOPP, z + 0.03], [x + 0.04, TOPP - 0.08, z - 0.02]], 0.06)), { color:g });
      }
    }
    return m;
  }

  Object.assign(FM, { pergola });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
