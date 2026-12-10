// ============================================================
//  F ROVAR III. – SZITAKÖTŐK, NÁDSZÁL, HARMAT – az Állatnézegető második jelenete („Nádszál”). F stílus (Méz és olíva). Az F_MODELS-be kerülnek.
//  Előtte: 3d/f-rovar.js (a közös rovar-segédek: F_MODELS.shape.bug). Katalógus: 3d/katalogus-f-rovar.js.
//
//  Állapot: JAVASLAT – a forma és a szín valódi fotók alapján (Kristóf harmatos makrófotói + Commons-referenciák, forráslista: docs/f-rovar-referenciak.md).
//  A fotó hangulat, nem stílus: textúra és kontúr nincs (Mozgókönyv r23, r24). Az erezet, a szárnyjegy és a harmat MEGÉPÍTETT geometria.
//  LÉPTÉK: mint az f-rovar.js-ben (1 cm = 0,02 egység × s). A jelenetben minden lakó és növény ugyanazzal az s-sel épül (közös lépték).
//  darter(K, o) – sárga-narancs szitakötő (Sympetrum, kb. 3,8 cm): nagy, felül összeérő szem, zömök tor fekete vonalakkal, vékony narancs potroh, a szárny vízszintesen kiterítve, borostyán szárnytő.
//  damsel(K, o) – zöld rabló (Lestes / Chalcolestes, kb. 4,5 cm): két oldalt álló szem, fémzöld tor és potroh, krém gyűrűk, a szárny ülve félig nyitva (a rablók jellemző tartása).
//    Mindkettő RÉSZEK { body, wingL, wingR, foot }; a szárny a Z tengely körül csapkod. opts: s · dew (harmatcseppek a szárnyon és a szemen; alap: nincs).
//  reedStem(K, o) – nádszál (vagy száraz fűszár): csomós szár, 4 hosszú levél, bugás csúcs. opts: s · h (cm, alap 90) · dry (száraz, narancsbarna szár levél nélkül) · plume (buga, alap: igen, ha nem száraz) · dew.
//  F_MODELS.shape.bug.dew(m, K, pontok, r) – áttetsző harmatcseppek (a 'glass' szín az F anyagban áttetsző).
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-rovar.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM || !FM.shape.bug) throw new Error('f-rovar3.js: előbb a 3d/f-rovar.js töltődjön be');
  const { pal, rod, ico, rng } = FM.shape, { CM, ell, band, leg } = FM.shape.bug, mix = (a, b, k) => F().mix(a, b, k), INK = () => F().INK;
  const pack = (K, f) => { const t = K.model(); f(t); return [...t.groups().values()].flat(); };   // egy színű elemcsoport egy hálóba

  // harmat: 20 lapú, kissé lapított cseppek; pts = [[x, y, z, r?]]
  function dew(m, K, pts, r){ m.add(pack(K, t => pts.forEach(p => t.add(ico(K, p[3] || r, 0), { color:0xFFFFFF, s:[1, 0.8, 1], t:[p[0], p[1], p[2]] }))), { color:'glass:0' }); }
  Object.defineProperty(FM.shape.bug, 'dew', { value:dew });

  // ---- szárny: lap + erezet (néhány hosszanti ér és keresztér, vékony csíkként a lap fölött) + szárnyjegy (pterostigma) + opcionális szárnytő-folt ----
  //  poly: a szárny körvonala (x = kifelé 0…1, y = előre +), a szárny vízszintes; az erezet a lap felső oldalán (y fölött), a hívó forgatja a helyére
  function wingFlat(K, poly, len, c){
    const th = len * 0.01, lay = (P, col, z, k) => ({ tris:K.extrude(P.map(([x, y]) => [x * len, y * len]), th * (k || 1)).map(t => t.map(p => [p[0], p[1], p[2] + z])), col });   // z: a lap fölé emelve (a forgatás után felfelé)
    const out = [lay(poly, c.membrane, 0)];
    const ys = poly.map(p => p[1]), front = Math.max(...ys), back = Math.min(...ys);
    const strip = (x0, y0, x1, y1, w) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w; return [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]; };
    const veins = [];
    for(const k of [0.8, 0.42]) veins.push(strip(0.02, back + (front - back) * k, 0.97, back + (front - back) * (0.5 + (k - 0.5) * 0.4), 0.004));   // hosszanti erek a szárnyhegy felé összetartva
    for(let i = 1; i <= 4; i++){ const x = i / 5; veins.push(strip(x, back + (front - back) * 0.2, x + 0.02, front - (front - back) * 0.08, 0.0028)); }    // keresztér-sor (a sűrű rács jelzése)
    veins.forEach(v => out.push(lay(v, c.vein, th * 0.9, 0.6)));
    out.push(lay([[0.8, front - 0.02], [0.9, front - 0.025], [0.9, front - 0.075], [0.8, front - 0.07]], c.stigma, th * 1.1, 1.4));   // szárnyjegy az elülső él közelében
    if(c.base) out.push(lay([[0, front - 0.01], [0.14, front - 0.02], [0.12, back + 0.03], [0, back + 0.02]], c.base, th * 0.6, 0.8));   // borostyán szárnytő
    return out;
  }
  // a szárnyfél a modellbe: sd oldal, yaw fok (előre +), lift fok (felfelé), z eltolás
  function putWing(m, K, layers, sd, yaw, lift, z){ for(const { tris, col } of layers) m.add(tris, { color:col, s:[sd, 1, -1], r:[90, sd * -yaw, sd * lift], t:[0, 0, z] }); }

  const FORE_D = [[0, 0.04], [0.3, 0.08], [0.7, 0.09], [0.95, 0.07], [1, 0.03], [0.92, -0.02], [0.6, -0.05], [0.25, -0.06], [0.05, -0.03]];           // szitakötő elülső szárny (keskeny)
  const HIND_D = [[0, 0.03], [0.3, 0.07], [0.7, 0.08], [0.95, 0.06], [1, 0.02], [0.9, -0.04], [0.55, -0.1], [0.2, -0.17], [0.04, -0.12]];          // hátsó szárny (széles tő)
  const DAMSEL = [[0, 0.01], [0.15, 0.02], [0.5, 0.06], [0.9, 0.07], [1, 0.04], [0.95, 0.0], [0.6, -0.03], [0.2, -0.015], [0, -0.01]];             // rabló: nyeles, keskeny szárny

  // ---- közös test: fej + tor + 10 potrohszelvény + 6 láb; spec méretei cm-ben ----
  function dragonBody(K, body, q, sp, c, ground){
    const tR = q(sp.thorax), y0 = -tR * 0.85;
    ell(body, K, tR, tR * 1.05, tR * 1.25, c.thorax, [0, y0, 0], 1, [-18, 0, 0]);                                         // tor (hátradőlő)
    for(const [x, z] of sp.lines || []) body.add(K.extrude([[0, -tR], [tR * 0.08, -tR], [tR * 0.08, tR * 0.9], [0, tR * 0.9]], tR * 0.1), { color:c.line, r:[0, 90, -18], t:[x * tR, y0 + tR * 0.05, z * tR] });   // fekete oldalvonalak (megépítve)
    const hz = tR * 1.15, eR = q(sp.eye);
    ell(body, K, tR * 0.55, tR * 0.6, tR * 0.45, c.face, [0, y0 + tR * 0.05, hz + eR * 0.6], 0);                             // homlok, száj
    for(const sx of [-1, 1]) ell(body, K, eR, eR * 0.95, eR * 0.9, c.eye, [sx * eR * sp.eyeGap, y0 + tR * 0.3, hz + eR * 0.4]);   // összetett szem (szitakötőnél felül összeér, rablónál oldalt áll)
    if(c.eyeLow) for(const sx of [-1, 1]) ell(body, K, eR * 0.75, eR * 0.6, eR * 0.75, c.eyeLow, [sx * eR * sp.eyeGap * 1.05, y0 + tR * 0.05, hz + eR * 0.35], 0);   // a szem alsó, világosabb fele
    let z = -tR * 1.05; const yA = y0 + tR * 0.05;
    sp.segs.forEach(([len, r0, r1, col], i) => { const L = q(len); band(body, K, z, z - L, q(r0), q(r1), 1, c[col], yA); z -= L; });   // 10 potrohszelvény
    body.add(K.cylinder(q(0.02), 0, q(0.16), 7), { color:c.line, r:[-90, 0, 0], t:[0, yA, z - q(0.06)] });                     // potrohvégi függelék
    for(const [zz, back, reach] of [[0.75, 1.3, 1.1], [0.2, 0.3, 1.3], [-0.35, -0.9, 1.4]]) for(const sx of [-1, 1])            // a lábak előre fordulnak: a szitakötő a lábával kapaszkodik
      leg(body, K, [sx * tR * 0.35, y0 - tR * 0.75, zz * tR], sx, reach * tR * 0.8, back * tR, ground, tR * 0.07, c.leg);
    return { tR, y0, hz, eR, tail:z };
  }

  function darter(K, o){
    o = o || {}; const P = pal(K, o), ink = INK(), s = (o.s || 1) * CM, q = v => v * s, body = K.model(), wingL = K.model(), wingR = K.model();
    const ochre = mix(P.honey, P.wood, 0.55), amber = mix(P.orange, P.wood, 0.4), black = mix(P.graphite, 0x1E1B26, 0.7);
    const c = { thorax:ochre, line:black, face:ochre, eye:mix(P.red, P.trunk, 0.35), eyeLow:mix(P.stone, P.graphite, 0.45), leg:black, amber, dark:black };   // a szem felül vörösbarna, alul szürkésbarna   // legfeljebb 8 szín: a homlok a tor színe, a sötét szelvény a vonalaké
    const sp = { thorax:0.32, eye:0.26, eyeGap:0.62, lines:[[0.98, 0.2], [-0.98, 0.2], [0.95, -0.35], [-0.95, -0.35]],
      segs:[[0.22, 0.17, 0.2, 'amber'], [0.22, 0.2, 0.15, 'amber'], [0.26, 0.15, 0.12, 'amber'], [0.27, 0.12, 0.12, 'amber'], [0.27, 0.12, 0.12, 'amber'], [0.26, 0.12, 0.12, 'amber'], [0.25, 0.12, 0.12, 'amber'], [0.22, 0.12, 0.11, 'dark'], [0.18, 0.11, 0.1, 'dark'], [0.12, 0.1, 0.07, 'amber']] };
    const ground = -q(sp.thorax) * 1.95, g = dragonBody(K, body, q, sp, c, ground);
    const wc = { membrane:'glass:1', vein:mix(P.trunk, P.stone, 0.45), stigma:black, base:amber }, wl = q(2.9);   // halvány erezet (a hártya legyen a fő), sötét-sárgásbarna szárnyjegy
    const fore = wingFlat(K, FORE_D, wl, wc), hind = wingFlat(K, HIND_D, wl * 0.95, wc);
    for(const [m, sd] of [[wingL, 1], [wingR, -1]]){ putWing(m, K, fore, sd, 12, 4, g.tR * 0.35); putWing(m, K, hind, sd, -12, 4, -g.tR * 0.45); }   // nyugalomban vízszintesen kiterítve, kissé előre-hátra
    if(o.dew){ const R = rng(7); for(const [m, sd] of [[wingL, 1], [wingR, -1]]) dew(m, K, Array.from({ length:5 }, (_, i) => [sd * wl * (0.2 + i * 0.15), wl * 0.012, (i % 2 ? 0.35 : -0.45) * g.tR + (R() - 0.5) * wl * 0.08, q(0.035 + R() * 0.03)]), q(0.04));
      dew(body, K, [[g.eR * 0.5, g.y0 + g.tR * 0.3 + g.eR * 0.9, g.hz + g.eR * 0.5], [-g.eR * 0.3, g.y0 + g.tR * 0.3 + g.eR * 0.85, g.hz + g.eR * 0.2], [g.eR * 0.9, g.y0 + g.tR * 0.4, g.hz + g.eR * 0.9]], q(0.05)); }
    return { body, wingL, wingR, foot:ground };
  }

  function damsel(K, o){
    o = o || {}; const P = pal(K, o), ink = INK(), s = (o.s || 1) * CM, q = v => v * s, body = K.model(), wingL = K.model(), wingR = K.model();
    const green = mix(mix(P.leaf, 0x2E8C74, 0.55), P.honey, 0.12);   // a fémes zöld tompított kékes zöld (JAVASLAT)
    const stripe = mix(P.leafLight, P.cream, 0.35), straw = mix(P.wood, P.cream, 0.3);
    const c = { thorax:green, line:stripe, face:stripe, eye:mix(P.leaf, P.trunk, 0.5), leg:straw, green, pale:mix(green, 0x1E1B26, 0.6) };   // legfeljebb 8 szín: a homlok a csík, a láb a szárnyjegy színe   // oldalt sárgászöld csík, a szelvényhatár sötét gyűrű, barnászöld szem
    const sp = { thorax:0.18, eye:0.12, eyeGap:1.9, lines:[[0.98, 0.1], [-0.98, 0.1]],
      segs:[[0.2, 0.08, 0.08, 'green'], [0.3, 0.075, 0.07, 'green'], [0.06, 0.07, 0.07, 'pale'], [0.42, 0.065, 0.06, 'green'], [0.06, 0.06, 0.06, 'pale'], [0.42, 0.06, 0.06, 'green'], [0.06, 0.06, 0.06, 'pale'], [0.42, 0.06, 0.065, 'green'], [0.3, 0.065, 0.07, 'green'], [0.12, 0.07, 0.04, 'pale']] };
    const ground = -q(sp.thorax) * 2.1, g = dragonBody(K, body, q, sp, c, ground);
    const wc = { membrane:'glass:1', vein:mix(P.trunk, P.stone, 0.45), stigma:straw }, wl = q(2.3);
    const fore = wingFlat(K, DAMSEL, wl, wc), hind = wingFlat(K, DAMSEL, wl * 0.96, wc);
    for(const [m, sd] of [[wingL, 1], [wingR, -1]]){ putWing(m, K, fore, sd, -40, 22, g.tR * 0.1); putWing(m, K, hind, sd, -50, 20, -g.tR * 0.5); }   // ülve félig nyitva, hátrafelé, kissé megemelve
    if(o.dew){ const R = rng(3); for(const [m, sd] of [[wingL, 1], [wingR, -1]]) dew(m, K, Array.from({ length:5 }, (_, i) => [sd * wl * (0.25 + i * 0.13) * 0.75, wl * 0.2 * (0.25 + i * 0.13), -wl * (0.25 + i * 0.13) * 0.62 + (R() - 0.5) * q(0.08), q(0.03 + R() * 0.025)]), q(0.035));
      dew(body, K, [[0, g.y0 + g.tR * 0.9, -g.tR * 0.2], [g.eR * 1.9, g.y0 + g.tR * 0.3 + g.eR * 0.85, g.hz + g.eR * 0.4], [0, g.y0 + g.tR * 0.1, -g.tR * 4]], q(0.045)); }
    return { body, wingL, wingR, foot:ground };
  }

  // ---------------- NÁDSZÁL / SZÁRAZ FŰSZÁR ----------------
  function reedStem(K, o){
    o = o || {}; const P = pal(K, o), s = (o.s || 1) * CM, q = v => v * s, h = q(o.h || 90), dry = !!o.dry, R = rng(o.seed || 5), m = K.model();
    const stem = dry ? mix(P.orange, P.trunk, 0.45) : mix(P.leaf, P.stone, 0.25), leaf = mix(P.leaf, P.forest, 0.45), r = q(dry ? 0.35 : 0.6);
    m.add(K.cylinder(r * 0.7, r, h, 6), { color:stem, t:[0, h / 2, 0], r:[0, 0, dry ? 3 : 1.5] });                            // a szár (enyhén dől)
    m.add(pack(K, t => [0.22, 0.45, 0.66].forEach(k => t.add(K.cylinder(r * 1.25, r * 1.25, r * 0.9, 6), { t:[h * 0.026 * k * (dry ? 2 : 1), h * k, 0] }))), { color:mix(stem, P.trunk, 0.25) });   // szárcsomók
    if(!dry) m.add(pack(K, t => [0.2, 0.42, 0.62, 0.8].forEach((k, i) => { const L = q(26 + R() * 10), a = i * 2.2;            // hosszú, szalagszerű levelek a csomókból
      t.add(K.extrude([[0, -r * 1.4], [L * 0.4, -r * 1.8], [L, 0], [L * 0.4, r * 1.8], [0, r * 1.4]], q(0.08)), { r:[90, a * 57.3, 35 + R() * 20], t:[0, h * k, 0] }); })), { color:leaf });
    if(o.plume != null ? o.plume : !dry) m.add(pack(K, t => { t.add(K.cylinder(r * 0.4, r * 0.6, q(18), 5), { t:[0, h + q(9), 0] });   // buga: főtengely + 9 lehajló, tollas ág (megnyúlt tömb)
      for(let i = 0; i < 9; i++){ const a = i * 2.4, k = i / 9, L = q(9 - k * 4);
        t.add(ico(K, 1, 0), { s:[L * 0.16, L * 0.55, L * 0.16], r:[50 * Math.cos(a), 0, 50 * Math.sin(a)], t:[Math.sin(a) * L * 0.35, h + q(4 + k * 13) - L * 0.15, -Math.cos(a) * L * 0.35] }); } }), { color:mix(P.trunk, 0x8C6A8E, 0.45) });
    if(o.dew) dew(m, K, Array.from({ length:8 }, (_, i) => [r * (i % 2 ? 1.1 : -1.1), h * (0.5 + i * 0.06), r * (i % 3 - 1) * 0.6, q(0.12 + R() * 0.1)]), q(0.15));
    return m;
  }

  Object.assign(FM, { darter, damsel, reedStem });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
