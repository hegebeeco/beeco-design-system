// ============================================================
//  SW-GC PRÓBA – megszakad-e egy tárból kiszolgált fájl, ha a service worker szemétgyűjtője betöltés közben fut?
//
//  node tools/sw-gc-check.js            → a smoke.config.json oldalait tölti be service workeren át (2 kör)
//  node tools/sw-gc-check.js --rounds 5 → több kör
//
//  Miért kell: a Chrome a Cache Storage-ból vett választ „élő csőként” (stream) adja át az oldalnak. Ha a service
//  worker szemétgyűjtője (GC) akkor fut le, amikor az oldal még nem olvasta végig, a kérés net::ERR_ABORTED-del
//  megszakad, a <script> csendben kimarad, és a ráépülő játék „… is not defined” hibával nem indul. Élesben ez ritka
//  és véletlenszerű, főleg a service worker telepítése utáni ELSŐ betöltést érinti (a tools/smoke.js kioszk-oldalán
//  jött elő) – ez a próba SZÁNDÉKOSAN kiváltja: a betöltés alatt
//  ~10 ms-onként szemétgyűjtést kényszerít a service workerben (DevTools: HeapProfiler.collectGarbage).
//  A web/sw.js ezért blobból épített választ ad (blobBacked) – azt a böngésző tartja életben, nem a service worker.
//
//  Hibának számít: bármely megszakadt/sikertelen kérés, ki nem szolgált <script>, JS-kivétel, hibanapló → 1-es kód.
//  A szerver és a Chrome-kapcsolók ugyanazok, mint a tools/smoke.js-ben. Ne futtasd más fej nélküli eszközzel egyszerre.
// ============================================================
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), { spawn } = require('child_process');
const { findChrome } = require('./headless.js');
const REPO = path.join(__dirname, '..'), ROOT = path.join(REPO, 'web');
const CFG = JSON.parse(fs.readFileSync(path.join(REPO, 'smoke.config.json'), 'utf8'));
const PAGES = CFG.pages, READY = CFG.ready || "typeof openMenu === 'function'";
const argOf = (name, def) => { const i = process.argv.indexOf(name); return i > 0 ? +process.argv[i + 1] : def; };
const ROUNDS = argOf('--rounds', 2), GC_EVERY_MS = 10, MIN_GC_PER_LOAD = 20, LIMIT_MIN = 5;
const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.png':'image/png',
  '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.glb':'model/gltf-binary' };

// ---------- statikus szerver, a Netlify CSP-jével (mint a tools/smoke.js) ----------
const CSP = (fs.readFileSync(path.join(REPO, 'netlify.toml'), 'utf8').match(/Content-Security-Policy\s*=\s*"([^"]+)"/) || [])[1];
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if(p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, path.normalize(p));
  if(!f.startsWith(ROOT)){ res.writeHead(403); res.end(); return; }
  fs.readFile(f, (err, buf) => {
    if(err){ res.writeHead(404); res.end(); return; }
    if(p === '/index.html' && !buf.includes('js/offline.js')) buf = Buffer.from(buf.toString().replace('</body>', '<script src="js/offline.js"></script></body>'));
    const h = { 'Content-Type':TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control':'no-cache' };
    if(CSP) h['Content-Security-Policy'] = CSP;
    res.writeHead(200, h); res.end(buf);
  });
});

const sleep = ms => new Promise(r => setTimeout(r, ms));
let chrome, profileDir;
function finish(code){ try{ chrome && chrome.kill('SIGKILL'); }catch(e){} try{ profileDir && fs.rmSync(profileDir, { recursive:true, force:true }); }catch(e){} process.exit(code); }
setTimeout(() => { console.error(`HIBA: az SW-GC próba ${LIMIT_MIN} perc alatt sem végzett – leállítom.`); finish(1); }, LIMIT_MIN * 60 * 1000).unref();

// egy DevTools-kapcsolat (oldal vagy service worker): send(method, params) + eseménykezelő
async function connect(wsUrl, onEvent){
  const ws = new WebSocket(wsUrl); await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let nextId = 0; const pending = new Map();
  ws.onmessage = ev => { const msg = JSON.parse(ev.data); if(msg.id && pending.has(msg.id)){ pending.get(msg.id)(msg); pending.delete(msg.id); } else if(onEvent) onEvent(msg); };
  return { send:(method, params = {}) => new Promise(r => { const id = ++nextId; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); }), close:() => ws.close() };
}

srv.listen(0, '127.0.0.1', async () => {
  const port = srv.address().port, base = `http://127.0.0.1:${port}`, debugPort = 9300 + Math.floor(Math.random() * 500);
  profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sw-gc-'));
  const args = ['--headless', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profileDir}`, '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--hide-scrollbars', '--window-size=1280,800', '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check', '--mute-audio'];
  if(process.platform === 'linux') args.push('--no-sandbox', '--disable-dev-shm-usage');
  chrome = spawn(findChrome(), [...args, 'about:blank'], { stdio:'ignore' });
  process.on('exit', () => { try{ chrome.kill('SIGKILL'); }catch(e){} });
  for(const sig of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(sig, () => process.exit(1));
  const listTargets = async () => (await fetch(`http://127.0.0.1:${debugPort}/json`)).json();
  let targets; for(let i = 0; i < 300; i++){ try{ targets = await listTargets(); if(targets.find(t => t.type === 'page')) break; }catch(e){} await sleep(100); }

  let errors = [], requests = new Map();
  const page = await connect(targets.find(t => t.type === 'page').webSocketDebuggerUrl, msg => {
    const p = msg.params;
    if(msg.method === 'Runtime.exceptionThrown'){ const d = p.exceptionDetails; errors.push('JS-kivétel: ' + (d.exception?.description || d.text).split('\n')[0] + ' @' + (d.url || '').split('/').pop() + ':' + d.lineNumber); }
    else if(msg.method === 'Log.entryAdded' && p.entry.level === 'error') errors.push('hibanapló: ' + p.entry.text + ' ' + (p.entry.url || ''));
    else if(msg.method === 'Network.requestWillBeSent') requests.set(p.requestId, { url:p.request.url, type:p.type });
    else if(msg.method === 'Network.responseReceived'){ const r = requests.get(p.requestId); if(r) r.viaWorker = !!p.response.fromServiceWorker; }
    else if(msg.method === 'Network.loadingFinished'){ const r = requests.get(p.requestId); if(r) r.finished = true; }
    else if(msg.method === 'Network.loadingFailed'){ const r = requests.get(p.requestId); if(r) r.failure = p.errorText + (p.canceled ? ' (megszakítva)' : ''); }
  });
  const evaluate = async expr => { const r = await page.send('Runtime.evaluate', { expression:expr, awaitPromise:true, returnByValue:true }); const ex = r.result?.exceptionDetails; if(ex) throw new Error(ex.exception?.description || ex.text); return r.result?.result?.value; };
  for(const domain of ['Runtime', 'Page', 'Log', 'Network']) await page.send(domain + '.enable');

  async function load(url){
    errors = []; requests = new Map();
    try{ await evaluate('window.__swGcOld = 1'); }catch(e){}
    await page.send('Page.navigate', { url });
    let ready = false;
    for(let i = 0; i < 200 && !ready; i++){ await sleep(100); try{ ready = await evaluate(`!window.__swGcOld && document.readyState === 'complete' && (${READY})`); }catch(e){} }
    await sleep(1500);
    return ready;
  }

  // 1) első betöltés hálózatról, és megvárjuk, míg a service worker mindent a tárba tett
  if(!(await load(base + PAGES[0][1]))){ console.error('HIBA: az első oldal nem töltődött be.'); finish(1); }
  const offlineState = await evaluate(`Promise.race([beecoOffline.ready, new Promise(r => setTimeout(() => r(null), 90000))])`);
  if(!offlineState || !offlineState.cached){ console.error('HIBA: a service worker 90 mp alatt nem töltött le mindent: ' + JSON.stringify(offlineState)); finish(1); }

  // 2) a service worker DevTools-kapcsolata: innen kényszerítjük a szemétgyűjtést
  const workerTarget = (await listTargets()).find(t => t.type === 'service_worker' && t.url.startsWith(base));
  if(!workerTarget){ console.error('HIBA: nem találom a service worker DevTools-célpontját – a próba így semmit nem bizonyítana.'); finish(1); }
  const worker = await connect(workerTarget.webSocketDebuggerUrl);

  // 3) minden oldal betöltése a service workeren át, közben folyamatos szemétgyűjtés
  let problems = 0;
  for(let round = 1; round <= ROUNDS; round++) for(const [name, pagePath] of PAGES){
    let collecting = true, gcCount = 0;
    const gcLoop = (async () => { while(collecting){ await worker.send('HeapProfiler.collectGarbage'); gcCount++; await sleep(GC_EVERY_MS); } })();
    const ready = await load(base + pagePath);
    collecting = false; await Promise.race([gcLoop, sleep(3000)]);
    const all = [...requests.values()];
    const failed = all.filter(r => r.failure);
    // minden <script src> kapott-e teljes választ? (a megszakadt szkriptet a böngésző nem mindig kéri újra)
    const scriptTags = await evaluate(`[...document.querySelectorAll('script[src]')].map(s => s.src)`);
    const finishedUrls = new Set(all.filter(r => r.finished).map(r => r.url));
    const missing = scriptTags.filter(src => !finishedUrls.has(src));
    const viaWorker = all.filter(r => r.viaWorker).length;
    const issues = [];
    if(!ready) issues.push('az oldal nem lett kész');
    if(!viaWorker) issues.push('egy kérés sem ment a service workeren át');
    if(gcCount < MIN_GC_PER_LOAD) issues.push(`csak ${gcCount} kényszerített szemétgyűjtés futott (legalább ${MIN_GC_PER_LOAD} kell)`);
    if(failed.length) issues.push(`${failed.length} megszakadt/sikertelen kérés, pl. ${failed.slice(0, 3).map(r => r.url.replace(base, '') + ' – ' + r.failure).join('; ')}`);
    if(missing.length) issues.push(`${missing.length} <script> nem töltődött be, pl. ${missing.slice(0, 3).map(u => u.replace(base, '')).join(', ')}`);
    if(errors.length) issues.push(`${errors.length} hiba, pl. ${errors.slice(0, 3).join(' | ').slice(0, 300)}`);
    console.log(`${issues.length ? '✗' : '✓'} ${round}. kör · ${name} (${pagePath}): ${all.length} kérés, ${viaWorker} a service workeren át, ${gcCount} kényszerített szemétgyűjtés` + (issues.length ? '\n    ' + issues.join('\n    ') : ''));
    problems += issues.length;
  }
  worker.close(); page.close(); srv.close();
  console.log(problems ? `\nSW-GC próba: HIBA (${problems}) – a service worker válaszai megszakadnak szemétgyűjtéskor (lásd web/sw.js blobBacked).` : '\nSW-GC próba: rendben – szemétgyűjtés közben sem szakadt meg egy kérés sem.');
  finish(problems ? 1 : 0);
});
