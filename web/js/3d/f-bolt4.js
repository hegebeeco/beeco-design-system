// ============================================================
//  F BOLT IV. – csomagolásmentes bolt berendezése II.: háztartási polc, kenyérállvány, üvegajtós hűtőpult, részleg-tábla (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom szomszéd boltjának berendezése (az f-bolt3.js párja; Kristóf jóváhagyott terve, 2026-12-11). Lépték: 1 egység ≈ 1 méter. Y fel, talp y = 0, az eleje (a vevő felőli oldal) +Z.
//  A falra tett egységek HÁTLAPJA a z = 0 síkban van, a berendezés +Z felé nyúlik (mint a bulkSilos). Valódi márkanév, logó, felirat nincs: a címkék, táblák üres színfoltok. Méz-sárga, textúra, kontúr nincs.
//  householdShelf opts: w (1,5). 1,5 × 0,4 × 1,9: falipolc – szilárd mosogatószappan fa tálkán, mosogatókefék ládában, luffa-szivacsok, összehajtott textil törlőkendők, szódabikarbóna és citromsav üvegben, ecet palackban, alul kannák. Elemszám ~60.
//  breadRack opts: w (1,4). 1,4 × 0,5 × 1,7: háromszintes falállvány kosarakban kenyér (cipó, bagett), péksütemény; alul vászonzsákok. Elemszám ~55.
//  dairyFridge opts: w (1,5). 1,5 × 0,7 × 1,9: hűtőpult kinyitott (levett) üvegajtókkal – csak az ajtókeret áll, így az áru látszik: tej és joghurt visszaváltós üvegben, tojás tálcán (saját dobozba), vaj, sajt. Elemszám ~55.
//  sectionBoard opts: kind ('wheat' | 'drop' | 'bread' | 'toothbrush' | 'jar' | 'gift' | 'bolt', 'wheat'), w (1,0), y (2,1: a tábla alja). 1,0 × 0,04 × 0,6: falra akasztott krétatábla-jelző, üres sötétzöld mező egy szöveg nélküli piktogrammal (búza, csepp, kenyér, fogkefe, befőttesüveg, ajándékdoboz, villám). Elemszám ~20.
//  Az áttetsző üveg a 'glass:1' szerep. A közös segédek az f-bolt.js-ben és az f-bolt3.js-ben (F_MODELS.bolt). Betöltési sorrend: 3d/f-modellek.js, f-epulet.js, f-bolt.js, f-bolt3.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-bolt4.js: előbb a 3d/f-modellek.js töltődjön be');
  if(!(FM.bolt && FM.bolt.tones3) && node) require('./f-bolt3.js');
  const { pal, shift, up, ico } = FM.shape, B = FM.bolt, { cyl, tilt, sack, G, pile, tones3, tray, lie, lean, vial, picto, scaled } = B;
  const mix = (a, b, k) => F().mix(a, b, k);
  const egg = (K, p, c, x, y, z) => p.tris(c, shift(scaled(ico(K, 0.026, 0), 1, 1.28, 1), x, y + 0.033, z));

  // ================= HÁZTARTÁSI POLC =================
  function householdShelf(K, o){
    o = o || {}; const P = pal(K, o), T = tones3(P), w = o.w || 1.5, hw = w / 2, d = 0.4, h = 1.9, m = K.model(), p = pile(K), ys = [0.1, 0.55, 1.0, 1.45];
    p.box(T.wicker, -hw + 0.04, hw - 0.04, 0.1, h - 0.04, 0, 0.025); for(const x of [-1, 1]) p.box(T.timber, x * hw - (x > 0 ? 0.04 : 0), x * hw + (x < 0 ? 0.04 : 0), 0, h, 0, d);
    for(const y of ys) p.box(T.timber, -hw + 0.04, hw - 0.04, y, y + 0.04, 0.025, d); p.box(T.timber, -hw + 0.04, hw - 0.04, h - 0.04, h, 0, d);
    const lx = (i, n) => -hw + 0.16 + i * ((w - 0.32) / (n - 1));
    for(let i = 0; i < 3; i++){ const x = lx(i, 6); cyl(K, p, G, 0.05, 0.05, x, ys[3] + 0.04, 0.2, 0.26, 6); cyl(K, p, T.salt, 0.045, 0.045, x, ys[3] + 0.045, 0.2, 0.18, 6); cyl(K, p, T.timber, 0.02, 0.02, x, ys[3] + 0.3, 0.2, 0.04, 5); p.box(T.cream, x - 0.03, x + 0.03, ys[3] + 0.1, ys[3] + 0.18, 0.248, 0.254); }   // ecet palackban (üres címke-folt)
    for(let i = 3; i < 6; i++){ const x = lx(i, 6); vial(K, p, T, x, ys[3] + 0.04, 0.2, 0.06, 0.2, i % 2 ? T.cream : T.salt, [T.timber, T.metal, T.timber][i - 3], 6); p.box(T.cream, x - 0.03, x + 0.03, ys[3] + 0.08, ys[3] + 0.14, 0.258, 0.264); }   // szódabikarbóna, citromsav üvegben
    tray(p, T.wicker, -hw + 0.1, -hw + 0.5, ys[2] + 0.04, 0.1, 0.34, 0.04, 0.015); for(let k = 0; k < 3; k++) p.box([T.soapGreen, T.soapBrown, T.cream][k], -hw + 0.14 + k * 0.12, -hw + 0.23 + k * 0.12, ys[2] + 0.06, ys[2] + 0.1, 0.16, 0.28);   // szilárd mosogatószappanok fa tálkán
    tray(p, T.wicker, -0.1, 0.38, ys[2] + 0.04, 0.06, 0.3, 0.1, 0.015); for(let k = 0; k < 4; k++){ const x = -0.04 + k * 0.1; lean(K, p, T.wicker, 0.03, 0.26, 0.03, 0.05, 0, x, ys[2] + 0.06, 0.14 + (k % 2) * 0.07); p.box(T.cream, x - 0.032, x + 0.032, ys[2] + 0.34, ys[2] + 0.38, 0.12 + (k % 2) * 0.07, 0.17 + (k % 2) * 0.07); }   // mosogatókefék ládában
    for(let k = 0; k < 4; k++) lie(K, p, T.kraft, 0.03, 0.16, 5, hw - 0.4 + (k % 2) * 0.17, ys[2] + 0.07 + (k > 1 ? 0.06 : 0), 0.1 + (k % 2) * 0.07, 'x');                         // luffa-szivacsok
    for(let r = 0; r < 4; r++) for(let k = 0; k < 4; k++){ const c = [T.cream, T.soapGreen, T.soapRose, T.kraft][(r + k) % 4], x = -hw + 0.1 + r * 0.33; p.box(c, x, x + 0.26, ys[1] + 0.04 + k * 0.045, ys[1] + 0.085 + k * 0.045, 0.08, 0.32); }   // textil törlőkendők, összehajtva
    for(const [x, c] of [[-0.4, T.cream], [-0.1, T.metal], [0.2, T.cream]]){ cyl(K, p, c, 0.1, 0.1, x, ys[0] + 0.04, 0.2, 0.3, 7); cyl(K, p, T.timber, 0.105, 0.105, x, ys[0] + 0.34, 0.2, 0.025, 7); }   // alul: nagyobb kannák
    tray(p, T.wicker, 0.4, hw - 0.06, ys[0] + 0.04, 0.05, 0.33, 0.12, 0.015); for(let k = 0; k < 3; k++) vial(K, p, T, 0.52 + k * 0.1, ys[0] + 0.06, 0.18, 0.04, 0.16, T.salt, T.timber, 5);
    return p.flush(m);
  }

  // ================= KENYÉRÁLLVÁNY =================
  function breadRack(K, o){
    o = o || {}; const P = pal(K, o), T = tones3(P), w = o.w || 1.4, hw = w / 2, d = 0.5, h = 1.7, m = K.model(), p = pile(K), ys = [0.14, 0.62, 1.1];
    p.box(T.wicker, -hw + 0.04, hw - 0.04, 0.1, h - 0.04, 0, 0.025); for(const x of [-1, 1]) p.box(T.timber, x * hw - (x > 0 ? 0.04 : 0), x * hw + (x < 0 ? 0.04 : 0), 0, h, 0, d);
    for(const y of ys) p.box(T.timber, -hw + 0.04, hw - 0.04, y, y + 0.04, 0.025, d); p.box(T.timber, -hw + 0.04, hw - 0.04, h - 0.04, h, 0, d);
    const slotX = i => -hw + 0.25 + i * 0.45, cz = 0.24;
    ys.forEach((y, r) => { const yb = y + 0.04;
      for(let i = 0; i < 3; i++){ const x = slotX(i); cyl(K, p, T.wicker, 0.19, 0.2, x, yb, cz, 0.16, 6); cyl(K, p, T.timberLight, 0.21, 0.21, x, yb + 0.16, cz, 0.02, 6);                  // vesszőkosarak
        const kind = (i + r) % 3;
        if(kind === 0){ for(const dx of [-0.07, 0.07]) p.tris(T.bread, shift(scaled(ico(K, 0.11, 0), 1, 0.7, 1), x + dx, yb + 0.14, cz - 0.02)); }                                            // cipók
        else if(kind === 1){ for(let k = 0; k < 3; k++) lean(K, p, T.crust, 0.07, 0.42, 0.07, -0.18, 0.8 * k, x + (k - 1) * 0.07, yb + 0.02, cz - 0.04 + (k % 2) * 0.05); }                  // bagettek állva
        else { for(let k = 0; k < 5; k++) p.tris(k % 2 ? T.bread : T.crust, shift(scaled(ico(K, 0.06, 0), 1.2, 0.7, 0.9), x - 0.1 + (k % 3) * 0.1, yb + 0.15 + (k > 2 ? 0.05 : 0), cz - 0.05 + (k > 2 ? 0.08 : 0))); } } });    // péksütemény
    for(const [x, c] of [[-0.4, T.cream], [-0.12, T.kraft], [0.5, T.cream]]) sack(K, p, c, x, h, 0.2, 0.1, 0.28);                                                              // a tetején vászonzsákok (kész, tiszta)
    return p.flush(m);
  }

  // ================= ÜVEGAJTÓS HŰTŐPULT =================
  function dairyFridge(K, o){
    o = o || {}; const P = pal(K, o), T = tones3(P), w = o.w || 1.5, hw = w / 2, d = 0.7, h = 1.9, m = K.model(), p = pile(K), body = mix(T.olive, P.cream, 0.4), ys = [0.3, 0.72, 1.14, 1.56], dz = d - 0.03;
    p.box(body, -hw, hw, 0, 0.14, 0, d); p.box(body, -hw + 0.05, hw - 0.05, 0.14, h - 0.14, 0, 0.04); for(const x of [-1, 1]) p.box(body, x * hw - (x > 0 ? 0.05 : 0), x * hw + (x < 0 ? 0.05 : 0), 0.14, h - 0.14, 0, d); p.box(body, -hw, hw, h - 0.14, h, 0, d);   // lábazat, hátfal, oldalak, tető
    p.box(T.metal, -hw + 0.06, hw - 0.06, h - 0.2, h - 0.18, 0.06, d - 0.06);                                                                                                           // belső világítás-sáv
    for(const y of ys) p.box(T.metal, -hw + 0.055, hw - 0.055, y, y + 0.02, 0.045, dz - 0.02);                                                                                         // belső polcok
    for(const [x0, x1] of [[-hw + 0.055, -hw + 0.095], [-0.02, 0.02], [hw - 0.095, hw - 0.055]]) p.box(T.metal, x0, x1, 0.145, h - 0.145, dz - 0.01, dz + 0.02); p.box(T.metal, -hw + 0.055, hw - 0.055, 0.145, 0.175, dz - 0.01, dz + 0.02); p.box(T.metal, -hw + 0.055, hw - 0.055, h - 0.175, h - 0.145, dz - 0.01, dz + 0.02);   // ajtókeret (a két ajtólap nyitva, nincs bent áttetsző üveg: a játékban a 'glass:1' lap takarná az árut)
    const yb = ys.map(y => y + 0.02);
    for(let i = 0; i < 6; i++){ const x = -hw + 0.18 + i * 0.2, z = 0.3; cyl(K, p, T.cream, 0.04, 0.045, x, yb[3], z, 0.18, 5); cyl(K, p, T.cream, 0.02, 0.04, x, yb[3] + 0.18, z, 0.05, 5); cyl(K, p, T.herb, 0.022, 0.022, x, yb[3] + 0.23, z, 0.02, 5); }   // tej visszaváltós üvegben
    for(let i = 0; i < 7; i++){ const x = -hw + 0.15 + i * 0.17, z = 0.2 + (i % 2) * 0.2; cyl(K, p, T.cream, 0.04, 0.04, x, yb[2], z, 0.1, 5); cyl(K, p, [T.herb, T.herb, T.olive][i % 3], 0.042, 0.042, x, yb[2] + 0.1, z, 0.02, 5); }   // joghurt üvegben, színes fedéllel
    for(let t = 0; t < 2; t++){ const x0 = -hw + 0.12 + t * 0.34; p.box(T.soapBrown, x0, x0 + 0.3, yb[1], yb[1] + 0.025, 0.1, 0.4); for(let i = 0; i < 3; i++) for(let j = 0; j < 2; j++) egg(K, p, T.cream, x0 + 0.06 + i * 0.09, yb[1] + 0.02, 0.18 + j * 0.14); }   // tojás tálcán
    for(let i = 0; i < 4; i++) p.box([T.cream, T.salt, T.cream, T.soapBrown][i], hw - 0.5 + (i % 2) * 0.22, hw - 0.34 + (i % 2) * 0.22, yb[1] + (i > 1 ? 0.07 : 0), yb[1] + 0.06 + (i > 1 ? 0.07 : 0), 0.14 + (i % 2) * 0.12, 0.28 + (i % 2) * 0.12);   // vaj, sajt
    cyl(K, p, T.cream, 0.1, 0.1, -hw + 0.2, yb[0], 0.3, 0.06, 6); cyl(K, p, T.soapBrown, 0.1, 0.1, -hw + 0.2, yb[0] + 0.06, 0.3, 0.06, 6);                                                // sajtkorong
    for(let i = 0; i < 3; i++) cyl(K, p, G, 0.05, 0.05, -0.1 + i * 0.15, yb[0], 0.3, 0.26, 5);                                                                                          // üres, visszaváltott üvegek a legalsón
    return p.flush(m);
  }

  // ================= RÉSZLEG-TÁBLA =================
  function sectionBoard(K, o){
    o = o || {}; const P = pal(K, o), T = tones3(P), kind = ['wheat', 'drop', 'bread', 'toothbrush', 'jar', 'gift', 'bolt'].includes(o.kind) ? o.kind : 'wheat', w = o.w || 1.0, h = 0.6 * w, y0 = o.y == null ? 2.1 : o.y, hw = w / 2, m = K.model(), p = pile(K);
    p.box(T.timber, -hw, hw, y0, y0 + 0.04, 0, 0.04); p.box(T.timber, -hw, hw, y0 + h - 0.04, y0 + h, 0, 0.04); p.box(T.timber, -hw, -hw + 0.04, y0 + 0.04, y0 + h - 0.04, 0, 0.04); p.box(T.timber, hw - 0.04, hw, y0 + 0.04, y0 + h - 0.04, 0, 0.04);
    p.box(T.board, -hw + 0.04, hw - 0.04, y0 + 0.04, y0 + h - 0.04, 0.005, 0.03);
    picto(K, p, T, kind, 0, y0 + h / 2, 0.03, 0.95 * w, 1);
    return p.flush(m);
  }

  Object.assign(FM, { householdShelf, breadRack, dairyFridge, sectionBoard });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
