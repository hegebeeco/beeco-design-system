#!/usr/bin/env node
// Offline mód (web/sw.js, tools/sw-lista.js) – böngésző nélkül, a valódi service workerrel és hamis tárral:
//  1. egy betöltés = egy kiadás: kiadás után a visszatérő játékos kódja és adata is az új; net nélkül mindkettő a tárból
//  3. szerverhibánál (5xx) a tárolt példány jön; a tárból vett válasz blobból épül; a projekt saját kihagyása él
//  2. a 3D-motor: ha a játéknak van helyi példánya, az van a tárban, és a külsőt nem tölti le előre; ha nincs, a külsőt tölti le
// Futtatás: node tests/check-sw-release.js [játék-mappa]
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..')), SW = fs.readFileSync(path.join(ROOT, 'web/sw.js'), 'utf8');
const ORIGIN = 'https://jatek.test/', ENGINE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', LOCAL = 'js/lib/three.min.js';
const CACHE = 'beeco-' + SW.match(/^const VERSION = '([^']*)'/m)[1];
let fails = 0; const check = (name, ok, got) => { console.log(`  ${ok ? '✓' : '✗'} ${name}${ok ? '' : ' – ' + JSON.stringify(got)}`); if(!ok) fails++; };

// egy service worker hamis böngészővel; server(url, request) → a válasz szövege, vagy hiba, ha nincs net
function worker(server, stored = {}){
  const flags = { skipped:0, claimed:0 }, timers = [], caches = new Map(Object.entries(stored).map(([name, files]) => [name, new Map(Object.entries(files))])), handlers = {}, asked = [], blobs = [];
  const response = (body, type = 'basic', status = 200) => ({ body, status, ok:status < 300, type, redirected:false, clone(){ return response(body, type, status); }, json:async () => JSON.parse(body), blob:async () => { blobs.push(body); return body; } });
  class Req{ constructor(input, init){ const src = typeof input === 'string' ? { url:input, method:'GET', mode:'no-cors', cache:'default', headers:new Map() } : input;
    Object.assign(this, { url:new URL(src.url, ORIGIN).href, method:src.method, mode:src.mode, cache:src.cache, headers:src.headers }, init || {}); } }
  const wrap = m => ({ match:async k => { const v = m.get(String(k.url || k)); return v === undefined ? undefined : response(v); }, put:async (k, r) => { m.set(String(k.url || k), r.body); } });
  const context = { URL, Request:Req, Response:function(body){ return response(body); }, Promise, JSON, Date, setTimeout:(f, ms) => { timers.push([ms, f]); }, console,
    fetch:async (input, init) => { const r = new Req(input, init); asked.push(r.url); const b = await server(r.url, r); return typeof b === 'number' ? response('hiba ' + b, 'basic', b) : response(b); },
    caches:{ open:async n => { if(!caches.has(n)) caches.set(n, new Map()); return wrap(caches.get(n)); }, keys:async () => [...caches.keys()], delete:async n => caches.delete(n) },
    self:{ location:new URL(ORIGIN + 'sw.js'), addEventListener:(t, f) => { handlers[t] = f; }, skipWaiting(){ flags.skipped++; }, clients:{ claim:async () => { flags.claimed++; } } } };
  vm.runInNewContext(SW, context);
  const settle = async type => { let p; handlers[type]({ waitUntil:x => { p = x; } }); await p; };
  return { asked, blobs, caches, flags, fire:() => timers.splice(0).forEach(([, f]) => f()), waits:() => timers.map(t => t[0]), activate:() => settle('activate'),
    install:async () => { await settle('install'); return caches.get(CACHE); },
    get:async (url, init) => { let p; const r = new Req(url, init); handlers.fetch({ request:r, respondWith:x => { p = x; }, waitUntil:() => {} }); return p ? (await p).body : 'nem nyúl hozzá'; } };
}

const FILES = ['js/game.js', 'css/game.css', 'data/game.json', 'index.html'], tick = async () => { for(let i = 0; i < 40; i++) await Promise.resolve(); };
(async () => {
  const old = Object.fromEntries(FILES.map(f => [ORIGIN + f, 'régi'])), offline = async () => { throw new TypeError('nincs net'); };
  // a böngésző saját tára: „default” módban a JS/CSS még a tegnapi, „no-cache” módban megkérdezi a kiszolgálót
  const online = async (url, r) => r.cache === 'no-cache' || r.mode === 'navigate' || /\.json$/.test(url) ? 'új' : 'régi';
  const load = async server => { const w = worker(server, { [CACHE]:old }), got = {}; for(const f of FILES) got[f] = await w.get(ORIGIN + f, f === 'index.html' ? { mode:'navigate' } : {}); return got; };
  const fresh = await load(online), away = await load(offline);
  check('kiadás után, neten: a program, a stílus, az adat és az oldal is az új', FILES.every(f => fresh[f] === 'új'), fresh);
  check('net nélkül: mind a tárolt (egy kiadás)', FILES.every(f => away[f] === 'régi'), away);
  check('kép: a tárból azonnal', await worker(online, { [CACHE]:{ [ORIGIN + 'assets/bee.webp']:'tárolt' } }).get(ORIGIN + 'assets/bee.webp') === 'tárolt', '');
  check('a ranglistához (Supabase) nem nyúl', await worker(online).get('https://x.supabase.co/rest/v1/rpc/y') === 'nem nyúl hozzá', '');

  // szerverhiba és a tárból vett válasz
  check('szerverhiba (503): a tárolt példány jön, nem a hibaoldal', await worker(async () => 503, { [CACHE]:old }).get(ORIGIN + 'js/game.js') === 'régi', '');
  check('szerverhiba, tárolt példány nélkül: a kiszolgáló válasza marad', await worker(async () => 503).get(ORIGIN + 'js/game.js') === 'hiba 503', '');
  check('404-nél nem a tárból ad', await worker(async () => 404, { [CACHE]:old }).get(ORIGIN + 'js/game.js') === 'hiba 404', '');
  { const w = worker(offline, { [CACHE]:{ ...old, [ORIGIN + 'assets/bee.webp']:'tárolt' } }); await w.get(ORIGIN + 'js/game.js'); await w.get(ORIGIN + 'assets/bee.webp').catch(() => {});
    check('a tárból vett választ blobként kiolvasva adja tovább (szemétgyűjtésnél se szakadjon meg)', w.blobs.includes('régi') && w.blobs.includes('tárolt'), w.blobs); }

  // a 3D-motor a két fajta játékban
  const site = files => async url => url.endsWith('/sw-files.json') ? JSON.stringify({ files }) : 'fájl: ' + url;
  for(const [name, files, local] of [['helyi motorral', { 'index.html':'1', [LOCAL]:'2' }, true], ['csak külső motorral', { 'index.html':'1' }, false]]){
    const w = worker(site(files)), stored = await w.install();
    check(`játék ${name}: telepítéskor a ${local ? 'helyi példányt tárolja, a külsőt nem kéri' : 'külsőt tárolja'}`, local ? stored.has(ORIGIN + LOCAL) && !w.asked.includes(ENGINE) : stored.has(ENGINE), [...stored.keys()]);
  }
  { let net = true; const w = worker(async url => { if(!net) throw new TypeError('nincs net'); return 'motor'; }), first = await w.get(ENGINE); net = false;
    check('a külső motor használatkor is a tárba kerül, és net nélkül onnan jön', first === 'motor' && await w.get(ENGINE).catch(() => 'nincs') === 'motor', first); }

  { const w = worker(() => new Promise(() => {}), { [CACHE]:{ [ORIGIN + LOCAL]:'helyi motor' } }); let got = 'vár'; w.get(ENGINE).then(v => { got = v; }); await tick();
    check('Wi-Fi van, internet nincs: a külső motor kérésére azonnal a helyi példány jön', got === 'helyi motor', got); }

  // a türelmi idő, a tárba írás, a határok
  { const w = worker(() => new Promise(() => {}), { [CACHE]:old }); let got = 'vár'; w.get(ORIGIN + 'js/game.js').then(v => { got = v; }); await tick(); const before = got, ms = w.waits(); w.fire(); await tick();
    check('Wi-Fi van, internet nincs: 4 mp türelem után a tárolt program jön', before === 'vár' && ms.join() === '4000' && got === 'régi', [before, ms, got]); }
  { let net = true; const w = worker(async () => { if(!net) throw new TypeError('nincs net'); return 'friss'; }, { [CACHE]:old }); await w.get(ORIGIN + 'js/game.js'); net = false;
    check('a frissen letöltött program a tárba is bekerül', await w.get(ORIGIN + 'js/game.js') === 'friss', ''); }
  check('net nélkül ismeretlen oldalcímre is a játék indul', await worker(offline, { [CACHE]:old }).get(ORIGIN + 'valami?kioszk=1', { mode:'navigate' }) === 'régi', '');
  check('a részleges letöltéshez (hang) és a beküldéshez nem nyúl', await worker(online).get(ORIGIN + 'a.m4a', { headers:new Map([['range', 'bytes=0-']]) }) === 'nem nyúl hozzá' && await worker(online).get(ORIGIN + 'x', { method:'POST' }) === 'nem nyúl hozzá', '');

  // új kiadás települése a régi tár mellé
  { const files = { 'index.html':'1', 'js/a.js':'2', 'js/b.js':'9' }, meta = JSON.stringify({ files:{ 'index.html':'1', 'js/a.js':'2', 'js/b.js':'3' } }), QR = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
    const before = { [ORIGIN + '__beeco-meta']:meta, [ORIGIN + 'index.html']:'régi', [ORIGIN + 'js/a.js']:'régi a', [ORIGIN + 'js/b.js']:'régi b', [ENGINE]:'régi motor' };
    const w = worker(async url => { if(/cdnjs/.test(url)) throw new TypeError('tiltva'); return url.endsWith('/sw-files.json') ? JSON.stringify({ files }) : 'új'; }, { 'beeco-elozo':before }), now = await w.install();
    check('a változatlan fájlt a régi tárból másolja, csak a változottat tölti le', now.get(ORIGIN + 'js/a.js') === 'régi a' && now.get(ORIGIN + 'js/b.js') === 'új' && !w.asked.includes(ORIGIN + 'js/a.js'), [...now]);
    check('a külső motort a régi tárból átveszi, letöltés nélkül', now.get(ENGINE) === 'régi motor' && !w.asked.includes(ENGINE), w.asked);
    check('ha a cdnjs tiltva van, a telepítés akkor is végigér, és azonnal átvesz', !!now.get(ORIGIN + '__beeco-meta') && w.flags.skipped === 1, w.flags);
    await w.activate(); check('átvételkor csak a régi tárat törli, a mostanit nem', [...w.caches.keys()].join() === CACHE && w.flags.claimed === 1, [...w.caches.keys()]);
    const q = worker(site(files)), kept = await q.install(); check('a QR-könyvtár telepítéskor a tárba kerül, és onnan jön', kept.has(QR) && await q.get(QR) === 'fájl: ' + QR && q.asked.filter(u => u === QR).length === 1, q.asked); }

  // a fájllista: a helyi motor rajta van (eldobható kis játékon, a valódi sw-lista.js-szel)
  { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sw-lista-')); try{
      for(const d of ['tools', 'web/js/lib']) fs.mkdirSync(path.join(dir, d), { recursive:true });
      fs.copyFileSync(path.join(ROOT, 'tools/sw-lista.js'), path.join(dir, 'tools/sw-lista.js')); fs.writeFileSync(path.join(dir, 'web/sw.js'), SW); fs.writeFileSync(path.join(dir, 'web', LOCAL), '// motor'); fs.writeFileSync(path.join(dir, 'web/kit.html'), 'kalauz'); fs.writeFileSync(path.join(dir, 'web/index.html'), 'lap');
      execFileSync(process.execPath, [path.join(dir, 'tools/sw-lista.js')], { stdio:'pipe' }); const files = Object.keys(JSON.parse(fs.readFileSync(path.join(dir, 'web/sw-files.json'), 'utf8')).files);
      check('az sw-lista a helyi motort felveszi, a kit kalauz-oldalát nem', files.includes(LOCAL) && !files.includes('kit.html'), files);
      fs.mkdirSync(path.join(dir, 'web/dev')); fs.writeFileSync(path.join(dir, 'web/dev/proba.html'), 'próba'); fs.writeFileSync(path.join(dir, 'tools/sw-lista.config.json'), '{ "skipPrefix": ["dev/"] }');
      execFileSync(process.execPath, [path.join(dir, 'tools/sw-lista.js')], { stdio:'pipe' }); const own = Object.keys(JSON.parse(fs.readFileSync(path.join(dir, 'web/sw-files.json'), 'utf8')).files);
      check('a projekt saját kihagyása (sw-lista.config.json) él, a többi megmarad', !own.includes('dev/proba.html') && own.includes('index.html'), own);
    }finally{ fs.rmSync(dir, { recursive:true, force:true }); } }
  console.log(fails ? `check-sw-release: ${fails} hiba` : 'check-sw-release: rendben'); process.exit(fails ? 1 : 0);
})();
