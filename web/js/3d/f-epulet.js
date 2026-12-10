// ============================================================
//  F ÉPÜLETEK I. – szomszéd családi ház, panelház, kémény (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom épületei (docs/jatek-iranyelvek.md 4–4a., 7.). Lépték: a játék egysége (haz.json). Y fel, talp y = 0, az eleje +Z. Méz és kontúr nincs rajta.
//  neighbourHouse opts: w, d, h (a gerincig; a kémény ~0,7-tel fölé nyúlik), wall, roof ('#rrggbb', szám vagy színszerep; a palettához keveredik), roofType 'gable' | 'hip', pitch (fok, csak 'hip': a falmagasság a h-ból marad, a gerinc a lejtésből jön), ridge 'x' | 'z' (alapból a hosszabb oldal), seed.
//    Az alaprajz (a tető-szegéllyel) pontosan w × d; a fal 0,25-tel beljebb áll. A bejárat a +Z oldalon (nyeregtetőnél a gerinc X-irányú, ha w > d). Ablak: keret + üveg; a keretek és az üvegek egy-egy tömbbe gyűjtve.
//  panelBlock opts: w, d, h (a gépház tetejéig), seed. Ablaksáv emeletenként, függőleges panelhézagok, lépcsőház-sávok (szín + üvegsáv), erkélyek (csak elöl), peremfal, gépház.
//  chimney opts: h (a fedlapig; a füstcső +0,4) – tégla törzs, világos gyűrű, fedlap, füstcső.
//  Színek: fal = a megadott szín 30% krémmel · tető = a megadott szín + 25% föld + 12% tinta (mély) · üveg = víz + 62% tinta · tégla = piros–narancs + kő. Tónus (mért L*): lásd a jelentést / jatek-iranyelvek 13.
//  Elemszám = model.add hívások (az ablakok, panelhézagok és erkélyek színenként egy tömb): ház 11 (kontyolt) – 12 (nyereg), panelház 6, kémény 4. Betöltési sorrend: 3d/f-modellek.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-epulet.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, rng } = FM.shape;
  const mix = (a, b, k) => F().mix(a, b, k), deg = r => r * 180 / Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hex = (c, P, d) => { const v = c == null ? d : c; return typeof v === 'number' ? v : typeof v === 'string' && v[0] === '#' ? parseInt(v.slice(1), 16) : P[v] != null ? P[v] : d; };
  // gyűjtő: sok hasáb színenként egy elembe (n = a hasábok száma). box(szín, x0, x1, y0, y1, z0, z1) – tartományokkal
  function pile(K){ const g = new Map(), api = { n:0,
    box(c, x0, x1, y0, y1, z0, z1){ api.n++; if(!g.has(c)) g.set(c, []); g.get(c).push(...shift(K.box(x1 - x0, y1 - y0, z1 - z0), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); return api; },
    tris(c, t){ api.n++; if(!g.has(c)) g.set(c, []); g.get(c).push(...t); return api; },
    flush(m){ for(const [c, t] of g) m.add(t, { color:c }); return m; } }; return api; }
  const chimTones = P => ({ brick:mix(mix(P.red, P.orange, 0.3), P.stone, 0.2), cap:P.cream });

  // ================= KÉMÉNY =================
  // a kémény darabjai az m modellbe, a (x, y0, z) talpponttal; hs = a törzs magassága
  function chimneyInto(K, m, C, x, y0, z, hs){
    m.add(shift(K.box(0.9, hs, 0.9), x, y0 + hs / 2, z), { color:C.brick });
    m.add(shift(K.box(1.04, 0.14, 1.04), x, y0 + hs * 0.72, z), { color:C.cap });
    m.add(shift(K.box(1.26, 0.16, 1.26), x, y0 + hs + 0.08, z), { color:C.cap });
    m.add(shift(up(K, 0.2, 0.26, 0.4, 6), x, y0 + hs + 0.16, z), { color:C.cap });
  }
  function chimney(K, o){ o = o || {}; const m = K.model(); chimneyInto(K, m, chimTones(pal(K, o)), 0, 0, 0, Math.max(0.8, (o.h || 2.2) - 0.16)); return m; }

  // ================= SZOMSZÉD HÁZ =================
  // családi ház: lábazat, fal (nyeregtetőnél oromfallal egy darabból), tető (két lap vagy tömör kontyolt), kémény, ajtó lépcsővel és előtetővel, ablakok két sorban (ha a fal elég magas)
  function neighbourHouse(K, o){
    o = o || {}; const P = pal(K, o), INK = F().INK, R = rng(o.seed), w = o.w || 14, d = o.d || 17, h0 = o.h || 11, hip = o.roofType === 'hip', m = K.model(), p = pile(K);
    const ridgeX = o.ridge ? o.ridge === 'x' : w > d, S = ridgeX ? d : w, L = ridgeX ? w : d, a = S / 2 - 0.25, b = L / 2 - 0.25, t = 0.3;   // kanonikus keret: a gerinc a Z mentén, az eleje (bejárat) a ridgeX-nél +X
    const wall = mix(hex(o.wall, P, 0xE8DCC0), P.cream, 0.3), roof = mix(mix(hex(o.roof, P, 0x8F4A3A), P.soil, 0.25), INK, 0.12);
    const C = Object.assign({ wall, roof, plinth:mix(wall, INK, 0.3), trim:P.cream, pane:mix(P.water, INK, 0.62), door:mix(P.wood, P.trunk, 0.5) }, chimTones(P));
    const shut = o.shutters ? mix(hex(o.shutters === true ? null : o.shutters, P, 0x7E9A72), INK, 0.12) : null;   // zsalugáter (opts.shutters: true = zsálya, vagy hex)
    const wallH = clamp(h0 * 0.56, 3.2, h0 - 2.2), eaveY = wallH - 0.2; let tan = 0.6;
    const h = hip && o.pitch ? eaveY + Math.tan(o.pitch * Math.PI / 180) * (S / 2) : h0;   // opts.pitch (fok, csak kontyolt): a fal marad (h-ból), a tető a megadott lejtéssel emelkedik (Otthon F: 45°, 2026-12-10)
    if(hip) tan = (h - eaveY) / (S / 2); else for(let i = 0; i < 4; i++) tan = (h - t * Math.sqrt(1 + tan * tan) - wallH) / a;
    const th = Math.atan(tan), under = t * Math.sqrt(1 + tan * tan), rl = Math.max(0.3, L / 2 - S / 2);
    // fal és tető
    p.box(C.plinth, -a - 0.08, a + 0.08, 0, 0.55, -b - 0.08, b + 0.08);
    if(hip){
      m.add(K.box(2 * a, wallH, 2 * b), { color:wall, t:[0, wallH / 2, 0] });
      const E = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => [i * S / 2, eaveY, j * L / 2]);
      m.add(K.hull([...E, [0, h, -rl], [0, h, rl]]), { color:roof });
    } else {
      m.add(K.extrude([[-a, 0], [a, 0], [a, wallH], [0, h - under], [-a, wallH]], 2 * b), { color:wall });
      for(const s of [-1, 1]) m.add(K.box((S / 2) / Math.cos(th), t, L), { color:roof, r:[0, 0, -s * deg(th)], t:[s * (S / 4 - Math.sin(th) * t / 2), h - tan * S / 4 - Math.cos(th) * t / 2, 0] });
    }
    // nyílások: face = [tengely, előjel, sík], u = a fal menti hely, o = kifelé mért kinyúlás
    const FACE = { 'z+':['z', 1, b], 'z-':['z', -1, b], 'x+':['x', 1, a], 'x-':['x', -1, a] }, len = f => FACE[f][0] === 'z' ? 2 * a : 2 * b;
    const fb = (c, f, u0, u1, y0, y1, o0, o1) => { const [ax, s, pl] = FACE[f], q0 = s > 0 ? pl + o0 : -pl - o1, q1 = s > 0 ? pl + o1 : -pl - o0; return ax === 'z' ? p.box(c, u0, u1, y0, y1, q0, q1) : p.box(c, q0, q1, y0, y1, u0, u1); };
    const door = ridgeX ? 'x+' : 'z+', ud = (R() < 0.5 ? -1 : 1) * len(door) * 0.22, rows = wallH >= 5.6 ? 2 : 1;
    for(const f of Object.keys(FACE)){
      const n = clamp(Math.round(len(f) / 3.5), 1, 5);
      for(let r = 0; r < rows; r++) for(let i = 0; i < n; i++){
        const u = -len(f) / 2 + len(f) * (i + 0.5) / n, yc = 1.95 + r * 3.0, skip = R() < 0.12;
        if(skip || (f === door && r === 0 && Math.abs(u - ud) < 1.7)) continue;
        fb(C.trim, f, u - 0.8, u + 0.8, yc - 0.9, yc + 0.9, 0, 0.07); fb(C.pane, f, u - 0.58, u + 0.58, yc - 0.72, yc + 0.72, 0, 0.12);
        if(shut) for(const e of [-1, 1]) fb(shut, f, u + e * 0.84 - 0.27, u + e * 0.84 + 0.27, yc - 0.86, yc + 0.86, 0, 0.1);
      }
    }
    if(!hip && h - under - wallH > 2.2) for(const f of ridgeX ? ['x+', 'x-'] : ['z+', 'z-']){ const yc = wallH + (h - under - wallH) * 0.38; fb(C.trim, f, -0.65, 0.65, yc - 0.65, yc + 0.65, 0, 0.07); fb(C.pane, f, -0.45, 0.45, yc - 0.45, yc + 0.45, 0, 0.12); }   // padlásablak az oromfalon
    fb(C.trim, door, ud - 0.85, ud + 0.85, 0, 2.45, 0, 0.07); fb(C.door, door, ud - 0.6, ud + 0.6, 0, 2.2, 0, 0.12);
    fb(C.plinth, door, ud - 1.1, ud + 1.1, 0, 0.22, 0, 0.55); fb(C.roof, door, ud - 1.15, ud + 1.15, 2.62, 2.8, 0, 0.55);
    // kémény a gerinc mellett
    const cx = (R() < 0.5 ? -1 : 1) * S * 0.12, cz = clamp((R() - 0.5) * L * 0.4, -rl * 0.8, rl * 0.8), yb = h - tan * (Math.abs(cx) + 0.45) - 0.4;
    chimneyInto(K, m, C, cx, yb, cz, h + 0.14 - yb);
    p.flush(m);
    return ridgeX ? K.model().merge(m, { r:[0, -90, 0] }) : m;
  }

  // ================= PANELHÁZ =================
  // panelház: lábazat, test, emeletenként ablaksáv + panelhézagok, lépcsőház-sávok, erkélyek elöl, peremfal, gépház. A sávokból áll, nem egyedi ablakokból
  function panelBlock(K, o){
    o = o || {}; const P = pal(K, o), INK = F().INK, R = rng(o.seed), w = o.w || 52, d = o.d || 14, h = o.h || 22, m = K.model(), p = pile(K);
    const wall = mix(P.stone, P.graphite, 0.12), joint = mix(wall, INK, 0.3);
    const C = { wall, joint, roof:mix(P.graphite, INK, 0.3), pane:mix(P.water, INK, 0.62), plinth:mix(wall, INK, 0.45), stair:mix(P.leaf, P.stone, 0.45) };
    const mh = h > 12 ? 2.4 : 0, bodyH = h - mh, floors = Math.max(2, Math.round(bodyH / 3.1)), sh = bodyH / floors, nb = Math.max(3, Math.round(w / 3.25)), nSt = Math.max(1, Math.round(w / 18));
    const stairs = Array.from({ length:nSt }, (_, k) => -w / 2 + w * (k + 0.5) / nSt), inStair = (x, r) => stairs.some(s => Math.abs(x - s) < r), zf = d / 2;
    m.add(K.box(w, bodyH, d), { color:wall, t:[0, bodyH / 2, 0] }); p.box(C.plinth, -w / 2 - 0.1, w / 2 + 0.1, 0, 0.55, -zf - 0.1, zf + 0.1);
    const edges = [-w / 2 + 0.4]; for(const s of stairs) edges.push(s - 1.7, s + 1.7); edges.push(w / 2 - 0.4);   // ablaksáv-szakaszok a lépcsőházak között
    for(const sd of [1, -1]){
      const z0 = sd * zf, zo = (u, v) => sd > 0 ? [z0 + u, z0 + v] : [z0 - v, z0 - u];
      for(let f = 0; f < floors; f++) for(let k = 0; k < edges.length; k += 2){ const [q0, q1] = zo(0, 0.05); p.box(C.pane, edges[k], edges[k + 1], f * sh + 0.95, f * sh + 2.2, q0, q1); }
      for(let k = 1; k < nb; k++){ const x = -w / 2 + k * w / nb; if(inStair(x, 1.85)) continue; const [q0, q1] = zo(0, 0.08); p.box(C.joint, x - 0.07, x + 0.07, 0.85, (floors - 1) * sh + 2.2, q0, q1); }
      for(const s of stairs){ const [q0, q1] = zo(0, 0.22), [r0, r1] = zo(0, 0.3); p.box(C.stair, s - 1.5, s + 1.5, 0, bodyH, q0, q1); p.box(C.pane, s - 0.4, s + 0.4, 2.5, bodyH - 1, r0, r1); }
    }
    for(const s of stairs){ p.box(C.joint, s - 0.75, s + 0.75, 0, 2.2, zf, zf + 0.27); }                                  // lépcsőházi ajtó elöl
    const off = Math.floor(R() * 4);
    for(let k = 0; k < nb; k++){ const x = -w / 2 + (k + 0.5) * w / nb; if((k + off) % 4 !== 1 || inStair(x, 3.2)) continue; for(let f = 1; f < floors; f++) p.box(C.joint, x - 1.4, x + 1.4, f * sh, f * sh + 1.05, zf, zf + 1.05); }   // erkély
    for(const [x0, x1, z0, z1] of [[-w / 2, w / 2, zf - 0.3, zf], [-w / 2, w / 2, -zf, -zf + 0.3], [-w / 2, -w / 2 + 0.3, -zf, zf], [w / 2 - 0.3, w / 2, -zf, zf]]) p.box(C.roof, x0, x1, bodyH, bodyH + 0.7, z0, z1);
    if(mh){ const mx = (R() < 0.5 ? -1 : 1) * w * 0.28; p.box(C.joint, mx - 3.5, mx + 3.5, bodyH, h - 0.18, -2.5, 2.5); p.box(C.roof, mx - 3.7, mx + 3.7, h - 0.18, h, -2.7, 2.7); }
    return p.flush(m);
  }

  FM.epulet = { pile, hex, chimTones };   // a következő f-epulet2.js ezt használja
  Object.defineProperty(FM, 'epulet', { enumerable:false });
  Object.assign(FM, { chimney, neighbourHouse, panelBlock });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);
