// ============================================================
//  BEECO JÁTÉKOK — F stílus: KÖZÖS RÉSZEK (az F_MODELS.shape bővítése). Kristóf, 2026-12-15: „a modelleken finomítani kellene” –
//  a kerék, a cserép és a levél egy helyen készül, hogy minden tárgyon ugyanúgy nézzen ki.
//  F().shape.spokeWheel(m, K, c, o)   küllős kerék a c = [x, y, z] közép körül. o: r (külső sugár), tube (gumi vastagsága), axis 'z' (alap) | 'x' (a tengely iránya),
//                                     tyre, spoke, hub, rim (színek; rim nélkül nincs felni-gyűrű), spokes (átmérők száma, alap 4), s (a gumi torzítása – lapos kerék), spokeR, hubR, w (az agy szélessége)
//  F().shape.plantPot(m, K, o)        peremes cserép alátéttel és földdel. o: r (a perem sugara), h, x, y, z, color, soil (szín | false), saucer (false = nincs alátét)
//  F().shape.leaf(K, L, W, o)         hajtott levél a +Z mentén az origóból (háromszögek, mindkét oldala látszik). o: fold (a főér mélysége), droop (a csúcs lehajlása).
//                                     Felrakás: m.add(leaf, { r:[-emelés°, irány°, 0], t:[…] })
//  Minden forma az F szabályain belül marad (henger ≤ 8 oldal, tórusz csöve ≤ 5 – docs/3d-vilag.md 9.). Betöltés: a 3d/f-modellek.js UTÁN; a többi fájl hívás közben éri el (FM.shape.…).
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-parts.js: előbb a 3d/f-modellek.js töltődjön be');
  const { up } = FM.shape;

  function spokeWheel(m, K, c, o){
    const R = o.r, tube = o.tube || R * 0.14, ax = o.axis === 'x', rot = ax ? [0, 0, 90] : [90, 0, 0], th = o.th || tube * 0.42;
    const sr = o.spokeR || R - tube * 1.9, n = o.spokes || 4, w = o.w || tube * 2.2;
    m.add(K.torus(R - tube, tube, 8, 5), { color:o.tyre, r:rot, s:o.s || [1, 1, 1], t:c });
    if(o.rim != null) m.add(K.torus(sr, tube * 0.42, 8, 4), { color:o.rim, r:rot, t:c });
    for(let i = 0; i < n; i++){ const a = i * 180 / n + (o.phase == null ? 22.5 : o.phase);
      m.add(ax ? K.box(th, th, sr * 2) : K.box(sr * 2, th, th), { color:o.spoke, r:ax ? [a, 0, 0] : [0, 0, a], t:c }); }
    m.add(K.cylinder(o.hubR || R * 0.16, o.hubR || R * 0.16, w, 8), { color:o.hub != null ? o.hub : o.spoke, r:rot, t:c });
    return m;
  }
  function plantPot(m, K, o){
    const S = F(), r = o.r, h = o.h, x = o.x || 0, y = o.y || 0, z = o.z || 0, c = o.color, sa = o.saucer === false ? 0 : Math.max(0.012, h * 0.08);
    const lite = S.mix(c, S.CREAM, 0.28);
    if(sa) m.add(up(K, r * 0.9, r * 0.8, sa, 8), { color:lite, t:[x, y, z] });
    m.add(up(K, r * 0.92, r * 0.66, h * 0.82 - sa, 8), { color:c, t:[x, y + sa, z] });
    m.add(up(K, r, r, h * 0.18, 8), { color:lite, t:[x, y + h * 0.82, z] });
    if(o.soil !== false) m.add(up(K, r * 0.82, r * 0.82, h * 0.03, 8), { color:o.soil, t:[x, y + h, z] });
    return m;
  }
  function leaf(K, L, W, o){
    o = o || {}; const f = o.fold == null ? W * 0.22 : o.fold, d = o.droop || 0, k = o.wide == null ? 0.45 : o.wide;
    const a = [0, 0, 0], l = [-W / 2, 0, L * k], r = [W / 2, 0, L * k], t = [0, -d, L], q = [0, -f, L * k];
    const top = [[a, q, l], [a, r, q], [q, t, l], [q, r, t]];
    return top.concat(top.map(([p0, p1, p2]) => [p0, p2, p1]));
  }

  Object.assign(FM.shape, { spokeWheel, plantPot, leaf });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
