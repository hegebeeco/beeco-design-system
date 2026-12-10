// ============================================================
//  F BOLT II. – csomagolásmentes bolt: befőttes-polc, utántöltő-állomás, idényzöldség-ládák, eladópult, betétdíjas rekeszek (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom szomszéd boltjának berendezése (az f-bolt.js párja). Lépték: 1 egység ≈ 1 méter. Y fel, talp y = 0, az eleje (a vevő felőli oldal) +Z. Méz, textúra és kontúr nincs rajta.
//  Tónus: a berendezés sötét olajfa-barna fa (tones().timber), a fal és a padló világos (≥ 15 L* különbség) – világos falnál sötétebb polc.
//  jarShelf opts: w (1,2), h (1,9), d (0,35), full (0,6: a teli üvegek aránya), seed. Négy deszka, hátlap, rajtuk teli (rizs, bab, lencse) és üres (áttetsző) befőttesüvegek, vászonzsákok. Elemszám 8.
//  refillStation opts: n (4, 3–4 kanna). 1,1 × 0,45 × 1,4: állvány, tetején n nagy kanna csappal, hátul krétatábla-folt, alul csepptálca és egy flakon a második csap alatt. Elemszám 8.
//  produceCrates: 1,5 × 1,0 × ~1,4: háromlépcsős állvány, 6 fa láda idényáruval (alma, körte, krumpli, répa, tök), címketáblák. Elemszám 7.
//  shopCounter opts: w (2,0). 2,0 × 0,7 × 1,0 (a lap teteje y = 1,0): deszkás test, világos fa lap, a vevő felé (+Z) vászonzsákok, a pult hátsó szélén kassza (egyszerű forma, üres kijelző-folt). Elemszám 7.
//  returnCrates opts: n (3: egymásra rakott rekesz), loose (true: egy külön rekesz a földön, tetején látszó üvegekkel). Rekesz 0,52 × 0,36 × 0,26; az üvegek 0,29 magasak (zöld, barna, áttetsző). Elemszám 6.
//  packagedGoods opts: w (1,1), h (1,3), seed. Hagyományos állapot: fémállvány, három polcon színes műanyag zacskók és kartondobozok (kék, piros, zöld), eldobható csomagolás. Elemszám ~9.
//  Az áttetsző üveg a 'glass:1' szerep (a játék anyaga félig átlátszóvá teszi). A közös segédek az f-bolt.js-ben (F_MODELS.bolt). Betöltési sorrend: 3d/f-modellek.js, f-epulet.js és f-bolt.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-bolt2.js: előbb a 3d/f-modellek.js töltődjön be');
  if(!FM.bolt && node) require('./f-bolt.js');
  const { pal, shift, up, ico, rng } = FM.shape, { tones, cyl, rotX, tilt, sack, jar, G, pile } = FM.bolt;
  const mix = (a, b, k) => F().mix(a, b, k), TAU = Math.PI * 2;
  const scaled = (tris, sx, sy, sz) => tris.map(t => t.map(q => [q[0] * sx, q[1] * sy, q[2] * sz]));   // lapított / nyújtott gömb (krumpli, tök)

  // ================= BEFŐTTES-POLC =================
  function jarShelf(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), R = rng(o.seed || 4), w = o.w || 1.2, h = o.h || 1.9, d = o.d || 0.35, full = o.full == null ? 0.6 : o.full, m = K.model(), p = pile(K), hw = w / 2, ys = [0.1, 0.62, 1.14, h - 0.24];
    for(const x of [-1, 1]) for(const z of [-1, 1]) p.box(T.timber, x * (hw - 0.03) - 0.03, x * (hw - 0.03) + 0.03, 0, h, z * (d / 2 - 0.03) - 0.03, z * (d / 2 - 0.03) + 0.03);   // négy oszlop
    for(const y of ys) p.box(T.timber, -hw, hw, y, y + 0.05, -d / 2, d / 2);                                        // deszkák
    p.box(T.timberLight, -hw + 0.06, hw - 0.06, 0.15, h - 0.2, -d / 2 + 0.03, -d / 2 + 0.05);                      // hátlap
    const fills = [T.rice, T.beans, T.lentil, T.oats];
    for(let r = 1; r < 4; r++) for(let i = 0; i < 4; i++){ const x = -hw + 0.2 + i * 0.27, big = r === 2 ? 0.26 : 0.22;   // három sor üveg (a legalsó deszka a zsákoké)
      jar(K, p, T, x, ys[r] + 0.05, 0.02, 0.075, big, R() < full ? fills[Math.floor(R() * 4)] : null, 6); }
    sack(K, p, T.rice, -hw + 0.3, ys[0] + 0.05, 0.0, 0.14, 0.4); sack(K, p, T.oats, -hw + 0.62, ys[0] + 0.05, 0.02, 0.13, 0.34); sack(K, p, T.rice, hw - 0.3, ys[0] + 0.05, 0.0, 0.14, 0.38);
    return p.flush(m);
  }

  // ================= UTÁNTÖLTŐ-ÁLLOMÁS =================
  function refillStation(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), n = Math.max(3, Math.min(4, Math.round(o.n || 4))), W = 1.1, D = 0.45, m = K.model(), p = pile(K), yt = 0.85, hw = W / 2;
    const cols = [mix(P.binBlue, P.stone, 0.3), mix(P.leaf, P.stone, 0.2), mix(P.red, P.stone, 0.35), T.olive];
    for(const x of [-1, 1]) for(const z of [-1, 1]) p.box(T.timber, x * (hw - 0.04) - 0.04, x * (hw - 0.04) + 0.04, 0, yt, z * (D / 2 - 0.04) - 0.04, z * (D / 2 - 0.04) + 0.04);
    p.box(T.timber, -hw, hw, yt, yt + 0.05, -D / 2, D / 2); p.box(T.timber, -hw + 0.08, hw - 0.08, 0.4, 0.44, -D / 2 + 0.03, D / 2 - 0.03);   // felső lap, alsó polc
    p.box(T.timber, -hw, hw, yt + 0.05, 1.4, -D / 2, -D / 2 + 0.05); p.box(T.cream, -hw + 0.12, hw - 0.12, 1.2, 1.32, -D / 2 + 0.05, -D / 2 + 0.07);   // hátfal + üres krétatábla-folt
    p.box(T.metal, -0.45, 0.45, 0.44, 0.47, 0.02, D / 2 - 0.03);                                  // csepptálca
    const sp = (W - 0.3) / n;
    for(let i = 0; i < n; i++){ const x = -hw + 0.15 + sp * (i + 0.5), z = -0.06, c = cols[i];
      cyl(K, p, c, 0.14, 0.14, x, yt + 0.05, z, 0.4, 8); cyl(K, p, c, 0.07, 0.14, x, yt + 0.45, z, 0.07, 8); cyl(K, p, T.metal, 0.06, 0.06, x, yt + 0.52, z, 0.04, 6);   // kanna, váll, kupak
      p.box(T.cream, x - 0.06, x + 0.06, yt + 0.2, yt + 0.34, z + 0.135, z + 0.145);              // címke-folt
      p.box(T.metal, x - 0.015, x + 0.015, yt + 0.09, yt + 0.13, z + 0.1, z + 0.27); p.box(T.metal, x - 0.04, x + 0.04, yt + 0.13, yt + 0.15, z + 0.2, z + 0.23); }   // csap
    cyl(K, p, cols[0], 0.07, 0.07, -hw + 0.15 + sp * 1.5, 0.47, 0.17, 0.2, 8); cyl(K, p, T.metal, 0.03, 0.03, -hw + 0.15 + sp * 1.5, 0.67, 0.17, 0.05, 6);   // flakon a második csap alatt
    return p.flush(m);
  }

  // ================= IDÉNYZÖLDSÉG-LÁDÁK =================
  function produceCrates(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), p = pile(K), W = 1.5, hw = W / 2, tierY = [0.38, 0.68, 0.98], front = [0.55, 0.25, -0.05], CD = 0.4;
    const crateC = mix(T.timber, P.cream, 0.28), apple = mix(P.red, P.soil, 0.1), pear = mix(P.leaf, P.leafLight, 0.5), potato = mix(P.soil, P.stone, 0.45), carrot = P.orange;
    tierY.forEach((y, t) => { const z1 = front[t], z0 = z1 - CD;
      for(const s of [-1, 1]) p.box(T.timber, s * hw - 0.025, s * hw + 0.025, 0, y, z0, z1);                    // lépcsős oldalpanel
      p.box(T.timber, -hw, hw, y - 0.04, y, z0, z1); });                                                       // fekvő deszka a lépcsőfokon
    const kinds = [['apple', apple], ['potato', potato], ['carrot', carrot], ['pear', pear], ['pumpkin', carrot], ['potato', potato]];
    kinds.forEach(([kind, c], k) => { const t = Math.floor(k / 2), cx = (k % 2 ? 1 : -1) * 0.34, y = tierY[t], zc = front[t] - CD / 2, x0 = cx - 0.32, x1 = cx + 0.32, z0 = zc - 0.19, z1 = zc + 0.19, wl = 0.02;
      p.box(crateC, x0, x1, y, y + 0.03, z0, z1); p.box(crateC, x0, x1, y + 0.03, y + 0.2, z1 - wl, z1); p.box(crateC, x0, x1, y + 0.03, y + 0.2, z0, z0 + wl); p.box(crateC, x0, x0 + wl, y + 0.03, y + 0.2, z0, z1); p.box(crateC, x1 - wl, x1, y + 0.03, y + 0.2, z0, z1);
      p.box(T.cream, cx - 0.07, cx + 0.07, y + 0.12, y + 0.24, z1 + 0.004, z1 + 0.02);                         // címketábla a láda elején
      const top = y + 0.2;
      if(kind === 'pumpkin'){ for(const [dx, dz, r] of [[-0.16, -0.02, 0.15], [0.14, 0.03, 0.13]]) p.tris(c, shift(scaled(ico(K, r, 1), 1, 0.8, 1), cx + dx, top - 0.02 + r * 0.55, zc + dz)); return; }
      for(let i = 0; i < 4; i++) for(let j = 0; j < 2; j++){ const x = cx - 0.21 + i * 0.14 + (j ? 0.04 : 0), z = zc - 0.07 + j * 0.14;
        if(kind === 'carrot') p.tris(c, shift(rotX(up(K, 0.032, 0.0, 0.22, 6), Math.PI / 2, 0, 0), x, top - 0.01, z));                       // fekvő sárgarépa
        else { const r = kind === 'potato' ? 0.065 : 0.058; p.tris(c, shift(scaled(ico(K, r, 0), 1, kind === 'potato' ? 0.78 : 1, kind === 'potato' ? 1.15 : 1), x, top - 0.02 + r * 0.7, z)); } }
    });
    return p.flush(m);
  }

  // ================= ELADÓPULT =================
  function shopCounter(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), w = o.w || 2.0, hw = w / 2, d = 0.7, m = K.model(), p = pile(K);
    p.box(T.plinth, -hw + 0.05, hw - 0.05, 0, 0.1, -d / 2 + 0.06, d / 2 - 0.06); p.box(T.timber, -hw, hw, 0.1, 0.95, -d / 2 + 0.03, d / 2 - 0.06);       // lábazat + test
    for(let i = 0; i < Math.round(w / 0.25); i++){ const x = -hw + 0.125 + i * (w / Math.round(w / 0.25)); p.box(T.timberLight, x - 0.05, x + 0.05, 0.14, 0.9, d / 2 - 0.06, d / 2 - 0.035); }   // elülső léc-sor
    p.box(T.top, -hw - 0.04, hw + 0.04, 0.95, 1.0, -d / 2, d / 2 + 0.04);                                                                              // világos fa lap
    const rx = hw * 0.5, rz = -0.12;                                                                                                                    // kassza (egyszerű forma)
    p.box(T.metal, rx - 0.18, rx + 0.18, 1.0, 1.13, rz - 0.15, rz + 0.15); tilt(K, p, T.metal, 0.3, 0.14, 0.04, -0.5, rx, 1.24, rz - 0.1); tilt(K, p, T.screen, 0.22, 0.09, 0.012, -0.5, rx, 1.24, rz - 0.075);
    for(const dx of [-0.07, 0, 0.07]) p.box(T.cream, rx + dx - 0.025, rx + dx + 0.025, 1.13, 1.145, rz + 0.01, rz + 0.06);
    sack(K, p, T.cream, -hw * 0.6, 1.0, 0.0, 0.14, 0.4); sack(K, p, T.oats, -hw * 0.6 + 0.3, 1.0, 0.05, 0.12, 0.32);                                    // kész vászonzsákok
    for(let i = 0; i < 3; i++) p.box(i % 2 ? T.oats : T.cream, -hw * 0.1 - 0.17 - i * 0.01, -hw * 0.1 + 0.17 + i * 0.01, 1.0 + i * 0.03, 1.03 + i * 0.03, 0.02, 0.3);   // összehajtott zsákok
    return p.flush(m);
  }

  // ================= VISSZAVÁLTHATÓ ÜVEGEK =================
  function returnCrates(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), n = Math.max(1, Math.min(4, Math.round(o.n || 3))), loose = o.loose !== false, m = K.model(), p = pile(K);
    const crateC = mix(mix(P.binBlue, P.graphite, 0.35), P.stone, 0.1), green = mix(P.forest, P.leaf, 0.3), brown = mix(P.soil, F().INK, 0.3), W = 0.52, D = 0.36, H = 0.26, wl = 0.025;
    const crate = (cx, y, cz, bottles) => { const x0 = cx - W / 2, x1 = cx + W / 2, z0 = cz - D / 2, z1 = cz + D / 2;
      p.box(crateC, x0, x1, y, y + 0.03, z0, z1); p.box(crateC, x0, x1, y + 0.03, y + H, z1 - wl, z1); p.box(crateC, x0, x1, y + 0.03, y + H, z0, z0 + wl); p.box(crateC, x0, x0 + wl, y + 0.03, y + H, z0, z1); p.box(crateC, x1 - wl, x1, y + 0.03, y + H, z0, z1);
      p.box(T.cream, cx - 0.1, cx + 0.1, y + 0.08, y + 0.18, z1 + 0.004, z1 + 0.02);                          // betétdíj-címke (üres folt)
      if(!bottles) return;
      for(let i = 0; i < 4; i++) for(let j = 0; j < 3; j++){ const c = [green, brown, G][(i + j) % 3], x = x0 + wl + 0.075 + i * 0.1125, z = z0 + wl + 0.07 + j * 0.11;
        p.tris(c, shift(K.lathe([[0.034, 0], [0.034, 0.17], [0.016, 0.24], [0.016, 0.29]], 6), x, y + 0.03, z)); } };
    for(let k = 0; k < n; k++) crate(0, k * H, 0, k === n - 1);                                              // egymásra rakva: csak a felső rekesz üvegei látszanak
    if(loose) crate(W + 0.12, 0, 0.04, true);
    return p.flush(m);
  }

  // ================= ELŐRE CSOMAGOLT ÁRU (hagyományos állapot) =================
  // packagedGoods opts: w (1,1), h (1,3), seed. Három polcos fémállvány, rajta színes műanyag zacskók (párnaalakú, összeszorított végekkel) és kartondobozok: egyértelműen eldobható csomagolás.
  // Színek: kék, piros, zöld a palettából (nem méz). Elemszám ~9.
  function packagedGoods(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), R = rng(o.seed || 6), w = o.w || 1.1, h = o.h || 1.3, hw = w / 2, d = 0.4, m = K.model(), p = pile(K), ys = [0.12, 0.54, 0.96];
    const cols = [mix(P.binBlue, P.stone, 0.15), mix(P.red, P.stone, 0.2), mix(P.leaf, P.forest, 0.25)];
    for(const x of [-1, 1]) for(const z of [-1, 1]) p.box(T.metal, x * (hw - 0.02) - 0.02, x * (hw - 0.02) + 0.02, 0, h, z * (d / 2 - 0.02) - 0.02, z * (d / 2 - 0.02) + 0.02);   // négy oszlop
    for(const y of ys) p.box(T.metal, -hw, hw, y, y + 0.03, -d / 2, d / 2);                                          // polcok
    const bag = (c, x, y, z, s) => { p.tris(c, shift(scaled(ico(K, 0.1 * s, 0), 1.25, 0.62, 0.95), x, y + 0.06 * s, z));       // zacskó teste: lapított gömb
      p.box(c, x - 0.13 * s, x + 0.13 * s, y + 0.1 * s, y + 0.15 * s, z - 0.05 * s, z + 0.05 * s); p.box(T.cream, x - 0.06 * s, x + 0.06 * s, y + 0.03 * s, y + 0.1 * s, z + 0.085 * s, z + 0.1 * s); };   // összeszorított felső él + címke-folt
    const box = (c, x, y, z, s) => { p.box(c, x - 0.07 * s, x + 0.07 * s, y, y + 0.2 * s, z - 0.06 * s, z + 0.06 * s); p.box(T.cream, x - 0.05 * s, x + 0.05 * s, y + 0.07 * s, y + 0.15 * s, z + 0.06 * s, z + 0.068 * s); };
    ys.forEach((y, r) => { const top = y + 0.03; for(let i = 0; i < 4; i++){ const x = -hw + 0.17 + i * 0.255, c = cols[(i + r) % 3], s = 0.9 + R() * 0.25; if((i + r) % 2) bag(c, x, top, -0.02 + (R() - 0.5) * 0.04, s); else box(c, x, top, 0, s); } });
    return p.flush(m);
  }

  Object.assign(FM, { jarShelf, refillStation, produceCrates, shopCounter, returnCrates, packagedGoods });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
