// ============================================================
//  JÁTÉK-MÉRÉS (webes, automatikus) – egy játék design-system megfelelése és teljesítménye ugyanúgy, minden játékon.
//  node tools/game-audit.js [projekt-mappa] [--config meter.config.json] [--out <mappa>] [--json] [--gpu] [--cpu N] [--seconds N]
//
//  Mit csinál: saját kis statikus szerver a projekt web/ mappájára + fej nélküli Chrome a DevTools-protokollon (mint a tools/jatek-foto.js;
//  a Chrome-keresés a tools/headless.js-ből jön, új függőség nincs). Oldal × képernyőméret szerint: betölti az oldalt (ha kell, beinjektálja a
//  web/js/ds-meter.js-t), gyűjti a konzol-hibákat és a hibás kéréseket, lefuttatja a DS.meter.audit()-ot normálisan és „kevesebb mozgás”
//  mellett, majd a DS.meter.run()-t a beállított CPU-lassítás alatt; rögzíti a letöltött bájtot és a betöltési időt.
//  Emellett statikusan átnézi a projekt SAJÁT fájljait (a web/ alatt mindent, ami nem kit-fájl a KIT-FILES.json „sync” listája szerint):
//  nyers szín a tokens.css-en kívül, 12 px alatti betű, ease-in, outline:none :focus-visible nélkül, és a ds- osztályok aránya (csak jelentés).
//  Kimenet: JSON-jelentés (séma: docs/jatek-meres.md 5.) és rövid magyar összefoglaló két pontszámmal (DS megfelelés, Teljesítmény).
//  Kilépési kód: 2, ha van „hiba” szintű találat; 0, ha nincs; 1, ha az eszköz maga nem tudott futni. --out nélkül semmit nem ír a lemezre.
//  FIGYELEM: a fej nélküli számok (szoftveres GL, hacsak nincs --gpu) VERZIÓK ÖSSZEHASONLÍTÁSÁRA valók, NEM telefonszámok.
//  A hálózatot csak a mért oldal használja (a mérő nem hív semmit); a szerver csak 127.0.0.1-en hallgat.
//  meter.config.json (a projekt gyökerében; minta: sablon/smoke.config.json mellett):
//   { "cpu":4, "dpr":2, "touch":true, "pages":[ { "name":"Kezdőlap", "url":"/index.html?meter=0", "viewports":[[812,375],[375,667]],
//       "ready":"JS-kifejezés", "start":"JS, ami elindítja a játékot", "renderer":"JS-kifejezés a Three.js rendererre",
//       "steps":[ {"js":"…"} | {"click":"selector"} | {"wait":ms} | {"shot":"kep.png"} ], "seconds":10 } ] }
// ============================================================
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), { spawn } = require('child_process');
const REPO = path.join(__dirname, '..');
const { findChrome } = require(path.join(REPO, 'tools/headless.js'));
const METER_FILE = 'web/js/ds-meter.js';
const M = require(path.join(REPO, METER_FILE));   // tiszta rész: pontszámok, ítélet, keret

// ---------- parancssor ----------
const args = process.argv.slice(2), flag = (n) => args.includes(n), val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const positional = args.filter((a, i) => !a.startsWith('--') && !['--config', '--out', '--cpu', '--seconds'].includes(args[i - 1]));
const PROJECT = path.resolve(positional[0] || REPO), WEBROOT = path.join(PROJECT, 'web');
const CONFIG = path.resolve(val('--config') || path.join(PROJECT, 'meter.config.json')), OUT = val('--out') ? path.resolve(val('--out')) : null;
const JSON_ONLY = flag('--json'), GPU = flag('--gpu');
const say = (s) => (JSON_ONLY ? process.stderr : process.stdout).write(s + '\n');
if(!fs.existsSync(CONFIG)){ console.error(`Nincs konfiguráció: ${CONFIG}\nKészíts meter.config.json-t a projekt gyökerében (a minta a fájl fejlécében van), vagy add meg: --config <fájl>.`); process.exit(1); }
const cfg = JSON.parse(fs.readFileSync(CONFIG, 'utf8')); if(val('--cpu')) cfg.cpu = +val('--cpu');
const CPU = cfg.cpu || 1, DPR = cfg.dpr || 2, TOUCH = cfg.touch !== false;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// ---------- statikus szerver (a projekt web/ mappája) ----------
const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg',
  '.svg':'image/svg+xml', '.woff2':'font/woff2', '.glb':'model/gltf-binary', '.m4a':'audio/mp4', '.ogg':'audio/ogg' };
const srv = http.createServer((req, res) => {
  let p; try{ p = decodeURIComponent(req.url.split('?')[0]); }catch(e){ res.writeHead(400); res.end(); return; }
  if(p.endsWith('/')) p += 'index.html';
  const f = path.join(WEBROOT, path.normalize(p));
  if(!f.startsWith(WEBROOT)){ res.writeHead(403); res.end(); return; }
  fs.readFile(f, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type':TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control':'no-store' }); res.end(buf); });
});

// ---------- DevTools-kliens ----------
async function launch(port){
  const dbg = 9300 + Math.floor(Math.random() * 500), prof = fs.mkdtempSync(path.join(os.tmpdir(), 'meter-'));
  const [w, h] = [1280, 800];
  const ch = spawn(findChrome(), ['--headless', '--mute-audio', `--remote-debugging-port=${dbg}`, `--user-data-dir=${prof}`,
    ...(GPU ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']),
    '--hide-scrollbars', `--window-size=${w},${h}`, '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio:'ignore' });
  let targets; for(let i = 0; i < 60; i++){ try{ targets = await (await fetch(`http://127.0.0.1:${dbg}/json`)).json(); if(targets.find(t => t.type === 'page')) break; }catch(e){} await sleep(100); }
  if(!targets || !targets.find(t => t.type === 'page')){ ch.kill(); try{ fs.rmSync(prof, { recursive:true, force:true }); }catch(e){} throw new Error('A Chrome nem indult el.'); }
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pend = new Map(), listeners = [];
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if(m.id && pend.has(m.id)){ pend.get(m.id)(m); pend.delete(m.id); } else listeners.forEach(l => l(m)); };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id:i, method, params })); });
  const close = () => { try{ ws.close(); }catch(e){} ch.kill(); try{ fs.rmSync(prof, { recursive:true, force:true }); }catch(e){} };
  return { send, on:(l) => listeners.push(l), off:(l) => { const i = listeners.indexOf(l); if(i >= 0) listeners.splice(i, 1); }, close };
}
// JS kiértékelése a lapban (await is lehet); időkorláttal
async function evalIn(c, expr, ms){
  const p = c.send('Runtime.evaluate', { expression:`(async()=>{ ${expr} })()`, awaitPromise:true, returnByValue:true });
  const r = await Promise.race([p, sleep(ms || 30000).then(() => ({ timeout:true }))]);
  if(r.timeout) throw new Error('időtúllépés: ' + expr.slice(0, 60));
  const ex = r.result && r.result.exceptionDetails; if(ex) throw new Error((ex.exception && ex.exception.description) || ex.text);
  return r.result && r.result.result && r.result.result.value;
}

// ---------- egy oldal × egy képernyőméret ----------
async function measure(c, base, page, vp){
  const [w, h] = vp, seconds = +val('--seconds') || page.seconds || 10, rec = { name:page.name || page.url, url:page.url, viewport:vp, errors:[] };
  const reqs = new Map(), failed = [], external = [], consoleErr = []; let bytes = 0, count = 0;
  const handler = (m) => {
    const p = m.params || {};
    if(m.method === 'Network.requestWillBeSent'){ reqs.set(p.requestId, { url:p.request.url, type:p.type }); count++;
      if(!p.request.url.startsWith(base) && !/^(data|blob|about):/.test(p.request.url)) external.push({ url:p.request.url.slice(0, 120), type:p.type }); }
    else if(m.method === 'Network.responseReceived' && p.response.status >= 400) failed.push({ url:p.response.url.slice(0, 120), status:p.response.status });
    else if(m.method === 'Network.loadingFinished') bytes += p.encodedDataLength || 0;
    else if(m.method === 'Network.loadingFailed' && !p.canceled){ const r = reqs.get(p.requestId); failed.push({ url:((r && r.url) || '?').slice(0, 120), status:p.errorText }); }
    else if(m.method === 'Runtime.consoleAPICalled' && (p.type === 'error' || p.type === 'assert')) consoleErr.push(p.args.map(a => a.value ?? a.description).join(' ').slice(0, 200));
    else if(m.method === 'Runtime.exceptionThrown') consoleErr.push('KIVÉTEL: ' + String((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text).split('\n')[0].slice(0, 200));
  };
  c.on(handler);
  await c.send('Page.navigate', { url:'about:blank' });
  await c.send('Emulation.setDeviceMetricsOverride', { width:w, height:h, deviceScaleFactor:DPR, mobile:TOUCH });
  await c.send('Emulation.setTouchEmulationEnabled', { enabled:TOUCH, maxTouchPoints:TOUCH ? 5 : 0 });
  await c.send('Emulation.setCPUThrottlingRate', { rate:CPU }); await c.send('Emulation.setEmulatedMedia', { features:[] });
  await c.send('Network.enable'); await c.send('Network.setCacheDisabled', { cacheDisabled:true });
  const t0 = Date.now(); let loadEvent = null; const onLoad = (m) => { if(m.method === 'Page.loadEventFired' && loadEvent == null) loadEvent = Date.now() - t0; }; c.on(onLoad);
  await c.send('Page.navigate', { url:base + page.url });
  // ready: JS-kifejezés (alap: a dokumentum kész); 100 ms-os mintavétel, legfeljebb 25 mp
  const ready = page.ready || "document.readyState === 'complete'"; let readyMs = null;
  for(let i = 0; i < 250; i++){ try{ if(await evalIn(c, `return !!(${ready})`, 5000)){ readyMs = Date.now() - t0; break; } }catch(e){} await sleep(100); }
  const countAtReady = count, lateStart = reqs.size;
  if(readyMs == null){ rec.errors.push('A „ready” feltétel 25 mp alatt sem teljesült.'); }
  // a mérő beinjektálása, ha a lap nem tölti be magától (a projekt saját másolata, különben a kité)
  try{
    if(!(await evalIn(c, 'return !!(window.DS && DS.meter && DS.meter.run)'))){
      const own = path.join(PROJECT, METER_FILE), src = fs.readFileSync(fs.existsSync(own) ? own : path.join(REPO, METER_FILE), 'utf8');
      await c.send('Runtime.evaluate', { expression:src });
    }
    if(page.renderer) await evalIn(c, `DS.meter.watch(${page.renderer})`);
    if(page.start) await evalIn(c, page.start, 20000);
    for(const s of page.steps || []){
      if(s.wait) await sleep(s.wait);
      if(s.js) await evalIn(c, s.js, 20000);
      if(s.click){ const pt = await evalIn(c, `const e = document.querySelector(${JSON.stringify(s.click)}); if(!e) return null; e.scrollIntoView({block:'center'}); const r = e.getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2];`);
        if(pt){ for(const type of ['mousePressed', 'mouseReleased']) await c.send('Input.dispatchMouseEvent', { type, x:pt[0], y:pt[1], button:'left', clickCount:1 }); } else rec.errors.push('Nincs ilyen elem a lépéshez: ' + s.click); }
      if(s.shot && OUT){ const r = await c.send('Page.captureScreenshot', { format:'png' }); fs.writeFileSync(path.join(OUT, s.shot), Buffer.from(r.result.data, 'base64')); }
    }
    await sleep(page.settle == null ? 500 : page.settle);
    // DS-megfelelés: normálisan, majd „kevesebb mozgás” mellett (ebből csak a végtelen animációk találata kell)
    const au = JSON.parse(await evalIn(c, 'return JSON.stringify(DS.meter.audit())', 60000));
    await c.send('Emulation.setEmulatedMedia', { features:[{ name:'prefers-reduced-motion', value:'reduce' }] }); await sleep(400);
    const ar = JSON.parse(await evalIn(c, 'return JSON.stringify(DS.meter.audit())', 60000));
    await c.send('Emulation.setEmulatedMedia', { features:[] });
    au.skipped = au.skipped.filter(s => s.rule !== 'anim-reduced'); au.findings = au.findings.filter(f => f.rule !== 'anim-reduced').concat(ar.findings.filter(f => f.rule === 'anim-reduced'));
    delete au.totals['anim-reduced']; if(ar.totals['anim-reduced']) au.totals['anim-reduced'] = ar.totals['anim-reduced']; au.reducedMotion = 'külön lefuttatva';
    rec.audit = au;
    // teljesítmény: képkocka-mérés a CPU-lassítás alatt
    const run = JSON.parse(await evalIn(c, `return JSON.stringify(await DS.meter.run({ seconds:${seconds}, warmup:2 }))`, (seconds + 40) * 1000));
    run.load = Object.assign({}, run.load, { readyMs:run.load.readyMs != null ? run.load.readyMs : readyMs, loadEventMs:loadEvent, readyMeasuredBy:run.load.readyMs != null ? 'a játék mark(ready)' : 'az eszköz (±100 ms)' });
    run.resources = { count, transferKB:Math.round(bytes / 1024), note:'a DevTools-hálózatból (tömörített átvitel)' };
    run.audit = au; rec.run = run;
    const shot = OUT ? await c.send('Page.captureScreenshot', { format:'png' }) : null; if(shot) fs.writeFileSync(path.join(OUT, `${slug(rec.name)}-${w}x${h}.png`), Buffer.from(shot.result.data, 'base64'));
  }catch(e){ rec.errors.push('Mérési hiba: ' + e.message.split('\n')[0]); }
  c.off(handler); c.off(onLoad);
  rec.late = [...reqs.values()].slice(lateStart).map(r => (r.type || '?') + ' ' + r.url.slice(0, 90)).slice(0, 5);
  rec.load = { readyMs, loadEventMs:loadEvent, bytes, requests:count, requestsAfterReady:count - countAtReady, lateRequests:rec.late }; rec.consoleErrors = consoleErr; rec.failedRequests = failed;
  rec.external = external; rec.apiCalls = external.filter(x => /^(XHR|Fetch|WebSocket|Ping|EventSource)$/.test(x.type || ''));
  if(rec.run && rec.run.load) rec.run.load.loadEventMs = loadEvent;
  if(rec.run){ rec.checks = M.checks(rec.run, { headless:!GPU }); rec.verdict = M.verdict(rec.run, { headless:!GPU }); }
  return rec;
}
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- statikus átvizsgálás ----------
function staticScan(){
  const kitPath = path.join(PROJECT, 'KIT-FILES.json'); let sync = [];
  try{ sync = JSON.parse(fs.readFileSync(kitPath, 'utf8')).sync || []; }catch(e){}
  const owned = (rel) => sync.some(s => s.endsWith('/') ? rel.startsWith(s) : rel === s);
  const files = []; (function walk(d){ if(!fs.existsSync(d)) return; for(const e of fs.readdirSync(d, { withFileTypes:true })){ const p = path.join(d, e.name);
    if(e.isDirectory()){ if(!['assets', 'node_modules', '.git'].includes(e.name)) walk(p); } else if(/\.(css|html|js)$/.test(e.name) && !/\.min\.js$/.test(e.name)){ const rel = path.relative(PROJECT, p).split(path.sep).join('/'); if(!owned(rel) && fs.statSync(p).size < 600000) files.push({ rel, p }); } } })(WEBROOT);
  const findings = [], names = { ds:new Set(), mod:new Set(), own:new Set() };
  const blank = (t) => t.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  const lineOf = (t, i) => t.slice(0, i).split('\n').length;
  const add = (rule, level, rel, line, text) => findings.push({ rule, level, file:rel, line, text });
  const RAW = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/;
  function scanCss(css, rel, off, whole){   // css: stíluslap-szöveg; off: a sorszám eltolása (html <style>)
    const text = blank(css), re = /([^{}]+)\{([^{}]*)\}/g; let m;
    while((m = re.exec(text))){
      const sel = m[1].trim(), body = m[2]; let pos = m.index + m[1].length + 1;
      for(const decl of body.split(';')){ const at = pos; pos += decl.length + 1; const k = decl.indexOf(':'); if(k < 0) continue;
        const prop = decl.slice(0, k).trim().toLowerCase(), v = decl.slice(k + 1).trim(), line = off + lineOf(text, at + decl.search(/\S|$/)) - 1;
        if(prop.startsWith('--')) continue;
        if(RAW.test(v.replace(/url\([^)]*\)/g, ''))) add('raw-color', 'hiba', rel, line, `nyers szín: ${prop}: ${v.slice(0, 50)}`);
        if(prop === 'font-size' || prop === 'font'){ const px = prop === 'font' ? /(?:^|\s)(\d*\.?\d+)px\b/.exec(v) : /^(\d*\.?\d+)px$/.exec(v), rem = prop === 'font-size' ? /^(\d*\.?\d+)rem$/.exec(v) : null;
          const size = px ? +px[1] : rem ? +rem[1] * 16 : null; if(size != null && size < 12) add('font-size-min', 'hiba', rel, line, `${size} px-es betű (legalább 12): ${sel.slice(0, 40)}`); }
        if(/\bease-in\b(?!-)/.test(v)) add('ease-in', 'figyelmeztetes', rel, line, `ease-in: ${prop} (a belépő mozgásra ease-out illik)`);
        if((prop === 'outline' && /^(none|0)\b/.test(v)) || (prop === 'outline-style' && v === 'none')){
          const ok = sel.split(',').every(s => /:focus-visible|:not\(:focus-visible\)/.test(s) || whole.includes(s.trim().replace(/:(focus|hover|active)\b/g, '') + ':focus-visible'));
          if(!ok) add('outline-none', 'figyelmeztetes', rel, line, `outline:none :focus-visible nélkül: ${sel.slice(0, 40)}`); }
      }
    }
  }
  const classRe = /class(?:Name)?\s*[=:]\s*(?:"([^"]*)"|'([^']*)'|`([^`]*)`)/g, listRe = /classList\.(?:add|toggle|remove)\(\s*(?:'([^']*)'|"([^"]*)")/g;
  const take = (str) => String(str || '').split(/\s+/).filter(n => /^[A-Za-z][\w-]*$/.test(n)).forEach(n => (n.startsWith('ds-') ? names.ds : /^(is|has)-/.test(n) ? names.mod : names.own).add(n));
  for(const f of files){
    const t = fs.readFileSync(f.p, 'utf8'), base = path.basename(f.p);
    if(f.rel.endsWith('.css') && !/^(tokens|fonts)\.css$/.test(base)) scanCss(t, f.rel, 1, blank(t));
    if(f.rel.endsWith('.html')){
      for(const m of t.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) scanCss(m[1], f.rel, lineOf(t, m.index + m[0].indexOf(m[1])), blank(m[1]));
      for(const m of t.matchAll(/\sstyle="([^"]*)"/g)){ const d = m[1]; scanCss('x{' + d + '}', f.rel, lineOf(t, m.index), ''); }
    }
    if(/\.(html|js)$/.test(f.rel)){ for(const m of t.matchAll(classRe)) take(m[1] || m[2] || m[3]); for(const m of t.matchAll(listRe)) take(m[1] || m[2]); }
  }
  const nd = names.ds.size, no = names.own.size;
  return { files:files.map(f => f.rel), findings, classShare:{ dsClasses:nd, ownClasses:no, modifierClasses:names.mod.size, dsSharePct:nd + no ? Math.round(nd / (nd + no) * 100) : null,
    topOwn:[...names.own].sort().slice(0, 15), note:'csak jelentés, nincs küszöb' } };
}

// ---------- összesítés és kimenet ----------
function summarize(pages, scan, started){
  const all = [];   // { scope, id, level, text }
  const runs = pages.filter(p => p.verdict);
  const auditFindings = [];
  pages.forEach(p => { const sc = `${p.name} ${p.viewport.join('×')}`;
    (p.errors || []).forEach(e => all.push({ scope:sc, id:'tool', level:'hiba', text:e }));
    p.consoleErrors.forEach(e => all.push({ scope:sc, id:'konzol-hiba', level:'hiba', text:e }));
    p.failedRequests.forEach(x => all.push({ scope:sc, id:'hibas-keres', level:'hiba', text:`${x.status}: ${x.url}` }));
    p.apiCalls.forEach(x => all.push({ scope:sc, id:'api-hivas', level:'hiba', text:`a játék nem hívhat API-t: ${x.type} ${x.url}` }));
    if(p.verdict) p.verdict.findings.forEach(f => all.push({ scope:sc, id:f.id, level:f.level, text:f.text }));
    if(p.run && p.run.audit) p.run.audit.findings.forEach(f => auditFindings.push(Object.assign({ scope:sc }, f))); });
  scan.findings.forEach(f => all.push({ scope:'statikus', id:f.rule, level:f.level, text:`${f.file}:${f.line} – ${f.text}` }));
  const dsAll = auditFindings.map(f => ({ rule:f.rule, level:f.level })).concat(scan.findings.map(f => ({ rule:f.rule, level:f.level })));
  const ds = M.dsScore(dsAll), perf = runs.length ? Math.min(...runs.map(p => p.verdict.perfScore)) : null;
  const hiba = all.filter(x => x.level === 'hiba').length, warn = all.filter(x => x.level === 'figyelmeztetes').length;
  const toolFailed = all.some(x => x.id === 'tool');   // a mérés maga akadt el (nem lett kész a lap, nem indult a játék): ez nem a játék hibája → 1
  return { scores:{ ds, perf }, counts:{ hiba, figyelmeztetes:warn }, findings:all, toolFailed, exit:toolFailed ? 1 : hiba ? 2 : 0 };
}
function text(report){
  const L = [], r = report, sc = r.scores;
  L.push(`beeco játék-mérés – ${path.basename(r.project)} – ${r.date.slice(0, 16).replace('T', ' ')}`);
  L.push(`FEJ NÉLKÜLI MÉRÉS (${r.headless.gl}, CPU ×${r.headless.cpu}, DPR ${r.headless.dpr}): a számok VERZIÓK ÖSSZEHASONLÍTÁSÁRA valók, NEM telefonszámok. Telefonon: docs/jatek-meres.md 3.`);
  L.push('');
  L.push(`DS megfelelés: ${sc.ds}/100 · Teljesítmény: ${sc.perf == null ? '–' : sc.perf + '/100'}  (hiba: ${r.counts.hiba}, figyelmeztetés: ${r.counts.figyelmeztetes})`);
  r.pages.forEach(p => {
    L.push(''); L.push(`[${p.name} · ${p.viewport.join('×')}]  betöltés ${p.load.readyMs == null ? '–' : p.load.readyMs + ' ms'} · ${Math.round(p.load.bytes / 1024)} KB · ${p.load.requests} kérés (a „ready” után: ${p.load.requestsAfterReady})`);
    (p.checks || []).forEach(c => L.push(`  ${c.pass === null ? 'INFO ' : c.pass ? 'RENDBEN' : (c.level === 'hiba' ? 'HIBA  ' : 'FIGY. ')} ${c.label}: ${c.value == null ? '–' : c.value + ' ' + c.unit}  (${c.limit == null ? 'nincs küszöb' : (c.cmp === '>=' ? '≥ ' : '≤ ') + c.limit + ' ' + c.unit}; ${c.source.split(' – ')[0]})`));
    if(p.audit) L.push(`  DS-mérés: ${Object.entries(p.audit.totals).map(([k, v]) => `${M.RULE_TEXT[k] || k}: ${v}`).join(' · ') || 'nincs találat'}${p.audit.skipped.length ? ' · kihagyva: ' + p.audit.skipped.map(s => `${s.rule} (${s.reason}${s.count ? ', ' + s.count : ''})`).join('; ') : ''}`);
    p.errors.forEach(e => L.push('  HIBA ' + e));
  });
  L.push(''); L.push(`Statikus átvizsgálás: ${r.static.files.length} saját fájl · ds- osztály: ${r.static.classShare.dsSharePct == null ? '–' : r.static.classShare.dsSharePct + '%'} (${r.static.classShare.dsClasses} ds-, ${r.static.classShare.ownClasses} saját; csak jelentés)`);
  const lim = r.findings.filter(f => f.level === 'hiba' || f.level === 'figyelmeztetes').slice(0, 25);
  if(lim.length){ L.push(''); L.push('Találatok (a teljes lista a JSON-ban):'); lim.forEach(f => L.push(`  ${f.level === 'hiba' ? 'HIBA' : 'figy.'} [${f.scope}] ${f.text.slice(0, 160)}`)); if(r.findings.length > 25) L.push(`  … és még ${r.findings.length - 25}`); }
  L.push(''); L.push(`Kilépési kód: ${r.exit}${r.exit === 2 ? ' (van „hiba” szintű találat)' : r.exit === 1 ? ' (a mérés nem futott le végig – nézd a „tool” sorokat; ez nem a játék hibája)' : ''}`);
  return L.join('\n');
}

(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`, started = Date.now(); let c;
  if(OUT) fs.mkdirSync(OUT, { recursive:true });
  try{ c = await launch(); }catch(e){ console.error(e.message); process.exit(1); }
  await c.send('Runtime.enable'); await c.send('Page.enable'); await c.send('Log.enable').catch(() => {});
  const pages = [];
  for(const pg of cfg.pages || []) for(const vp of pg.viewports || [[812, 375], [375, 667]]){ say(`mérés: ${pg.name || pg.url} · ${vp.join('×')} …`); pages.push(await measure(c, base, pg, vp)); }
  const ver = (() => { try{ return fs.readFileSync(path.join(PROJECT, 'VERSION'), 'utf8').trim(); }catch(e){ return null; } })();
  const scan = staticScan(), s = summarize(pages, scan, started);
  const report = { tool:'game-audit', schema:1, date:new Date().toISOString(), project:PROJECT, kitVersion:ver,
    headless:{ chrome:path.basename(findChrome()), gl:GPU ? 'valódi GPU (--gpu)' : 'szoftveres GL (SwiftShader)', cpu:CPU, dpr:DPR, touch:TOUCH, notPhone:true,
      note:'A fej nélküli számok verziók összehasonlítására valók, nem telefonszámok.' },
    scores:s.scores, counts:s.counts, exit:s.exit, findings:s.findings, static:scan,
    pages:pages.map(p => ({ name:p.name, url:p.url, viewport:p.viewport, load:p.load, errors:p.errors, consoleErrors:p.consoleErrors, failedRequests:p.failedRequests, external:p.external, apiCalls:p.apiCalls,
      checks:p.checks || null, verdict:p.verdict || null, audit:p.audit || null, run:p.run ? Object.assign({}, p.run, { audit:undefined }) : null })) };
  const summary = text(report);
  if(OUT){ fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1)); fs.writeFileSync(path.join(OUT, 'summary.txt'), summary + '\n'); }
  if(JSON_ONLY) process.stdout.write(JSON.stringify(report, null, 1) + '\n'); say(summary);
  c.close(); srv.close(); process.exit(s.exit);
})().catch(e => { console.error('game-audit hiba:', e); process.exit(1); });
