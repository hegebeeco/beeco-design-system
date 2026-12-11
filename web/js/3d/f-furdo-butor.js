// ============================================================
//  F FÜRDŐ – BÚTOR – kád, zuhanyzó, WC (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom fürdője (docs/jatek-iranyelvek.md 4a.). A kerámia törtfehér, a csaptelep fém-szürke, a víz tompított; méz nincs rajta.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z, a hátuk −Z (a fal oldala). Lépték: 1 egység ≈ 0,5 m.
//  bathtub 3 × 1,3 × 1 (X × Z × Y; a játékban face:'e' → ry = 90°; a haz.json-ban w 1,3 × d 3) · shower 1,2 × 1,3 × 3,75 (zuhanytálca h 0,15; a haz.json-ban nincs face: a fal a +Z oldalon van → ry = 180°)
//  · toilet 0,6 × 1,05 × 1,3 (a tartály teteje y = 1,3; a játékban face:'s' → ry = 180°).
//  bathtub opts: water 0…1 (vízszint: 1 = teli kád, a víz a pereme alatt áll; 0 = üres, a lefolyó látszik). Elemszám 9.
//  shower opts: head 'normal' (nagy lapos fej) | 'saving' (kisebb fej zöld légbeszívó gyűrűvel és hét sötét lyukkal) · running (vízsugarak: a normál vastag és ritka, a takarékos vékony és sűrű). Az üvegfal áttetsző ('glass:1'): elöl és az +X oldalon; a −X oldal nyitott.
//    Elemszám: normál 11 (futva 17), takarékos 13 (futva 21).
//  toilet opts: cistern 'old' (egy nagy gomb; a tartály alól víz csöpög, a padlón tócsa) | 'dual' (két gomb: nagy grafit és kisebb zöld). Elemszám: old 9, dual 8. A szivárgó tócsa miatt az old változat X-ben −0,31 … 0,51 között nyúlik.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-furdo-butor.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, rod, ico } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k), cl = v => Math.max(0, Math.min(1, +v || 0));
  const cer = P => mix(P.white, P.cream, 0.3), shade = P => mix(cer(P), P.graphite, 0.13), steel = P => mix(P.graphite, P.cream, 0.4), dark = P => mix(P.graphite, F().INK, 0.3), wat = P => mix(P.water, P.cream, 0.1), deep = P => mix(P.water, P.graphite, 0.3);

  // ================= KÁD =================
  // fürdőkád (3 × 1,3 × 1): sötét lábazat, négy falú kerámia test, a belső fenék, a víz (opts.water), a lefolyó, a csaptelep a hátsó peremen a jobb végén (két kar, kiöntő). A perem y = 1.
  function bathtub(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), W = 3, D = 1.3, z = D / 2, lv = cl(o.water), st = steel(P), x = 1.0;
    m.add(slab(K, W - 0.2, 0.06, D - 0.2), { color:dark(P) });
    m.add([shift(block(K, W, 0.94, 0.16, 0.04), 0, 0.06, z - 0.08), shift(block(K, W, 0.94, 0.16, 0.04), 0, 0.06, -z + 0.08), shift(block(K, 0.2, 0.94, D, 0.04), -W / 2 + 0.1, 0.06, 0), shift(block(K, 0.2, 0.94, D, 0.04), W / 2 - 0.1, 0.06, 0)].flat(), { color:cer(P) });
    m.add(slab(K, W - 0.4, 0.14, D - 0.32), { color:shade(P), t:[0, 0.06, 0] });
    m.add(up(K, 0.1, 0.1, 0.012, 8), { color:dark(P), t:[-1.0, 0.2, 0] });
    if(lv > 0.02) m.add(slab(K, W - 0.42, 0.58 * lv, D - 0.34), { color:wat(P), t:[0, 0.2, 0] });
    rod(m, K, [x, 1.0, -0.57], [x, 1.3, -0.57], 0.06, 8, st);
    rod(m, K, [x, 1.28, -0.57], [x, 1.28, -0.28], 0.045, 8, st); rod(m, K, [x, 1.28, -0.28], [x, 1.14, -0.28], 0.045, 8, st);
    m.add([-0.25, 0.25].map(d => shift(up(K, 0.05, 0.05, 0.1, 8), x + d, 1.0, -0.57)).flat(), { color:st });
    return m;
  }

  // ================= ZUHANYZÓ =================
  // zuhanytálca (1,2 × 1,3 × 0,15) lefolyóval, elöl és jobbra áttetsző üvegfal grafit kerettel és fogantyúval, a hátsó fal mellett a függőleges cső, a kar és a zuhanyfej (40°-kal előre-lefelé dől).
  // head: 'normal' = nagy lapos korong világos lappal · 'saving' = kisebb korong, mögötte zöld gyűrű, a lapján hét sötét lyuk. running: vízsugarak a fej lapjától a tálcáig + víztükör a tálcán.
  function shower(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), W = 1.2, D = 1.3, H = 3.6, eco = o.head === 'saving', st = steel(P), fr = dark(P), hy = 3.4, hz = -0.2, r = eco ? 0.15 : 0.25;
    m.add(block(K, W, 0.15, D, 0.04), { color:cer(P) });
    m.add(up(K, 0.1, 0.1, 0.012, 8), { color:fr, t:[0, 0.15, 0.05] });
    m.add([shift(slab(K, W, H, 0.03), 0, 0.15, D / 2 - 0.03), shift(slab(K, 0.03, H, D), W / 2 - 0.03, 0.15, 0)].flat(), { color:'glass:1' });
    m.add([shift(slab(K, 0.06, H + 0.05, 0.06), W / 2 - 0.03, 0.15, D / 2 - 0.03), shift(slab(K, 0.06, H + 0.05, 0.06), -W / 2 + 0.03, 0.15, D / 2 - 0.03), shift(slab(K, W, 0.05, 0.06), 0, H + 0.15, D / 2 - 0.03), shift(slab(K, 0.06, 0.05, D), W / 2 - 0.03, H + 0.15, 0)].flat(), { color:fr });
    rod(m, K, [-0.36, 1.5, D / 2 + 0.03], [-0.36, 2.4, D / 2 + 0.03], 0.025, 6, st);
    rod(m, K, [0, 0.6, -D / 2 + 0.06], [0, 3.5, -D / 2 + 0.06], 0.03, 6, st); rod(m, K, [0, 3.5, -D / 2 + 0.06], [0, hy + 0.03, hz - 0.03], 0.03, 6, st);
    const hd = K.model();
    if(eco){ hd.add(K.cylinder(r + 0.03, r + 0.03, 0.04, 8), { color:P.leaf, t:[0, 0.03, 0] }); hd.add(K.cylinder(r, r, 0.05, 8), { color:st, t:[0, -0.01, 0] });
      hd.add([[0, 0], ...[0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3) * 0.085, Math.sin(i * Math.PI / 3) * 0.085])].map(([a, b]) => shift(K.cylinder(0.022, 0.022, 0.02, 6), a, -0.035, b)).flat(), { color:fr }); }
    else { hd.add(K.cylinder(r, r, 0.06, 8), { color:st }); hd.add(K.cylinder(r * 0.78, r * 0.78, 0.02, 8), { color:mix(st, P.cream, 0.5), t:[0, -0.03, 0] }); }
    m.merge(hd, { r:[-40, 0, 0], t:[0, hy, hz] });
    if(o.running){
      const xs = eco ? [-0.09, -0.06, -0.03, 0, 0.03, 0.06, 0.09] : [-0.14, -0.07, 0, 0.07, 0.14], sp = eco ? 0.28 : 0.46, a = xs.length - 1;
      xs.forEach((x, i) => rod(m, K, [x, hy - 0.06, hz + 0.05], [(i / a - 0.5) * sp, 0.18, 0.2 + (i % 2) * 0.08], eco ? 0.011 : 0.026, 5, wat(P)));
      m.add(up(K, 0.42, 0.42, 0.014, 8), { color:wat(P), t:[0, 0.15, 0.2] });
    }
    return m;
  }

  // ================= WC =================
  // WC (0,6 × 1,05 × 1,3): lábazat, tál, ülőgyűrű nyitott, vizes üreggel, a falhoz álló tartály fedéllel. A tartály teteje y = 1,3.
  // cistern: 'old' = egy nagy kerek gomb, a tartály jobb oldalán három csepp hullik, a padlón tócsa (a szivárgás jelzése) · 'dual' = két gomb: nagy grafit (teljes öblítés) és kisebb zöld (takarékos).
  // o.parts (csak a rig használja, f-mozgo.js): { body, door, pivots } – a tartály fedele a gombokkal külön, a hátsó élén (pivots.door, X körül forgasd, felfelé negatív).
  function toilet(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), old = o.cistern !== 'dual', c = cer(P), st = steel(P), gr = dark(P), dp = [0, 1.26, -0.545], lid = o.parts ? K.model() : m, ld = o.parts ? dp : [0, 0, 0];
    m.add(block(K, 0.36, 0.5, 0.5, 0.05), { color:c, t:[0, 0, -0.1] });
    m.add(block(K, 0.56, 0.32, 0.8, 0.08), { color:c, t:[0, 0.42, 0.1] });
    m.add(block(K, 0.58, 0.06, 0.84, 0.06), { color:shade(P), t:[0, 0.74, 0.1] });
    m.add(slab(K, 0.34, 0.012, 0.5), { color:deep(P), t:[0, 0.8, 0.14] });
    m.add(block(K, 0.58, 0.58, 0.28, 0.04), { color:c, t:[0, 0.62, -0.385] });
    lid.add(block(K, 0.62, 0.06, 0.32, 0.03), { color:shade(P), t:[0 - ld[0], 1.2 - ld[1], -0.385 - ld[2]] });
    if(old){
      lid.add(up(K, 0.075, 0.075, 0.04, 8), { color:st, t:[0 - ld[0], 1.26 - ld[1], -0.385 - ld[2]] });
      m.add([0.56, 0.38, 0.22].map(y => shift(ico(K, 0.045, 0).map(t => t.map(p => [p[0] * 0.8, p[1] * 1.3, p[2] * 0.8])), 0.33, y, -0.385)).flat(), { color:wat(P) });
      m.add(up(K, 0.14, 0.14, 0.012, 8), { color:wat(P), t:[0.37, 0, -0.385] });
    } else {
      lid.add(slab(K, 0.2, 0.04, 0.14), { color:gr, t:[-0.11 - ld[0], 1.26 - ld[1], -0.385 - ld[2]] });
      lid.add(slab(K, 0.12, 0.04, 0.14), { color:P.leaf, t:[0.15 - ld[0], 1.26 - ld[1], -0.385 - ld[2]] });
    }
    if(o.parts) return { body:m, door:lid, pivots:{ door:dp } };
    return m;
  }

  Object.assign(FM, { bathtub, shower, toilet });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
