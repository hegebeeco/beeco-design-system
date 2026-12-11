// ============================================================
//  F FÜRDŐ – DÍSZLET – mosdópult csappal, tükör, törölközőtartó, szennyeskosár, fali polc (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom fürdője (docs/jatek-iranyelvek.md 4a.). DÍSZLET: nyugodt, tompított színek, méz nincs rajta; a csap a játéktárgy (állapota: opts.aerator, opts.running).
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z, a hátuk −Z. Lépték: 1 egység ≈ 0,5 m.
//  Falra szerelt tárgynál (mirror, towelRail, bathShelf) az ORIGÓ a hátlap közepe (z = 0 a fal síkja, az eleje +Z; a játékban a pos a tárgy közepe), mint a nappali termosztátjánál.
//  vanity 1,6 × 0,8 × 1,5 (a pult teteje y = 1,5; a csap fölötte y ≈ 2; a játékban face:'s' → ry = 180°) · mirror 0,9 × 1,2 × 0,06 · towelRail 0,8 × 1,0 × 0,26 · laundryBasket 0,64 × 0,64 × 0,6 · bathShelf 1,46 × 0,91 × 0,29 (X × Y × Z).
//  vanity opts: aerator (perlátoros csapvég: zöld hüvely) · running (folyó vízsugár a csapból a mosdóba + víztükör). Elemszám 11 (futva 13).
//  A szoba két színpárja – Kristóf döntése (2026-12-09): az „A” (zsálya csempe + krém törölköző) a fürdőé; a „B” tartalék: F_MODELS.BATH_A = zsálya csempe (0xA5B284) + krém törölköző (TOWEL_CREAM 0xECDDB8) · F_MODELS.BATH_B = tompított vízkék csempe (0x8DC2C8) + zsálya törölköző (TOWEL_SAGE 0x6F8553);
//  a padló mindkettőnél középtónusú kő: F_MODELS.BATH_FLOOR 0x8A8576 (L* ≈ 56). A csempeszín a játékban a szoba stílusából jön, a modellek nem hordozzák.
//  towelRail opts: color (a törölköző színe; alapból zsálya: F_MODELS.TOWEL_SAGE; az „A” színpárnál krém: F_MODELS.TOWEL_CREAM). Elemszám 5. mirror 5. laundryBasket 6. bathShelf 10.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-furdo-diszlet.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, color, shift, up, block, rod, ico } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k), cer = P => mix(P.white, P.cream, 0.3), shade = P => mix(cer(P), P.graphite, 0.13), steel = P => mix(P.graphite, P.cream, 0.4), dark = P => mix(P.graphite, F().INK, 0.3);
  const wat = P => mix(P.water, P.cream, 0.1), wood = P => mix(P.stone, P.cream, 0.4), TOWEL_CREAM = 0xECDDB8, TOWEL_SAGE = 0x6F8553, BATH_A = { tile:0xA5B284, towel:TOWEL_CREAM }, BATH_B = { tile:0x8DC2C8, towel:TOWEL_SAGE }, BATH_FLOOR = 0x8A8576, sage = P => mix(P.leaf, P.cream, 0.55);
  const row = (n, f) => Array.from({ length:n }, (_, i) => f(i));

  // ================= MOSDÓPULT =================
  // mosdópult (1,6 × 0,8 × 1,5): sötét lábazat, fa szekrény két ajtóval és fogantyúval, kerámia pultlap, rajta felálló kerámia tál (a belseje árnyékosabb), a hátsó peremen a csap (oszlop, kiöntő, kar).
  // aerator: a kiöntő végén zöld hüvely (perlátor). running: vízsugár a kiöntőtől a tálig, a tálban víztükör.
  // o.parts (csak a rig használja, f-mozgo.js): { body, doors:[{ model, pivot, side }], pivots } – a szekrénytest belseje üres (a rig tölti), a két ajtó külön, a külső élén zsanérozva (side: -1 bal, 1 jobb).
  function vanity(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), W = 1.6, D = 0.8, c = wood(P), st = steel(P), ty = 1.95;
    m.add(slab(K, W - 0.1, 0.1, D - 0.1), { color:dark(P) });
    const doors = [];
    if(o.parts) for(const s of [-1, 1]){ const pv = [s * 0.73, 0.16, D / 2 - 0.02], dd = K.model();      // ajtó a külső élén zsanérozva
      dd.add(block(K, 0.7, 1.1, 0.04, 0.015), { color:mix(c, P.wood, 0.12), t:[s * 0.38 - pv[0], 0, 0] }); dd.add(slab(K, 0.03, 0.3, 0.03), { color:dark(P), t:[s * 0.1 - pv[0], 0.7 - pv[1], D / 2 + 0.03 - pv[2]] }); doors.push({ model:dd, pivot:pv, side:s }); }
    else {
    m.add(block(K, W - 0.06, 1.28, D - 0.06, 0.03), { color:c, t:[0, 0.1, 0] });
    m.add(row(2, i => shift(block(K, 0.7, 1.1, 0.04, 0.015), (i ? 1 : -1) * 0.38, 0.16, D / 2 - 0.02)).flat(), { color:mix(c, P.wood, 0.12) });
    m.add(row(2, i => shift(slab(K, 0.03, 0.3, 0.03), (i ? 1 : -1) * 0.1, 0.7, D / 2 + 0.03)).flat(), { color:dark(P) }); }
    m.add(block(K, W, 0.12, D, 0.03), { color:cer(P), t:[0, 1.38, 0] });
    m.add(block(K, 0.76, 0.14, 0.52, 0.05), { color:cer(P), t:[0, 1.5, 0.02] });
    m.add(slab(K, 0.6, 0.02, 0.38), { color:shade(P), t:[0, 1.63, 0.02] });
    rod(m, K, [0, 1.5, -0.31], [0, ty + 0.05, -0.31], 0.05, 8, st); rod(m, K, [0, ty, -0.31], [0, ty, 0.0], 0.04, 8, st);
    m.add(slab(K, 0.22, 0.04, 0.05), { color:st, t:[0, ty + 0.05, -0.31] });
    if(o.aerator) m.add(up(K, 0.065, 0.065, 0.1, 8), { color:P.leaf, t:[0, ty - 0.1, 0.0] }); else rod(m, K, [0, ty, 0.0], [0, ty - 0.06, 0.0], 0.04, 8, st);
    if(o.running){ rod(m, K, [0, ty - 0.1, 0.0], [0, 1.65, 0.0], 0.03, 6, wat(P)); m.add(up(K, 0.14, 0.14, 0.012, 8), { color:wat(P), t:[0, 1.64, 0.0] }); }
    if(o.parts) return { body:m, doors, pivots:{ doors:doors.map(q => q.pivot) }, c };
    return m;
  }

  // ================= TÜKÖR =================
  // fali tükör (0,9 × 1,2 × 0,06; origó = a hátlap közepe): grafit keret, halvány kék-fehér tükörlap és két átlós fénycsík. Az eleje +Z.
  function mirror(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), W = 0.9, H = 1.2;
    m.add(K.chamferBox(W, H, 0.06, 0.015), { color:dark(P), t:[0, 0, 0.03] });
    m.add(K.box(W - 0.12, H - 0.12, 0.02), { color:mix(P.water, P.white, 0.6), t:[0, 0, 0.06] });
    m.add(K.box(0.07, 0.62, 0.012), { color:P.white, r:[0, 0, 28], t:[-0.12, 0.14, 0.072] }); m.add(K.box(0.035, 0.4, 0.012), { color:P.white, r:[0, 0, 28], t:[0.02, -0.02, 0.072] });
    m.add(K.box(0.07, 0.05, 0.04), { color:dark(P), t:[0, H / 2 - 0.02, 0.01] });
    return m;
  }

  // ================= TÖRÖLKÖZŐTARTÓ =================
  // fali rúd két konzolon, rajta áthajtott törölköző (elöl hosszú lap sávval, hátul rövid, a rúd fölött a hajtás). origó = a hátlap közepe; a törölköző y −0,5 … 0,54. opts.color: a törölköző színe.
  function towelRail(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), c = color(P, o.color, null) || TOWEL_SAGE, st = steel(P), W = 0.8;
    m.add([-1, 1].map(s => shift(slab(K, 0.04, 0.04, 0.14), s * 0.36, 0.44, 0)).flat(), { color:st });
    rod(m, K, [-W / 2 + 0.02, 0.46, 0.14], [W / 2 - 0.02, 0.46, 0.14], 0.025, 6, st);
    m.add(block(K, 0.62, 0.95, 0.05, 0.02), { color:c, t:[0, -0.46, 0.2] });
    m.add([shift(block(K, 0.62, 0.5, 0.04, 0.015), 0, 0, 0.08), shift(block(K, 0.62, 0.12, 0.16, 0.03), 0, 0.42, 0.14)].flat(), { color:mix(c, P.cream, 0.15) });
    m.add(slab(K, 0.62, 0.07, 0.056), { color:mix(c, F().INK, 0.18), t:[0, -0.25, 0.2] });
    return m;
  }

  // ================= SZENNYESKOSÁR =================
  // kosár (0,64 × 0,64 × 0,6): nyolcszögű, lefelé keskenyedő test, sötét perem, két fül, belőle kilógó két ruha (zsálya és krém).
  function laundryBasket(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), c = mix(P.stone, P.cream, 0.35), rim = mix(P.stone, P.soil, 0.45);
    m.add(up(K, 0.31, 0.25, 0.54, 8), { color:c });
    m.add(up(K, 0.33, 0.33, 0.06, 8), { color:rim, t:[0, 0.54, 0] });
    m.add([-1, 1].map(s => shift(slab(K, 0.04, 0.1, 0.1), s * 0.325, 0.38, 0)).flat(), { color:rim });
    m.add(shift(ico(K, 0.17, 1), -0.07, 0.5, 0.02), { color:sage(P), s:[1.1, 0.5, 1] }); m.add(shift(ico(K, 0.14, 1), 0.12, 0.52, -0.05), { color:P.cream, s:[1.1, 0.5, 1] });
    m.add(up(K, 0.27, 0.27, 0.02, 8), { color:mix(rim, F().INK, 0.3), t:[0, 0.5, 0] });
    return m;
  }

  // ================= FALI POLC =================
  // nyitott fali polc (1,46 × 0,91 × 0,29; origó = a hátlap közepe): fa oldalak és három deszka, világosabb hátlap; lent két összehajtott törölköző, fent kis flakonok és tégely tompított színekben (apróság).
  function bathShelf(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), c = wood(P), W = 1.46, H = 0.91, D = 0.29, zc = D / 2 + 0.01, y0 = 0.02;
    m.add([-1, 1].map(s => shift(slab(K, 0.04, H, D), s * (W / 2 - 0.02), -H / 2, 0)).flat(), { color:c });
    m.add([-H / 2, -0.02, H / 2 - 0.04].map(y => shift(slab(K, W - 0.08, 0.04, D), 0, y, 0)).flat(), { color:c });
    m.add(slab(K, W - 0.08, H - 0.08, 0.02), { color:mix(c, P.cream, 0.5), t:[0, -H / 2 + 0.04, 0] });
    m.add([shift(block(K, 0.5, 0.1, 0.22, 0.02), -0.35, -0.41, zc), shift(block(K, 0.46, 0.09, 0.2, 0.02), -0.35, -0.31, zc)].flat(), { color:P.cream });
    m.add(shift(block(K, 0.44, 0.09, 0.2, 0.02), 0.3, -0.41, zc), { color:sage(P) });
    m.add([shift(up(K, 0.05, 0.05, 0.26, 8), -0.5, y0, zc), shift(up(K, 0.04, 0.045, 0.2, 8), -0.36, y0, zc - 0.02)].flat(), { color:mix(P.water, P.cream, 0.45) });
    m.add(shift(up(K, 0.09, 0.09, 0.13, 8), 0.1, y0, zc), { color:mix(P.stone, P.soil, 0.2) });
    m.add([shift(up(K, 0.09, 0.09, 0.03, 8), 0.1, y0 + 0.13, zc), shift(up(K, 0.02, 0.02, 0.05, 6), -0.5, y0 + 0.26, zc)].flat(), { color:dark(P) });
    m.add(shift(up(K, 0.06, 0.06, 0.18, 8), 0.36, y0, zc), { color:sage(P) });
    m.add(shift(up(K, 0.045, 0.045, 0.3, 8), 0.5, y0, zc - 0.02), { color:mix(P.cream, P.stone, 0.4) });
    return m;
  }

  Object.assign(FM, { vanity, mirror, towelRail, laundryBasket, bathShelf, TOWEL_CREAM, TOWEL_SAGE, BATH_A, BATH_B, BATH_FLOOR });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
