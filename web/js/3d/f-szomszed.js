// ============================================================
//  F SZOMSZÉD – két kertészkedő szomszéd 3D-ben: Anna és Feri bácsi (F stílus, Méz és olíva). Az F_MODELS-be kerül.
//
//  Állapot: KINÉZET-PRÓBA (Kristóf képen hagyja jóvá; a játékba még nincs bekötve). Forrás: a Mozgókönyv „Hatszögfejű” szereplőkészlete
//  (mozgokonyv/assets/studies/study-figures.js, „KIT: hex v2”) 3D-be átültetve. Mozgókönyv-szabályok (stilus.json 21–26): nagy hatszög-fej, a méh szeme és szája,
//  South Park-arány (a fej ≈ a test harmada), térhatás csak színtónussal (éles lapú low-poly), KONTÚR NINCS, vetett árnyék a figurán nincs, külön részekből álló papírbáb.
//
//  F_MODELS.neighbor(K, { who:'anna'|'feri', pose:'stand'|'water'|'compost'|'sit', parts?, expr? }) → modell (K = F_STYLE.K)
//   Lépték: 1 egység = 1 m, talp y = 0, az arc +Z. Anna ≈ 1,55 m (a konty tetejéig), Feri bácsi ≈ 1,65 m (a sapka pomponjáig).
//   A figura BAL keze +X, a jobb −X (ő a +Z felé néz).
//   pose: stand = áll, egyik keze integet (Anna a bal, Feri a jobb kezével) · water = előre dőlve locsol (kanna a jobb kézben; a kanna a kit `can` modellje, a mézsárga rózsa nélkül) ·
//         compost = előre dőlve vasvillával forgatja a komposztot (két kéz a nyélen; a villa hegye y = 0) · sit = ül (pad nélkül; a combok alja y = 0,45, a talp a földön), jobb kezében bögre, a bal a combján.
//   expr: 'smile' (alap, mosoly) | 'open' (nevet: nyitott száj). wave:false (csak stand) → mindkét kar lóg (a 2D-vel való összevetéshez).
//   Rózsaszín (Anna blúza): Mozgókönyv HX.pink (b #F5B4C7, l #FBD3DF, d #E593AE) – Kristóf jóváhagyta 2026-12-11; FIG.pink, egy helyen definiálva. Anna a komposztot nem forgatja: a pose:'compost' hibát dob.
  //   Láb: South Park-arány – a csípő–talp táv Annánál 0,38, Feri bácsinál 0,39 (a fejmagasság ≈ 0,8-szerese); a figurák ezért ≈ 1,38 és ≈ 1,42 m-esek.
  //   A szín mélyítése (mix a 0x000000-val) a pupillán, a nadrágon és a cipőn: az F-fény a sötét árnyalatokat felvilágosítja, ezért a nadrág/pupilla számértéke sötétebb a paletta tónusánál.
  //   parts:true → { body, head, armL, armR, legs, tool?, pivots:{ head, armL, armR, legs } }: a head / armL / armR / legs a SAJÁT pivotjához mérve (nyak, váll, csípő – a pivot a figura
//    koordinátájában, [x, y, z]); a body és a tool (kellék) a figura koordinátájában. Összeolvasztva (merge t:pivot) ugyanaz, mint a parts nélküli modell (ugyanannyi háromszög).
//    A játék a fejet a nyak pivotja körül billentheti (X), a kart a vállnál lendítheti (X: előre-hátra, Z: oldalra), a lábat a csípőnél.
//   A kellék a kézben van; mozgatott karnál a játék a toolt a kar pivotjára kötheti. Színek: csak paletta + mix; a 2D-s méz-sárga elemek (konty-pánt, cipő, gomb, sapkabojt, szegő) okkerek:
//   mix(orange, soil, 0,3). A bőr, a rózsaszín blúz és a haj a Mozgókönyv tónusait a paletta narancsából / pirosából / földjéből keveri.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-szomszed.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, ico, bake, up } = FM.shape, mix = (a, b, k) => F().mix(a, b, k), RAD = Math.PI / 180;
  const add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (a, k) => a.map(v => v * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
  const rotX = (p, c, d) => { const a = d * RAD, y = p[1] - c[1], z = p[2] - c[2]; return [p[0], c[1] + y * Math.cos(a) - z * Math.sin(a), c[2] + y * Math.sin(a) + z * Math.cos(a)]; };   // a +d előre dönt (+Y → +Z)
  const LIGHT = unit([-0.52, 0.71, 0.47]);   // a nap balról, elölről, fölülről (F_STYLE.LIGHT)
  const FIG = { pink:0xF5B4C7, pinkL:0xFBD3DF, pinkD:0xE593AE };   // rózsaszín – Mozgókönyv HX.pink, Kristóf jóváhagyta 2026-12-11 (a paletta nem tud rózsaszínt)
  const R = 0.245, A = R * Math.sqrt(3) / 2, ZF = 0.17, ZH = 0.02;   // fej: a hatszög körsugara, apothemája, az arclap z-je, a fej előretolása a testhez képest
  const DIM = {
    anna:{ dl:0.17, yh:1.18, hip:0.55, neck:0.95, sh:0.9, shx:0.205, l1:0.17, l2:0.16, top:{ y:0.955, w:0.18, d:0.1 }, bot:{ y:0.69, w:0.19, d:0.115 }, hem:{ y:0.47, w:0.26, d:0.15 } },
    feri:{ dl:0.23, yh:1.315, hip:0.62, neck:1.095, sh:1.04, shx:0.225, l1:0.18, l2:0.17, top:{ y:1.1, w:0.2, d:0.11 }, bot:{ y:0.66, w:0.21, d:0.12 }, hem:{ y:0.55, w:0.25, d:0.15 } },
  };
  const hexNorm = (x, y) => Math.max(Math.abs(x), Math.abs(x / 2 + 0.866 * y), Math.abs(-x / 2 + 0.866 * y)) / A, zs = (x, y) => ZF + 0.02 * (1 - hexNorm(x, y));   // az arclap (hatszög-gúla) magassága

  function neighbor(K, o){
    o = o || {}; if(o.who !== 'feri' && o.pose === 'compost') throw new Error('f-szomszed: Anna nem forgatja a komposztot – a pose:\'compost\' csak Feri bácsié (who:\'feri\')');
    const who = o.who === 'feri' ? 'feri' : 'anna', pose = ['water', 'compost', 'sit'].includes(o.pose) ? o.pose : 'stand', open = o.expr === 'open', D = DIM[who], P = pal(K, o), INK = F().INK, anna = who === 'anna';
    const skin = anna ? mix(P.orange, P.cream, 0.6) : mix(mix(P.orange, P.cream, 0.38), P.soil, 0.16), hair = mix(mix(P.soil, P.orange, 0.12), P.cream, 0.1), gray = mix(P.stone, P.graphite, 0.12), ink = mix(INK, 0x000000, 0.85);
    const rose = FIG.pink, okker = mix(P.orange, P.soil, 0.3), pants = mix(P.forest, 0x000000, 0.5), cheek = mix(skin, P.red, 0.42), mouthC = ink;
    const lower0 = mix(P.leaf, P.forest, 0.3), top = anna ? rose : lower0, lower = mix(P.leaf, P.forest, 0.3), shoe = anna ? okker : mix(P.forest, 0x000000, 0.7);
    const M = { body:K.model(), head:K.model(), armL:K.model(), armR:K.model(), legs:K.model(), tool:K.model() };
    const cfg = { stand:{ lean:0, tilt:0 }, water:{ lean:10, tilt:8 }, compost:{ lean:16, tilt:10 }, sit:{ lean:0, tilt:0 } }[pose], hipS = D.hip - D.dl, hipP = pose === 'sit' ? 0.505 : hipS, dy = hipP - D.hip;
    const Hs = [0, D.hip, 0], Ns = [0, D.neck, 0], Tb = p => { const q = rotX(p, Hs, cfg.lean); return [q[0], q[1] + dy, q[2]]; }, Tl = p => [p[0], p[1] + dy, p[2]], Th = p => Tb(rotX(p, Ns, cfg.tilt));
    const Hc = p => Th([p[0], p[1] + D.yh, p[2] + ZH]);
    // ---- színezés: a lapok normálja szerint három tónus (fény · alap · árnyék), kontúr és vetett árnyék nélkül ----
    const tone = c => c === FIG.pink ? [c, FIG.pinkD, mix(FIG.pinkD, INK, 0.18)] : [c, mix(c, INK, 0.12), mix(c, INK, 0.3)];   // az F-fény (lineáris szín + égi visszfény) kimossa a színeket: a tónus-lépcső egy fokkal sötétebbről indul, hogy a képen élénk maradjon
    function put(part, tris, c, tf, flat){
      const T = tf ? tris.map(t => t.map(tf)) : tris; if(flat){ M[part].add(T, { color:c }); return; }
      const B = [[], [], []], cs = tone(c); for(const t of T){ const s = dot(unit(cross(sub(t[1], t[0]), sub(t[2], t[0]))), LIGHT); B[s > 0.6 ? 0 : s < 0.2 ? 2 : 1].push(t); }
      B.forEach((b, i) => { if(b.length) M[part].add(b, { color:cs[i] }); });
    }
    const hp = (tris, c, flat) => put('head', tris, c, Hc, flat);
    const ring = (c, d, r) => { const u = unit(cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = cross(d, u), q = (a, b) => add(add(c, mul(u, a * r)), mul(v, b * r)); return [q(1, 1), q(-1, 1), q(-1, -1), q(1, -1)]; };
    const limb = (a, b, ra, rb) => { const d = unit(sub(b, a)); return K.hull([...ring(a, d, ra), ...ring(b, d, rb)]); };
    const hex = (r, z) => [0, 1, 2, 3, 4, 5].map(i => [r * Math.sin(i * Math.PI / 3), r * Math.cos(i * Math.PI / 3), z]);
    const hexPrism = (r, depth, c) => K.hull([...hex(r, c[2] - depth / 2), ...hex(r, c[2] + depth / 2)].map(p => [p[0] + c[0], p[1] + c[1], p[2]]));
    const disc = (r, t, x, y, z, tilt) => bake(K, bake(K, K.cylinder(r, r, t, 8), { r:[90, 0, 0] }), { r:tilt ? [-18, -14, 0] : [0, 0, 0], t:[x, y, z] });   // tilt: a lap a nap felé fordul (a szemfehérje így nem sötétedik szürkére)
    // ---- törzs: három függőleges sáv, a két szélső kissé hátradől (lapolt, lapos felületek) ----
    const XS = [-1, -1 / 3, 1 / 3, 1], lerp = (a, b, y) => { const k = (a.y - y) / (a.y - b.y); return { y, w:a.w + (b.w - a.w) * k, d:a.d + (b.d - a.d) * k }; };
    function block(part, tf, c, a, b, k, flat){ const ZFc = [1 - k, 1, 1, 1 - k];
      for(let i = 0; i < 3; i++){ const pts = []; for(const e of [a, b]) for(const j of [i, i + 1]) pts.push([XS[j] * e.w, e.y, ZFc[j] * e.d], [XS[j] * e.w, e.y, -e.d]); put(part, K.hull(pts), c, tf, flat); } }
    // ================= TEST =================
    const T = D.top, B = D.bot, Hm = D.hem;
    block('body', Tb, top, T, B, 0.2);
    if(anna){
      if(pose === 'sit'){ const wt = 0.7 + dy; put('body', K.hull([...[[-0.17, -0.105], [0.17, -0.105], [-0.17, 0.105], [0.17, 0.105]].map(([x, z]) => [x, wt, z]), ...[[-0.25, -0.15], [0.25, -0.15], [-0.25, 0.34], [0.25, 0.34]].map(([x, z]) => [x, 0.46, z])]), lower);
        put('body', K.hull([[-0.25, 0.46, 0.15], [0.25, 0.46, 0.15], [-0.25, 0.46, 0.34], [0.25, 0.46, 0.34], [-0.25, 0.4, 0.15], [0.25, 0.4, 0.15], [-0.25, 0.4, 0.345], [0.25, 0.4, 0.345]]), okker); }
      else { const t0 = { y:0.7, w:0.17, d:0.105 }; block('body', Tl, lower, t0, lerp(t0, Hm, 0.505), 0.2); block('body', Tl, okker, lerp(t0, Hm, 0.505), Hm, 0.2, true); }
      put('body', hexPrism(0.028, 0.014, [0.085, 0.8, 0.118]), okker, Tb, true);   // melltű (a 2D-s mézszínű gomb)
    } else {
      const fz = y => lerp(T, B, y).d + 0.006;   // a mellkas elülső síkja fölött 6 mm-rel
      put('body', K.hull([[-0.035, 1.07, fz(1.07)], [0.035, 1.07, fz(1.07)], [-0.035, 0.7, fz(0.7)], [0.035, 0.7, fz(0.7)], [-0.035, 1.07, 0.09], [0.035, 1.07, 0.09], [-0.035, 0.7, 0.09], [0.035, 0.7, 0.09]]), P.cream, Tb, true);   // kiskabát-betét
      for(const y of [0.95, 0.84, 0.73]) put('body', hexPrism(0.02, 0.014, [0, y, 0.112 + (1.1 - y) * 0.02]), okker, Tb, true);
      put('body', K.hull([[-0.14, 0.86, fz(0.86)], [-0.07, 0.86, fz(0.86)], [-0.14, 0.75, fz(0.75)], [-0.07, 0.75, fz(0.75)], [-0.14, 0.86, 0.09], [-0.07, 0.86, 0.09], [-0.14, 0.75, 0.09], [-0.07, 0.75, 0.09]]), mix(P.leaf, INK, 0.25), Tb, true);   // zseb
      if(pose === 'sit'){ const wt = 0.67 + dy; put('body', K.hull([...[[-0.2, -0.115], [0.2, -0.115], [-0.2, 0.115], [0.2, 0.115]].map(([x, z]) => [x, wt, z]), ...[[-0.25, -0.15], [0.25, -0.15], [-0.25, 0.34], [0.25, 0.34]].map(([x, z]) => [x, 0.46, z])]), lower);
        put('body', K.hull([[-0.25, 0.46, 0.15], [0.25, 0.46, 0.15], [-0.25, 0.46, 0.34], [0.25, 0.46, 0.34], [-0.25, 0.41, 0.15], [0.25, 0.41, 0.15], [-0.25, 0.41, 0.345], [0.25, 0.41, 0.345]]), okker); }
      else { const t0 = { y:0.7, w:0.21, d:0.12 }; block('body', Tl, lower, t0, lerp(t0, Hm, 0.585), 0.2); block('body', Tl, okker, lerp(t0, Hm, 0.585), Hm, 0.2, true); }
    }
    // ================= FEJ =================
    const headPts = [...hex(R, ZF), [0, 0, ZF + 0.02], ...hex(R * 0.8, -0.15)];
    hp(K.hull(headPts), skin);
    for(const s of [-1, 1]){ hp(K.box(0.04, 0.075, 0.045).map(t => t.map(p => [p[0] + s * 0.228, p[1] - 0.01, p[2] + 0.03])), skin);   // fül
      const e = [s * 0.098, 0.03]; hp(disc(0.074, 0.014, e[0], e[1], zs(...e) + 0.005, 1), P.white, true); hp(disc(0.044, 0.014, e[0] + s * 0.005, e[1] - 0.005, zs(...e) + 0.011, 1), ink, true); hp(disc(0.015, 0.014, e[0] - s * 0.009, e[1] + 0.014, zs(...e) + 0.017, 1), P.white, true);   // méhszem: fehér, sötét pupilla, csillanás
      const c = [s * 0.15, -0.075]; hp(disc(0.034, 0.01, c[0], c[1], zs(...c) + 0.002), cheek, true);   // pirospozsgás arc
      const by = anna ? 0.125 : 0.13; hp(limb([s * 0.135, by - s * 0 - 0.012, zs(0.135, by) + 0.01], [s * 0.05, by + 0.012, zs(0.05, by) + 0.01], anna ? 0.011 : 0.015, anna ? 0.011 : 0.015), anna ? ink : gray, true); }   // szemöldök: belül magasabban (barátságos)
    const my = anna ? -0.13 : -0.17;
    if(open){ const pts = [0, 30, 60, 90, 120, 150, 180].map(a => [Math.cos(a * RAD) * 0.058, my + 0.012 - Math.sin(a * RAD) * 0.05]); hp(K.extrude(pts, 0.012).map(t => t.map(p => [p[0], p[1], p[2] + zs(0, my) + 0.006])), mouthC, true);
      hp(K.extrude([[-0.03, my - 0.03], [0.03, my - 0.03], [0.022, my - 0.045], [-0.022, my - 0.045]], 0.012).map(t => t.map(p => [p[0], p[1], p[2] + zs(0, my) + 0.008])), rose, true); }
    else for(let k = 0; k < 5; k++){ const x0 = -0.06 + 0.024 * k, x1 = x0 + 0.024, y = x => my - 0.022 * (1 - (x / 0.06) ** 2); hp(limb([x0, y(x0), zs(x0, y(x0)) + 0.004], [x1, y(x1), zs(x1, y(x1)) + 0.004], 0.009, 0.009), mouthC, true); }   // mosoly
    if(anna){   // barna haj: homorú frufru-sor + a fej háta és teteje, a konty
      const fr = [[0, 1.16], [1.02, 0.56], [1.02, 0.16], [0.67, 0.67], [0.3, 0.46], [0, 0.73], [-0.35, 0.46], [-0.7, 0.67], [-1.02, 0.16], [-1.02, 0.56]].map(([x, y]) => [x * R * 0.92, y * R]);
      hp(K.extrude(fr, 0.07).map(t => t.map(p => [p[0], p[1], p[2] + 0.172])), hair);
      hp(K.hull([...[[-0.95, 0.05], [-0.95, 0.52], [0, 1.08], [0.95, 0.52], [0.95, 0.05]].map(([x, y]) => [x * R * 0.9, y * R, -0.22]), ...[[-0.95, 0.05], [-0.95, 0.52], [0, 1.08], [0.95, 0.52], [0.95, 0.05]].map(([x, y]) => [x * R * 0.9, y * R, 0.05])]), hair);
      hp(hexPrism(0.085, 0.13, [0, R + 0.04, -0.06]), hair); hp(K.hull([[-0.055, R - 0.03, -0.125], [0.055, R - 0.03, -0.125], [-0.055, R - 0.03, 0.005], [0.055, R - 0.03, 0.005], [-0.055, R + 0.0, -0.125], [0.055, R + 0.0, -0.125], [-0.055, R + 0.0, 0.005], [0.055, R + 0.0, 0.005]].map(p => [p[0] * 1.15, p[1], p[2] + (p[2] > -0.05 ? 0.006 : -0.006)])), okker, true);   // konty + a pántja
    } else {   // ősz bajusz, pajesz és a sötétzöld sapka
      for(const s of [-1, 1]){ hp(K.hull([[s * 0.2, 0.079, 0.1], [s * 0.262, -0.026, 0.1], [s * 0.2, -0.125, 0.1], [s * 0.185, -0.026, 0.1], [s * 0.2, 0.079, 0.0], [s * 0.262, -0.026, 0.0], [s * 0.2, -0.125, 0.0], [s * 0.185, -0.026, 0.0]]), gray);   // pajesz
        const m = [[0, -0.095], [s * 0.087, -0.074], [s * 0.131, -0.113], [s * 0.059, -0.142], [0, -0.126]]; hp(K.hull([...m.map(([x, y]) => [x, y, zs(x, y) - 0.012]), ...m.map(([x, y]) => [x, y, zs(x, y) + 0.034])]), gray); }   // bajusz
      const cp = pants, c0 = 0.165, ax = A + 0.03, outl = (k, z) => [[-ax * 0.3, R + 0.06], [ax * 0.3, R + 0.06], [ax * 0.78, R * 0.8], [ax, R * 0.45], [ax, c0], [-ax, c0], [-ax, R * 0.45], [-ax * 0.78, R * 0.8]].map(([x, y]) => [x * k, y * k + (1 - k) * 0.05, z]);
      hp(K.hull([...outl(1, 0.205), ...outl(0.84, -0.2)]), cp);
      hp(K.hull([[-ax - 0.004, c0 - 0.004, -0.225], [ax + 0.004, c0 - 0.004, -0.225], [-ax - 0.004, c0 + 0.03, -0.225], [ax + 0.004, c0 + 0.03, -0.225], [-ax - 0.004, c0 - 0.004, 0.21], [ax + 0.004, c0 - 0.004, 0.21], [-ax - 0.004, c0 + 0.03, 0.21], [ax + 0.004, c0 + 0.03, 0.21]]), pants, true);   // szegő
      hp(K.hull([[-0.185, c0 + 0.005, 0.2], [0.185, c0 + 0.005, 0.2], [-0.185, c0 - 0.02, 0.2], [0.185, c0 - 0.02, 0.2], [-0.165, c0 - 0.035, 0.31], [0.165, c0 - 0.035, 0.31], [-0.165, c0 - 0.052, 0.31], [0.165, c0 - 0.052, 0.31]]), pants, true);   // napellenző
      hp(ico(K, 0.02, 0).map(t => t.map(p => [p[0], p[1] + R + 0.075, p[2]])), okker);   // bojt
    }
    // ================= KAR (két csontos, a váll a pivot) =================
    const l1 = D.l1, l2 = D.l2, SW = { L:Tb([D.shx, D.sh, 0]), R:Tb([-D.shx, D.sh, 0]) };
    function arm(side, H, pole){
      const Sw = SW[side], part = 'arm' + side; let W = sub(H, mul(unit(sub(H, Sw)), 0.045)), d = sub(W, Sw), L = Math.hypot(...d); const mx = (l1 + l2) * 0.985; if(L > mx){ W = add(Sw, mul(d, mx / L)); d = sub(W, Sw); L = mx; }
      const u = unit(d), a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(l1 * l1 - a * a, 0)), n = unit(sub(pole, mul(u, dot(pole, u)))), E = add(add(Sw, mul(u, a)), mul(n, h));
      const f = unit(sub(W, E)), C = add(E, mul(sub(W, E), 0.78)), hand = add(W, mul(f, 0.045));
      put(part, ico(K, 0.058, 0).map(t => t.map(p => add(p, Sw))), top, null); put(part, limb(Sw, E, 0.052, 0.047), top); put(part, ico(K, 0.05, 0).map(t => t.map(p => add(p, E))), top, null);
      put(part, limb(E, C, 0.047, 0.043), top); put(part, limb(C, W, 0.047, 0.047), P.cream, null, true); put(part, limb(add(W, mul(f, 0.01)), add(W, mul(f, 0.085)), 0.05, 0.043), skin);
      return hand;
    }
    // ================= LÁB (a csípő a pivot) =================
    function leg(s, knee, ankle){
      const hip = [s * 0.075, hipP, 0], K1 = [s * knee[0], knee[1], knee[2]], A1 = [s * ankle[0], ankle[1], ankle[2]];
      put('legs', limb(hip, K1, 0.06, 0.052), pants, null, true); put('legs', ico(K, 0.052, 0).map(t => t.map(p => add(p, K1))), pants, null, true); put('legs', limb(K1, A1, 0.052, 0.046), pants, null, true);
      put('legs', K.box(0.105, 0.07, 0.18).map(t => t.map(p => [p[0] + A1[0], p[1] + 0.035, p[2] + A1[2] + 0.035])), shoe, null, true);
    }
    const stand = z => [0.075, D.hip, z];
    // ================= PÓZOK: kéz-célok, lábak, kellék =================
    const shoulder = (side) => SW[side], tool = [];
    let handL, handR;
    if(pose === 'stand'){
      const nw = o.wave === false, wv = anna ? 'L' : 'R', sg = wv === 'L' ? 1 : -1, other = wv === 'L' ? 'R' : 'L';
      arm(wv, nw ? [sg * 0.25, D.sh - 0.28 + dy, 0.04] : [sg * 0.4, D.sh + 0.22 + dy, 0.09], nw ? [sg * 0.3, 0, -1] : [sg * 0.6, -1, -0.3]); arm(other, [-sg * 0.25, D.sh - 0.28 + dy, 0.04], [-sg * 0.3, 0, -1]);
      for(const s of [-1, 1]) leg(s, [0.075, hipS / 2 + 0.03, 0.01], [0.075, 0.07, 0]);
    } else if(pose === 'water'){
      const G = [-0.12, 0.7 - D.dl, 0.26];
      handR = arm('R', G, [-0.4, -1, -0.3]); arm('L', [0.27, 0.62 - D.dl, 0.05], [0.4, 0, -1]);
      leg(-1, [0.075, hipS / 2 + 0.03, 0.01], [0.075, 0.07, -0.03]); leg(1, [0.075, hipS / 2 + 0.03, 0.05], [0.075, 0.07, 0.08]);
      const can = FM.can(K, o), spout = P.honey, metal = mix(P.stone, P.graphite, 0.5), c1 = K.model(), c2 = K.model();
      for(const [c, tr] of can.groups()) c1.add(tr, { color:c === spout ? metal : c, r:[0, -90, 0], s:[0.55, 0.55, 0.55] });
      c2.merge(c1, { r:[60, 0, 0] }); const grip = [0.233, 0.043]; M.tool.merge(c2, { t:[G[0], G[1] - grip[0], G[2] - grip[1]] });
    } else if(pose === 'compost'){
      const Bt = [0.1, 0.27, 0.62], Tt = [0.15, 0.98 - D.dl, 0.36], at = t => add(Bt, mul(sub(Tt, Bt), t)), dir = unit(sub(Tt, Bt));
      arm('L', add(at(0.8), [0.0, 0.02, 0]), [0.5, -1, -0.2]); arm('R', add(at(0.55), [0, 0, 0]), [-0.5, -1, -0.2]);
      leg(1, [0.1, 0.34, 0.1], [0.1, 0.07, 0.13]); leg(-1, [0.1, 0.34, -0.02], [0.1, 0.07, -0.07]);
      const wood = mix(P.wood, P.soil, 0.4), steel = mix(P.stone, P.graphite, 0.45);
      M.tool.add(limb(add(Bt, mul(dir, -0.02)), Tt, 0.02, 0.02), { color:wood });
      M.tool.add(K.hull([[-0.1, Bt[1] - 0.02, Bt[2] - 0.015], [0.1, Bt[1] - 0.02, Bt[2] - 0.015], [-0.1, Bt[1] + 0.02, Bt[2] + 0.015], [0.1, Bt[1] + 0.02, Bt[2] + 0.015]].flatMap(p => [p, [p[0], p[1], p[2] - 0.02]])), { color:steel });
      for(const x of [-0.085, 0, 0.085]){ const a = add(Bt, [x, -0.02, 0]), b = add(a, mul(dir, -(a[1] / dir[1]))); M.tool.add(limb(a, b, 0.014, 0.008), { color:steel }); }
    } else {
      const lap = [0.12, 0.6, 0.17], mug = [-0.12, 0.74, 0.24];
      handR = arm('R', mug, [-0.3, -1, -0.4]); arm('L', lap, [0.4, -1, -0.3]);
      for(const s of [-1, 1]) leg(s, [0.085, 0.505, 0.3], [0.085, 0.07, 0.34]);
      const mc = mix(P.red, P.cream, 0.45); M.tool.add(up(K, 0.05, 0.045, 0.09, 8).map(t => t.map(p => add(p, [mug[0] + 0.07, mug[1] - 0.04, mug[2]]))), { color:mc });
      M.tool.add(up(K, 0.042, 0.042, 0.006, 8).map(t => t.map(p => add(p, [mug[0] + 0.07, mug[1] + 0.047, mug[2]]))), { color:P.soil });
      M.tool.add(K.hull([[mug[0] - 0.005, mug[1] + 0.02, mug[2] - 0.008], [mug[0] + 0.02, mug[1] + 0.02, mug[2] - 0.008], [mug[0] - 0.005, mug[1] + 0.02, mug[2] + 0.008], [mug[0] + 0.02, mug[1] + 0.02, mug[2] + 0.008], [mug[0] - 0.005, mug[1] - 0.025, mug[2] - 0.008], [mug[0] + 0.02, mug[1] - 0.025, mug[2] - 0.008], [mug[0] - 0.005, mug[1] - 0.025, mug[2] + 0.008], [mug[0] + 0.02, mug[1] - 0.025, mug[2] + 0.008]]), { color:mc });
    }
    // ================= ÖSSZEÁLLÍTÁS =================
    const piv = { head:Tb([0, D.neck, 0]), armL:SW.L, armR:SW.R, legs:[0, hipP, 0] }, hasTool = pose !== 'stand';
    if(o.parts){ const sh = (m, p) => K.model().merge(m, { t:mul(p, -1) }), r = { body:M.body, head:sh(M.head, piv.head), armL:sh(M.armL, piv.armL), armR:sh(M.armR, piv.armR), legs:sh(M.legs, piv.legs) };
      if(hasTool) r.tool = M.tool; r.pivots = piv; return r; }
    const m = K.model(); for(const k of ['body', 'head', 'armL', 'armR', 'legs']) m.merge(M[k]); if(hasTool) m.merge(M.tool); return m;
  }

  Object.assign(FM, { neighbor });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
