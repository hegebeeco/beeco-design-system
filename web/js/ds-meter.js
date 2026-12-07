// ============================================================
//  beeco design system — JÁTÉK-MÉRŐ 1.0: ugyanúgy mérhető minden játék design-system megfelelése és teljesítménye.
//  Két rész, egy fájlban:
//   · TISZTA rész (böngésző nélkül is fut, a tests/check-meter.js ezt próbálja ki): BUDGET, stats, checks, verdict, dsScore, compact, deviceInfo.
//   · BÖNGÉSZŐS rész: watch (Three.js renderer), mark, run (képkocka-mérés), audit (DS-megfelelés a lapon), panel (?meter=1).
//  A mérő SOHA nem hív hálózatot és nem kezel tokent: az eredmény az eszközön marad – megjelenik, vágólapra másolható,
//  megosztható (navigator.share), vagy QR-kód lesz belőle (js/qr.js; a QR-könyvtárat csak a „QR” gomb tölti be, a qr.js, nem a mérő).
//  Betöltés: ds.js → (qr.js) → ds-meter.js. Módszertan: docs/jatek-meres.md · Mérőlap: web/meres.html · Webes mérés: tools/game-audit.js
//  A pontszám képlete (egyszerű, a docs/jatek-meres.md 2. fejezetében is leírva):
//    Teljesítmény = 100 − büntetések (képkocka/s, p95, hosszú képkockák, betöltés, letöltés), 0–100-ra vágva
//    DS megfelelés = 100 − szabályonként büntetés: „hiba” 5 pont/db (legfeljebb 20), „figyelmeztetés” 2 pont/db (legfeljebb 8)
// ============================================================
(function(root){
  'use strict';

  // ---------- 1. KERET: minden küszöb forrással (szabály = már leírt szabály · JAVASLAT = jóváhagyásra vár) ----------
  const deepFreeze = (o) => { Object.values(o).forEach(v => { if(v && typeof v === 'object') deepFreeze(v); }); return Object.freeze(o); };
  const BUDGET = deepFreeze({
    fps:{ fail:40, good:50 },                 // medián képkocka/s: 40 alatt a minőség visszavesz (szabály); 50 felett jó (JAVASLAT)
    p95Ms:33,                                 // a 95. percentilis képkocka-idő, ms (JAVASLAT)
    longFrameMs:50, longShare:0.01,           // hosszú képkocka: > 50 ms; az arányuk legfeljebb 1% (JAVASLAT)
    minTextPx:12, tapPx:44, tapPxLarge:52, narrowestPx:375, maxDpr:2,   // játékfelület-szabályok (szabály)
    objectTris:{ min:8, max:2000 }, sampleSceneTris:8000,                // F stílus háromszög-keret (szabály) – tájékoztató: a mérő nem ítél belőle, a tárgyakat a tests/check-3d.js ellenőrzi
    loadMs:4000, downloadKB:3000,             // betöltés és letöltés – ideiglenes (JAVASLAT)
    sceneTris:null, drawCalls:null,           // HIÁNYZIK: az első telefonos mérés adja meg
    sources:{
      fpsFail:{ kind:'szabály', ref:'docs/jatek-iranyelvek.md 9.: „40 képkocka alatt a minőség automatikusan visszavesz” (a szabály a visszavételről szól; hogy ez a mérésben bukás, az ebből levezetett JAVASLAT)' },
      fpsGood:{ kind:'JAVASLAT', ref:'JAVASLAT – jóváhagyásra vár (50 felett jó, 40–50 elfogadható)' },
      p95:{ kind:'JAVASLAT', ref:'JAVASLAT – jóváhagyásra vár (33 ms ≈ 30 képkocka/s a lassú képkockákon)' },
      longShare:{ kind:'JAVASLAT', ref:'JAVASLAT – jóváhagyásra vár (50 ms felett hosszú; legfeljebb 1%)' },
      minText:{ kind:'szabály', ref:'docs/jatek-iranyelvek.md 9. (5. pont): a legkisebb betű 12 képpont' },
      tap:{ kind:'szabály', ref:'docs/jatek-iranyelvek.md 9. (7. pont): legalább 44 képpont; nagy érintőkijelzőn 52 (a mérő az 52-t nem ellenőrzi)' },
      narrowest:{ kind:'szabály', ref:'docs/jatek-iranyelvek.md 9. (10. pont): a legkeskenyebb próbaképernyő 375 képpont' },
      dpr:{ kind:'szabály', ref:'docs/jatek-iranyelvek.md 9.: a képpontsűrűség felső határa 2' },
      objectTris:{ kind:'szabály', ref:'web/js/3d/f-stilus.js F_STYLE.RULES.tris: tárgyanként 8–2000' },
      sampleSceneTris:{ kind:'szabály', ref:'web/js/3d/f-stilus.js F_STYLE.RULES.tris.sceneMax: a minta-jelenet legfeljebb 8000' },
      loadMs:{ kind:'JAVASLAT', ref:'JAVASLAT – ideiglenes, jóváhagyásra vár' },
      downloadKB:{ kind:'JAVASLAT', ref:'JAVASLAT – ideiglenes, jóváhagyásra vár' },
      sceneTris:{ kind:'HIÁNYZIK', ref:'HIÁNYZIK: az első telefonos mérés adja meg' },
      drawCalls:{ kind:'HIÁNYZIK', ref:'HIÁNYZIK: az első telefonos mérés adja meg' },
    },
  });

  // ---------- 2. TISZTA SZÁMOLÁS ----------
  const r1 = (x) => Math.round(x * 10) / 10;
  const med = (a) => { if(!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  // nearest-rank percentilis: a rendezett lista ceil(p·n)-edik eleme
  const pct = (a, p) => { if(!a.length) return null; const s = a.slice().sort((x, y) => x - y); return s[Math.max(0, Math.ceil(p * s.length) - 1)]; };

  // képkocka-idők (ms) → { fps (medián), low (fps a 95. percentilis képkocka-időnél), p95 (ms), long (> 50 ms db), longShare, frames, seconds }
  function stats(frameDeltasMs){
    const d = (frameDeltasMs || []).map(Number).filter(x => isFinite(x) && x > 0), n = d.length;
    if(!n) return { fps:null, low:null, p95:null, long:0, longShare:0, frames:0, seconds:0 };
    const m = med(d), p = pct(d, 0.95), long = d.filter(x => x > BUDGET.longFrameMs).length;
    return { fps:r1(1000 / m), low:r1(1000 / p), p95:r1(p), long, longShare:Math.round(long / n * 10000) / 10000, frames:n, seconds:r1(d.reduce((a, b) => a + b, 0) / 1000) };
  }

  // Teljesítmény-ellenőrzések: [{ id, label, value, limit, cmp:'>='|'<=', unit, pass:true|false|null, level, source }]
  // pass === null → nincs küszöb (csak jelentjük). opts.headless: szoftveres GL – a képkocka-alapú hiba csak figyelmeztetés (nem telefonszám).
  function checks(result, opts){
    const o = opts || {}, B = BUDGET, f = (result && result.frame) || null, out = [];
    const add = (id, label, value, limit, cmp, unit, level, src) => {
      const pass = value == null || limit == null ? null : (cmp === '>=' ? value >= limit : value <= limit);
      out.push({ id, label, value, limit, cmp, unit, pass, level, source:B.sources[src] ? (B.sources[src].kind === 'szabály' ? 'szabály – ' : '') + B.sources[src].ref : src });
    };
    const frameLevel = (lv) => (o.headless && lv === 'hiba') ? 'figyelmeztetes' : lv;
    if(f && f.frames){
      add('fps-min', 'Képkocka/s (medián)', f.fps, B.fps.fail, '>=', 'fps', frameLevel('hiba'), 'fpsFail');
      add('fps-good', 'Képkocka/s (medián)', f.fps, B.fps.good, '>=', 'fps', 'figyelmeztetes', 'fpsGood');
      add('p95', 'Lassú képkockák (p95)', f.p95, B.p95Ms, '<=', 'ms', 'figyelmeztetes', 'p95');
      add('long', 'Hosszú képkockák aránya', Math.round(f.longShare * 10000) / 100, B.longShare * 100, '<=', '%', 'figyelmeztetes', 'longShare');
    }
    const l = result && result.load, ready = l && (l.readyMs != null ? l.readyMs : null);
    add('load', 'Betöltés a játszhatóságig', ready, B.loadMs, '<=', 'ms', 'figyelmeztetes', 'loadMs');
    const kb = result && result.resources && result.resources.transferKB;
    add('size', 'Letöltött adat', kb == null ? null : kb, B.downloadKB, '<=', 'KB', 'figyelmeztetes', 'downloadKB');
    const rd = result && result.render;
    if(rd){
      add('dpr', 'Képpontsűrűség (renderer)', rd.pixelRatio, B.maxDpr, '<=', '×', 'hiba', 'dpr');
      add('tris', 'Háromszög a jelenetben (medián)', rd.triangles && rd.triangles.median, null, '<=', 'db', 'info', 'sceneTris');
      add('calls', 'Rajzolási hívás (medián)', rd.calls && rd.calls.median, null, '<=', 'db', 'info', 'drawCalls');
    }
    return out;
  }

  // DS-megfelelés pontszám a találatokból; totals: szabály → darabszám (ha a találat-lista le van vágva)
  function dsScore(findings, totals){
    const per = {};
    (findings || []).forEach(x => { const k = x.rule || x.id, t = totals && totals[k] != null ? totals[k] : null; const e = per[k] || (per[k] = { n:0, level:x.level }); e.n++; if(t != null) e.n = Math.max(e.n, t); if(x.level === 'hiba') e.level = 'hiba'; });
    let pen = 0; Object.values(per).forEach(e => { pen += e.level === 'hiba' ? Math.min(20, 5 * e.n) : Math.min(8, 2 * e.n); });
    return Math.max(0, Math.min(100, Math.round(100 - pen)));
  }

  // Teljesítmény pontszám (folytonos és monoton: jobb mérés sosem ad kevesebb pontot)
  function perfScore(result){
    const B = BUDGET, f = result && result.frame; let pen = 0;
    if(f && f.frames){
      if(f.fps < B.fps.good) pen += f.fps >= B.fps.fail ? (B.fps.good - f.fps) * 2 : 20 + Math.min(40, (B.fps.fail - f.fps) * 2);   // 40–50: 0–20 pont; 40 alatt: 20–60
      if(f.p95 > B.p95Ms) pen += Math.min(20, (f.p95 - B.p95Ms) * 0.5);
      if(f.longShare > B.longShare) pen += Math.min(20, (f.longShare - B.longShare) * 200);
    }
    const ready = result && result.load && result.load.readyMs;
    if(ready != null && ready > B.loadMs) pen += Math.min(10, (ready - B.loadMs) / 1000 * 2);
    const kb = result && result.resources && result.resources.transferKB;
    if(kb != null && kb > B.downloadKB) pen += Math.min(10, (kb - B.downloadKB) / 1000 * 2);
    return Math.max(0, Math.min(100, Math.round(100 - pen)));
  }

  const RULE_TEXT = {
    'text-min':'12 px-nél kisebb szöveg', 'tap-min':'44×44 px-nél kisebb koppintható elem', 'overflow-x':'vízszintes túlcsordulás',
    'cutoff':'a képernyőből kilógó elem', 'primary-multi':'egy képernyőn több fő gomb', 'anim-reduced':'végtelen animáció „kevesebb mozgás” mellett',
    'canvas-dpr':'2-nél élesebb vászon', 'contrast':'gyenge kontraszt (WCAG AA)',
  };
  const fmtVal = (c) => c.value + ' ' + c.unit, fmtLim = (c) => (c.cmp === '>=' ? '≥ ' : '≤ ') + c.limit + ' ' + c.unit;

  // ítélet: { grade:'jo'|'elfogadhato'|'nem', score, perfScore, dsScore|null, findings:[{ id, level, text }] }
  // score = a két pontszám átlaga, ha van DS-mérés (result.audit), különben a Teljesítmény; grade: „nem”, ha van hiba;
  // „jó”, ha nincs figyelmeztetés sem; különben „elfogadható”.
  function verdict(result, opts){
    const r = result || {}, findings = [];
    checks(r, opts).forEach(c => {
      if(c.pass === false) findings.push({ id:c.id, level:c.level, text:`${c.label}: ${fmtVal(c)} (kell: ${fmtLim(c)}) – ${c.source}` });
    });
    if(!r.frame || !r.frame.frames) findings.push({ id:'no-frames', level:'figyelmeztetes', text:'Nincs képkocka-adat: a mérés nem futott le.' });
    if(r.interrupted) findings.push({ id:'interrupted', level:'figyelmeztetes', text:'A mérés közben a lap háttérbe került – ismételd meg.' });
    let ds = null;
    if(r.audit){
      ds = dsScore(r.audit.findings, r.audit.totals);
      (r.audit.findings || []).forEach(a => findings.push({ id:a.rule, level:a.level, text:`${RULE_TEXT[a.rule] || a.rule}: ${a.el} – mért ${a.value}, határ ${a.limit}` }));
    }
    if(r.staticFindings){
      ds = dsScore((r.audit ? r.audit.findings : []).concat(r.staticFindings));
      r.staticFindings.forEach(a => findings.push({ id:a.rule, level:a.level, text:`${a.file ? a.file + ':' + a.line + ' – ' : ''}${a.text}` }));
    }
    const perf = perfScore(r), score = ds == null ? perf : Math.round((perf + ds) / 2);
    const hasHiba = findings.some(x => x.level === 'hiba'), hasWarn = findings.some(x => x.level === 'figyelmeztetes');
    return { grade:hasHiba ? 'nem' : hasWarn ? 'elfogadhato' : 'jo', score, perfScore:perf, dsScore:ds, findings };
  }

  // rövid, QR-be és üzenetbe férő szöveg az eredményből (egy sor, | -pal elválasztva)
  function compact(r){
    const x = r || {}, f = x.frame || {}, rd = x.render || {}, l = x.load || {}, d = x.device || {}, v = x.viewport || {};
    const p = [`beeco-meres v1`, (x.date || '').slice(0, 16), d.label || d.summary || '', v.w ? `${v.w}x${v.h}@${v.dpr}` : '',
      f.fps != null ? `fps ${f.fps}` : '', f.low != null ? `low ${f.low}` : '', f.p95 != null ? `p95 ${f.p95}` : '', f.frames ? `hosszu ${f.long}/${f.frames}` : '',
      rd.triangles ? `tri ${rd.triangles.median}` : '', rd.calls ? `calls ${rd.calls.median}` : '', l.readyMs != null ? `kesz ${l.readyMs}` : '',
      x.verdict ? `teljesitmeny ${x.verdict.perfScore}` + (x.verdict.dsScore != null ? ` ds ${x.verdict.dsScore}` : '') : ''];
    return p.filter(Boolean).join('|');
  }

  // eszköz-összefoglaló a böngésző jelzéseiből (a pontos telefon-típust a UA már nem mondja meg – azt kézzel is meg lehet adni)
  function deviceInfo(n, s, w){
    n = n || {}; s = s || {}; w = w || {}; const ua = n.userAgent || '', m = (re) => (re.exec(ua) || [])[1];
    let os = 'ismeretlen', ver = '';
    if(/iPhone|iPad|iPod/.test(ua)){ os = 'iOS'; ver = (m(/OS (\d+(?:[_.]\d+)*)/) || '').replace(/_/g, '.'); }
    else if(/Android/.test(ua)){ os = 'Android'; ver = m(/Android (\d+(?:\.\d+)*)/) || ''; }
    else if(/Mac OS X/.test(ua)){ os = 'macOS'; } else if(/Windows/.test(ua)){ os = 'Windows'; } else if(/Linux|X11/.test(ua)){ os = 'Linux'; }
    let br = 'ismeretlen', bv = '';
    if(/Edg\//.test(ua)){ br = 'Edge'; bv = m(/Edg\/(\d+)/); } else if(/OPR\//.test(ua)){ br = 'Opera'; bv = m(/OPR\/(\d+)/); }
    else if(/Firefox\//.test(ua)){ br = 'Firefox'; bv = m(/Firefox\/(\d+)/); } else if(/CriOS\//.test(ua)){ br = 'Chrome'; bv = m(/CriOS\/(\d+)/); }
    else if(/HeadlessChrome\//.test(ua)){ br = 'Headless Chrome'; bv = m(/HeadlessChrome\/(\d+)/); } else if(/Chrome\//.test(ua)){ br = 'Chrome'; bv = m(/Chrome\/(\d+)/); }
    else if(/Safari\//.test(ua)){ br = 'Safari'; bv = m(/Version\/(\d+(?:\.\d+)?)/); }
    const model = /Android/.test(ua) ? (m(/Android [\d.]+; ([^;)]+)/) || '') : '';
    return { os, osVersion:ver, browser:br, browserVersion:bv || '', model, summary:`${os}${ver ? ' ' + ver : ''} · ${br}${bv ? ' ' + bv : ''}`,
      screen:{ w:s.width || null, h:s.height || null }, dpr:w.devicePixelRatio || null, cores:n.hardwareConcurrency || null, memoryGB:n.deviceMemory || null, touchPoints:n.maxTouchPoints || 0 };
  }

  const METER = { BUDGET, stats, checks, verdict, perfScore, dsScore, compact, deviceInfo, RULE_TEXT };
  if(typeof module !== 'undefined' && module.exports) module.exports = METER;
  if(!root.document) return;   // innen csak böngészőben

  // ---------- 3. BÖNGÉSZŐS RÉSZ ----------
  const DS = root.DS = root.DS || {};
  DS.meter = METER;
  const $own = '[data-ds-meter]';
  const marks = {};
  let watched = null;
  const round = (x) => x == null ? null : Math.round(x);
  const reduced = () => document.body.classList.contains('reduce-motion') || (root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const hint = (el) => { const c = (el.getAttribute && el.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.'); const t = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return el.tagName.toLowerCase() + (c ? '.' + c : '') + (t ? ' "' + t + '"' : ''); };

  // renderer figyelése (Three.js WebGLRenderer): a run() ebből olvassa a háromszög-, hívás- és memóriaszámot
  function watch(renderer){ watched = renderer || null; return METER; }
  function readRenderer(){
    const i = watched && watched.info; if(!i) return null;
    return { calls:i.render.calls, triangles:i.render.triangles, geometries:i.memory && i.memory.geometries, textures:i.memory && i.memory.textures };
  }
  function gpuName(r){
    try{ const gl = r.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info'); return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : (gl.getParameter(gl.RENDERER) || null); }catch(e){ return null; }
  }
  // jelzőpont: mark('ready') – ekkor játszható a játék (a betöltési időt a lap indulásától mérjük)
  function mark(name){ if(marks[name] == null) marks[name] = performance.now(); return marks[name]; }
  METER.watch = watch; METER.mark = mark; METER.marks = marks;

  function loadInfo(){
    const nav = (performance.getEntriesByType('navigation') || [])[0], fcp = (performance.getEntriesByName('first-contentful-paint') || [])[0];
    return { domMs:nav ? round(nav.domContentLoadedEventEnd) : null, loadMs:nav && nav.loadEventEnd ? round(nav.loadEventEnd) : null,
      fcpMs:fcp ? round(fcp.startTime) : null, readyMs:marks.ready != null ? round(marks.ready) : null };
  }
  function resourceInfo(){
    const e = performance.getEntriesByType('resource') || []; let b = 0;
    e.forEach(x => { b += x.transferSize || 0; });
    return { count:e.length, transferKB:b ? Math.round(b / 1024) : null, note:'a böngésző saját időzítéséből; idegen eredetű fájlnál 0 lehet' };
  }

  // ---------- run: képkocka-mérés ----------
  // o: { seconds:20, warmup:2, onTick(hátralévő_mp), signal:{aborted}, device:'kézzel megadott típus' } → Promise a teljes eredménnyel
  function run(o){
    o = o || {}; const seconds = o.seconds == null ? 20 : o.seconds, warmup = o.warmup == null ? 2 : o.warmup;
    return new Promise((res) => {
      const deltas = [], rend = [], lt = []; let prev = null, t0 = null, n = 0, interrupted = false, po = null;
      try{ po = new PerformanceObserver(l => l.getEntries().forEach(e => lt.push(e.duration))); po.observe({ entryTypes:['longtask'] }); }catch(e){ po = null; }
      const onVis = () => { if(document.hidden) interrupted = true; }; document.addEventListener('visibilitychange', onVis);
      const finish = () => {
        document.removeEventListener('visibilitychange', onVis); if(po) po.disconnect();
        const pick = (k) => { const v = rend.map(x => x[k]).filter(x => x != null); return v.length ? { median:Math.round(med(v)), max:Math.max.apply(null, v) } : null; };
        const last = rend[rend.length - 1], rd = watched && rend.length ? { calls:pick('calls'), triangles:pick('triangles'), geometries:last.geometries, textures:last.textures,
          pixelRatio:watched.getPixelRatio ? watched.getPixelRatio() : null, canvas:watched.domElement ? { w:watched.domElement.width, h:watched.domElement.height, cssW:Math.round(watched.domElement.clientWidth), cssH:Math.round(watched.domElement.clientHeight) } : null,
          gpu:gpuName(watched), note:'a renderer.info számai: a fő menet; a Mérőlapon az árnyéktérkép menete nem látszott bennük' } : null;
        const pm = performance.memory, vw = root.innerWidth, vh = root.innerHeight;
        const r = { v:1, tool:'ds-meter', kit:root.DS_KIT_VERSION || (DS.kitVersion || null), date:new Date().toISOString(),
          page:{ path:location.pathname + location.search, title:document.title },
          device:Object.assign(deviceInfo(navigator, root.screen, root), o.device ? { label:String(o.device) } : {}),
          viewport:{ w:vw, h:vh, dpr:root.devicePixelRatio, orientation:vw >= vh ? 'fekvő' : 'álló' },
          frame:stats(deltas), longTasks:{ count:lt.length, totalMs:Math.round(lt.reduce((a, b) => a + b, 0)) },
          render:rd, load:loadInfo(), resources:resourceInfo(),
          heap:pm ? { usedMB:Math.round(pm.usedJSHeapSize / 1048576), limitMB:Math.round(pm.jsHeapSizeLimit / 1048576) } : null,
          reducedMotion:reduced(), interrupted, run:{ seconds, warmup } };
        res(r);
      };
      const tick = (t) => {
        if(t0 == null) t0 = t;
        const el = (t - t0) / 1000;
        if(prev != null && el >= warmup){ deltas.push(t - prev); n++; if(watched && n % 4 === 0){ const s = readRenderer(); if(s) rend.push(s); } }
        prev = t;
        if(o.onTick) o.onTick(Math.max(0, Math.ceil(seconds + warmup - el)));
        if(el >= seconds + warmup || (o.signal && o.signal.aborted)) return finish();
        root.requestAnimationFrame(tick);
      };
      root.requestAnimationFrame(tick);
    });
  }
  METER.run = run;

  // ---------- audit: DS-megfelelés a lapon ----------
  const lum = (c) => { const v = c.slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b), hi = Math.max(x, y), lo = Math.min(x, y); return (hi + 0.05) / (lo + 0.05); };
  function parseColor(s){
    let m = /^rgba?\(([^)]+)\)$/.exec(s || '');
    const alpha = (t) => t == null ? 1 : (/%$/.test(t) ? parseFloat(t) / 100 : parseFloat(t));
    if(m){ const p = m[1].split(/[\s,/]+/).filter(Boolean); if(p.length >= 3) return [parseFloat(p[0]), parseFloat(p[1]), parseFloat(p[2]), alpha(p[3])]; }
    m = /^color\(srgb ([^)]+)\)$/.exec(s || '');
    if(m){ const p = m[1].split(/[\s/]+/).filter(Boolean); if(p.length >= 3) return [parseFloat(p[0]) * 255, parseFloat(p[1]) * 255, parseFloat(p[2]) * 255, alpha(p[3])]; }
    return null;
  }
  function backdrop(el){   // a szöveg mögötti szín: a szülők átlátszó rétegeit fehér alapra rakjuk; kép/színátmenet → nem mérhető
    const layers = [];
    for(let e = el; e && e.nodeType === 1; e = e.parentElement){
      const cs = getComputedStyle(e);
      if(cs.backgroundImage && cs.backgroundImage !== 'none') return { skip:'háttérkép vagy színátmenet' };
      const c = parseColor(cs.backgroundColor);
      if(c && c[3] > 0){ layers.push(c); if(c[3] >= 0.999) break; }
    }
    let base = [255, 255, 255];
    layers.reverse().forEach(c => { base = base.map((b, i) => c[i] * c[3] + b * (1 - c[3])); });
    return { rgb:base };
  }
  const opacityOf = (el) => { let o = 1; for(let e = el; e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity) || 0; return o; };
  const isVisible = (el, cs) => { cs = cs || getComputedStyle(el); if(cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && !(el.closest && el.closest('.ds-sr')); };

  // audit(root) → { reducedMotion, viewport, counts, skipped:[{rule, reason, count}], totals:{szabály:db}, findings:[{ rule, level, el, value, limit }] }
  // Minden szabályból legfeljebb 25 találatot listáz (a totals a teljes darabszám). A mérő saját paneljét kihagyja.
  function audit(scope){
    const B = BUDGET, base = scope || document.body, all = [], totals = {}, skipped = [], counts = {}, CAP = 25;
    const add = (rule, level, el, value, limit) => { totals[rule] = (totals[rule] || 0) + 1; if(totals[rule] <= CAP) all.push({ rule, level, el:hint(el), value, limit }); };
    const skip = (rule, reason, count) => skipped.push({ rule, reason, count:count == null ? null : count });
    const vw = root.innerWidth, vh = root.innerHeight;
    const els = Array.prototype.slice.call(base.querySelectorAll('*')).filter(e => !e.closest($own) && !/^(SCRIPT|STYLE|NOSCRIPT|HEAD|META|LINK|TITLE|BR|SOURCE|TRACK|PATH|LINEARGRADIENT|STOP|DEFS)$/i.test(e.tagName)).slice(0, 4000);
    counts.elements = els.length;

    // 1. 12 px alatti szöveg + 7. kontraszt (egy szöveg-szülő egyszer)
    const tw = document.createTreeWalker(base, NodeFilter.SHOW_TEXT), parents = new Set();
    for(let n = tw.nextNode(); n; n = tw.nextNode()){ if(n.nodeValue.trim() && n.parentElement && !n.parentElement.closest($own) && !/^(SCRIPT|STYLE|NOSCRIPT)$/i.test(n.parentElement.tagName)) parents.add(n.parentElement); }
    counts.textElements = parents.size; let cChecked = 0, cCanvas = 0, cImage = 0, cLimit = 0, cOff = 0;
    Array.from(parents).forEach((el, i) => {
      const cs = getComputedStyle(el); if(!isVisible(el, cs)) return;
      const fs = parseFloat(cs.fontSize), off = !!(el.closest('[disabled], [aria-disabled="true"]'));   // a letiltott elem a kontraszt-szabály alól mentes (WCAG 1.4.3)
      if(fs < B.minTextPx - 0.01) add('text-min', 'hiba', el, r1(fs) + ' px', '≥ ' + B.minTextPx + ' px');
      if(off){ cOff++; return; }
      if(i >= 600){ cLimit++; return; }
      const rc = el.getBoundingClientRect(), cx = Math.min(vw - 1, Math.max(0, rc.left + rc.width / 2)), cy = Math.min(vh - 1, Math.max(0, rc.top + rc.height / 2));
      const stack = document.elementsFromPoint ? document.elementsFromPoint(cx, cy) : [];
      if(stack.some(s => s.tagName === 'CANVAS' && !s.contains(el) && !el.contains(s))){ cCanvas++; return; }
      const bd = backdrop(el); if(bd.skip){ cImage++; return; }
      const fg = parseColor(cs.color); if(!fg) return;
      const a = fg[3] * opacityOf(el), col = [0, 1, 2].map(k => fg[k] * a + bd.rgb[k] * (1 - a));
      const big = fs >= 24 || (fs >= 18.66 && parseInt(cs.fontWeight, 10) >= 700), need = big ? 3 : 4.5, got = ratio(col, bd.rgb); cChecked++;
      if(got < need - 0.01) add('contrast', 'hiba', el, r1(got) + ':1', '≥ ' + need + ':1');
    });
    counts.contrastChecked = cChecked;
    if(cCanvas) skip('contrast', 'vászon (3D) fölötti szöveg – a mögötte lévő szín nem mérhető', cCanvas);
    if(cImage) skip('contrast', 'háttérkép vagy színátmenet fölötti szöveg', cImage);
    if(cOff) skip('contrast', 'letiltott elem (WCAG: kivétel)', cOff);
    if(cLimit) skip('contrast', 'a 600. szöveg-elem után nem mér', cLimit);

    // 2. koppintható elemek: legalább 44×44
    const ctl = Array.prototype.slice.call(base.querySelectorAll('button, a[href], [role=button], input:not([type=hidden]), select')).filter(e => !e.closest($own));
    counts.controls = ctl.length; let exempt = 0;
    ctl.forEach(el => {
      const cs = getComputedStyle(el); if(!isVisible(el, cs)) return;
      const rc = el.getBoundingClientRect();
      if(el.tagName === 'A' && cs.display === 'inline' && el.parentElement && el.parentElement.textContent.trim().length > el.textContent.trim().length + 3){ exempt++; return; }   // mondatba ágyazott link
      if(el.tagName === 'INPUT'){ const lb = el.closest('label'); if(lb){ const lr = lb.getBoundingClientRect(); if(lr.width >= B.tapPx - 0.5 && lr.height >= B.tapPx - 0.5) return; } }
      if(rc.width < B.tapPx - 0.5 || rc.height < B.tapPx - 0.5) add('tap-min', 'hiba', el, Math.round(rc.width) + '×' + Math.round(rc.height) + ' px', '≥ ' + B.tapPx + '×' + B.tapPx + ' px');
    });
    if(exempt) skip('tap-min', 'mondatba ágyazott link (WCAG: kivétel)', exempt);

    // 3. vízszintes túlcsordulás
    const de = document.documentElement, sw = Math.max(de.scrollWidth, document.body.scrollWidth);
    if(sw > vw + 1) add('overflow-x', 'hiba', document.body, sw + ' px', '≤ ' + vw + ' px');

    // 4. kilógó elemek: vízszintesen mindenki, függőlegesen csak a rögzített (fixed) elem; görgető/vágó szülőben lévőt nem
    const flagged = new Set();
    els.forEach(el => {
      const cs = getComputedStyle(el); if(!isVisible(el, cs) || el.tagName === 'HTML' || el.tagName === 'BODY') return;
      for(let p = el.parentElement; p && p !== document.body; p = p.parentElement){ if(flagged.has(p)) return; const ox = getComputedStyle(p).overflowX; if(ox !== 'visible') return; }
      const rc = el.getBoundingClientRect(), fixed = cs.position === 'fixed';
      const out = rc.left < -1 || rc.right > vw + 1 || (fixed && (rc.top < -1 || rc.bottom > vh + 1));
      if(out){ flagged.add(el); add('cutoff', 'hiba', el, `${Math.round(rc.left)}…${Math.round(rc.right)} × ${Math.round(rc.top)}…${Math.round(rc.bottom)}`, `0…${vw} × 0…${vh}`); }
    });

    // 5. több fő gomb: az aktuális képernyőn (ha van nyitott párbeszéd, annak belsejében) legfeljebb egy fő gomb (.ds-btn, ami nem .is-secondary; 3D játékban .ds-ghud-btn)
    const modals = Array.prototype.slice.call(document.querySelectorAll('[aria-modal="true"]')).filter(e => isVisible(e) && !e.closest($own));
    const scr = modals.length ? modals[modals.length - 1] : base;
    const prim = Array.prototype.slice.call(scr.querySelectorAll('.ds-btn:not(.is-secondary), .ds-ghud-btn')).filter(e => !e.closest($own) && isVisible(e));
    counts.primaryButtons = prim.length;
    if(prim.length > 1) add('primary-multi', 'hiba', prim[1], prim.length + ' db', '≤ 1 db');

    // 6. végtelen CSS-animáció „kevesebb mozgás” mellett
    const rm = reduced();
    if(!rm) skip('anim-reduced', 'a „kevesebb mozgás” nincs bekapcsolva ezen a mérésen (a tools/game-audit.js külön is lefuttatja)', null);
    else if(document.getAnimations){
      const seen = new Set();
      document.getAnimations().forEach(a => {
        const t = a.effect && a.effect.target; if(!t || seen.has(t) || t.closest && t.closest($own) || a.playState !== 'running') return;
        let it = 0; try{ it = a.effect.getComputedTiming().iterations; }catch(e){}
        if(it === Infinity && isVisible(t)){ seen.add(t); add('anim-reduced', 'figyelmeztetes', t, 'végtelen: ' + (a.animationName || 'animáció'), 'nincs'); }
      });
    }

    // 7. túl éles vászon (a hátlap pixelei / a megjelenített szélesség)
    Array.prototype.slice.call(base.querySelectorAll('canvas')).forEach(c => {
      if(c.closest($own) || !isVisible(c)) return; const k = c.width / c.getBoundingClientRect().width;
      if(k > B.maxDpr + 0.05) add('canvas-dpr', 'hiba', c, r1(k) + '×', '≤ ' + B.maxDpr + '×');
    });

    return { reducedMotion:rm, viewport:{ w:vw, h:vh, dpr:root.devicePixelRatio }, counts, skipped, totals, findings:all };
  }
  METER.audit = audit;

  // ---------- panel: a ?meter=1 felület ----------
  const CSS = `
.dsm{ position:fixed; z-index:var(--z-top); left:50%; bottom:max(var(--sp-3), env(safe-area-inset-bottom)); transform:translateX(-50%); font-family:var(--body); color:var(--ink); }
.dsm *{ box-sizing:border-box; }
.dsm-chip{ min-height:var(--tap); }
.dsm.is-run{ pointer-events:none; }
.dsm-card{ width:min(380px, calc(100vw - 2 * var(--sp-3))); max-height:min(82dvh, calc(100dvh - 2 * var(--sp-3))); overflow:auto; padding:var(--sp-4); display:grid; gap:var(--sp-3); text-align:left; }
.dsm-head{ display:flex; align-items:center; justify-content:space-between; gap:var(--sp-3); }
.dsm-head h2{ font:400 var(--fs-l)/1.1 var(--display); margin:0; }
.dsm-row{ display:flex; flex-wrap:wrap; gap:var(--sp-2); align-items:center; }
.dsm-card label{ display:grid; gap:var(--sp-1); font:600 var(--fs-s)/1.3 var(--body); }
.dsm-nums{ display:grid; grid-template-columns:auto 1fr; gap:var(--sp-1) var(--sp-3); margin:0; font-size:var(--fs-s); }
.dsm-nums dt{ color:var(--ink-soft); } .dsm-nums dd{ margin:0; font-weight:700; text-align:right; overflow-wrap:anywhere; }
.dsm-list{ margin:0; padding-left:var(--sp-4); display:grid; gap:var(--sp-1); font-size:var(--fs-s); }
.dsm-qr{ display:grid; place-items:center; }
.dsm-card .ds-btn{ font-size:var(--fs-l); padding:10px 22px 7px; }
@media (orientation:landscape) and (max-height:520px){   /* fektetett telefon: a lap jobb oldali sávja, a játék bal oldalon látszik marad */
  .dsm.is-open{ left:auto; right:max(var(--sp-3), env(safe-area-inset-right)); top:var(--sp-3); bottom:var(--sp-3); transform:none; }
  .dsm.is-open .dsm-card{ width:min(380px, 48vw); max-height:100%; }
}`;
  const escText = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
  const GRADE = { jo:['ds-chip is-good', 'Jó'], elfogadhato:['ds-chip is-honey', 'Elfogadható'], nem:['ds-chip is-bad', 'Nem megfelelő'] };

  // panel(o): o.seconds (20), o.warmup (2), o.open (nyitva induljon), o.audit (false: nem mér DS-t),
  //   o.runner(ro) (saját mérés a run() helyett – pl. a Mérőlap; ugyanazt az eredmény-objektumot adja vissza) → { el, open, close, start({device}), result }
  function panel(o){
    o = o || {}; if(document.querySelector('.dsm')) return document.querySelector('.dsm').dsm;
    if(!document.querySelector('style[data-ds-meter]')){ const st = document.createElement('style'); st.setAttribute('data-ds-meter', ''); st.textContent = CSS; document.head.appendChild(st); }
    const box = document.createElement('div'); box.className = 'dsm'; box.setAttribute('data-ds-meter', ''); document.body.appendChild(box);
    let last = null, running = false, sig = null;
    const api = { el:box, open:() => draw('open'), close:() => draw('chip'), start, get result(){ return last; } };
    box.dsm = api;
    const live = (t) => '<span class="ds-sr" role="status" aria-live="polite">' + escText(t) + '</span>';
    function numbers(r){
      const f = r.frame, rd = r.render, ld = r.load, row = (k, v) => v == null || v === '' ? '' : `<dt>${k}</dt><dd>${escText(v)}</dd>`, hu = v => v == null ? v : String(v).replace('.', ',');   // hu: magyar tizedesvessző a kijelzett számokon
      return '<dl class="dsm-nums">' + row('Képkocka/s (medián)', hu(f.fps)) + row('Lassú képkockák (p95)', f.p95 != null ? hu(f.p95) + ' ms' : null) + row('Leglassabb 5% fps', hu(f.low))
        + row('Hosszú képkocka (> 50 ms)', f.frames ? `${f.long} / ${f.frames}` : null) + (rd ? row('Háromszög (medián)', rd.triangles && rd.triangles.median) + row('Rajzolási hívás', rd.calls && rd.calls.median) + row('Képpontsűrűség', hu(rd.pixelRatio)) : '')
        + row('Játszható', ld.readyMs != null ? ld.readyMs + ' ms' : null) + row('Eszköz', r.device.label || r.device.summary) + row('Képernyő', `${r.viewport.w}×${r.viewport.h} · ${r.viewport.dpr}×`) + '</dl>';
    }
    function draw(mode, extra){
      if(mode === 'chip'){ box.className = 'dsm'; box.innerHTML = '<button type="button" class="ds-btn is-small is-secondary dsm-chip" aria-label="Mérés megnyitása">Mérés</button>'; box.firstChild.onclick = api.open; return; }
      if(mode === 'run'){ box.className = 'dsm is-run'; box.innerHTML = `<span class="ds-chip is-honey dsm-chip">Mérés: <b>${escText(extra)}</b> mp</span>${live('Mérés folyamatban')}`; return; }
      box.className = 'dsm is-open';
      const v = last && last.verdict, g = v && GRADE[v.grade];
      const acts = `<div class="dsm-row"><button type="button" class="ds-btn" data-a="copy">Másolás</button>${navigator.share ? '<button type="button" class="ds-btn is-secondary" data-a="share">Megosztás</button>' : ''}${typeof qrHTML === 'function' && typeof esc === 'function' ? '<button type="button" class="ds-btn is-secondary" data-a="qr">QR</button>' : ''}<button type="button" class="ds-btn is-secondary" data-a="run">Újra mérek</button></div>`;
      box.innerHTML = `<div class="ds-card dsm-card" role="region" aria-label="Játék-mérő">
        <div class="dsm-head"><h2>Játék-mérő</h2><button type="button" class="ds-btn is-small is-secondary" data-a="close">Bezár</button></div>
        ${last ? `<div><div class="dsm-row"><span class="${g[0]}">${g[1]}</span><span class="ds-chip">Teljesítmény <b>${v.perfScore}</b></span>${v.dsScore != null ? `<span class="ds-chip">DS megfelelés <b>${v.dsScore}</b></span>` : ''}</div>
          <div class="ds-meter ${v.score >= 80 ? 'is-good' : ''}" style="--v:${v.score}%;margin-top:var(--sp-2)" role="img" aria-label="Összpontszám ${v.score} a százból"><i></i></div></div>
          ${numbers(last)}
          ${v.findings.length ? '<ul class="dsm-list">' + v.findings.slice(0, 5).map(x => `<li>${escText(x.text)}</li>`).join('') + (v.findings.length > 5 ? `<li>és még ${v.findings.length - 5} (a másolt eredményben mind benne van)</li>` : '') + '</ul>' : '<p class="ds-muted" style="margin:0">Nincs találat.</p>'}
          ${acts}<div class="dsm-qr" data-a="qrbox"></div><div class="ds-muted" data-a="msg" role="status" aria-live="polite">${extra ? escText(extra) : ''}</div>`
        : `<p class="ds-muted" style="margin:0">${escText(o.intro || 'Indítsd el a játékot, és játssz úgy, ahogy szoktál.')} A mérés ${escText(o.seconds || 20)} másodperc, az eredmény nem hagyja el a telefonodat.</p>
          <label>Telefon típusa (nem kötelező)<input class="ds-input" data-a="dev" type="text" autocomplete="off" placeholder="pl. iPhone 13"></label>
          <div class="dsm-row"><button type="button" class="ds-btn" data-a="run">Mérés indítása</button></div>`}
      </div>`;
      box.onclick = (e) => { const b = e.target.closest('[data-a]'); if(!b) return; const a = b.getAttribute('data-a');
        if(a === 'close') api.close(); else if(a === 'run') start(); else if(a === 'copy') copy(); else if(a === 'share') share(); else if(a === 'qr') qr(); };
    }
    const msg = (t) => { const m = box.querySelector('[data-a=msg]'); if(m) m.textContent = t; };
    const json = () => JSON.stringify(last, null, 1);
    function copy(){
      const t = json(), fb = () => { const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
        let ok = false; try{ ok = document.execCommand('copy'); }catch(e){} ta.remove(); msg(ok ? 'Kimásoltam.' : 'A másolás nem sikerült – használd a QR-t vagy a megosztást.'); };
      if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => msg('Kimásoltam.'), fb); else fb();
    }
    function share(){ navigator.share({ title:'beeco játék-mérés', text:compact(last) + '\n' + json() }).then(() => msg('Megosztva.'), (e) => msg(e && e.name === 'AbortError' ? 'Nem osztottad meg.' : 'A megosztás nem sikerült – használd a másolást.')); }
    function qr(){ const q = box.querySelector('[data-a=qrbox]'); q.innerHTML = qrHTML(compact(last), 200); qrFill(q); msg('A QR a rövid összefoglalót tartalmazza; a teljes eredményt másold ki.'); }
    function start(so){
      if(running) return; running = true; const dev = box.querySelector('[data-a=dev]'), label = (so && so.device) || (dev ? dev.value.trim() : (last && last.device && last.device.label) || '');
      sig = { aborted:false }; draw('chip'); box.className = 'dsm is-run';
      let au = null; try{ if(o.audit !== false) au = audit(); }catch(e){ au = null; }
      draw('run', (o.seconds || 20) + (o.warmup == null ? 2 : o.warmup));
      const ro = { seconds:o.seconds, warmup:o.warmup, signal:sig, device:label || undefined, onTick:(s) => { const b = box.querySelector('.dsm-chip b'); if(b) b.textContent = s; } };
      Promise.resolve().then(() => (o.runner ? o.runner(ro) : run(ro))).then(r => {
        if(au) r.audit = au; r.verdict = verdict(r); r.compact = compact(r); last = r; running = false; draw('open');
        try{ root.dispatchEvent(new CustomEvent('ds-meter-result', { detail:r })); }catch(e){}
      }).catch(e => {   // ha a mérés elhasal, a panel nem ragadhat „fut” állapotban
        running = false; if(root.console) console.warn('DS.meter: a mérés nem sikerült –', e); draw(last ? 'open' : 'chip');
      });
    }
    draw(o.open ? 'open' : 'chip');
    return api;
  }
  METER.panel = panel;

  // ?meter=1 → a panel magától megjelenik (csomagolva: a ds.js és a játék betöltése után)
  const auto = () => { try{ if(/[?&]meter=1(&|$)/.test(location.search)) panel(); }catch(e){} };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})(typeof window !== 'undefined' ? window : globalThis);
