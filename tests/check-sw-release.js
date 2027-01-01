#!/usr/bin/env node
// Egy betöltés = egy kiadás: kiadás után a visszatérő játékos kódja és adata is az új (net nélkül mindkettő a tárból).
// Futtatás: node tests/check-sw-release.js [játék-mappa vagy sw.js]   – alapból ennek a repónak a web/sw.js-e
const fs = require('fs'), path = require('path'), vm = require('vm');
const arg = process.argv[2] || path.join(__dirname, '..'), file = arg.endsWith('.js') ? arg : path.join(arg, 'web/sw.js');
const ORIGIN = 'https://jatek.test/', FILES = ['js/game.js', 'css/game.css', 'data/game.json', 'index.html'];
let fails = 0;
const check = (name, ok, got) => { console.log(`  ${ok ? '✓' : '✗'} ${name}${ok ? '' : ' – ' + got}`); if(!ok) fails++; };

// egy megnyitás a tegnapi tárral („régi”), miközben a szerveren már az új kiadás van („új”)
async function load(online){
  const store = new Map(FILES.map(f => [ORIGIN + f, 'régi'])), handlers = {};
  const response = body => ({ body, ok:true, type:'basic', redirected:false, clone(){ return response(body); } });
  const cache = { match:async k => store.has(String(k)) ? response(store.get(String(k))) : undefined, put:async (k, r) => { store.set(String(k), r.body); } };
  class FakeRequest{
    constructor(input, init){
      const src = typeof input === 'string' ? { url:input, method:'GET', mode:'no-cors', cache:'default', headers:new Map() } : input;
      Object.assign(this, { url:new URL(src.url, ORIGIN).href, method:src.method, mode:src.mode, cache:src.cache, headers:src.headers }, init || {});
    }
  }
  // a böngésző saját tára: „default” módban a friss fejlécű JS/CSS még a régi, „no-cache” módban megkérdezi a szervert
  const fetch = async r => { if(!online) throw new TypeError('offline'); return response(r.cache === 'no-cache' || r.mode === 'navigate' || /\.json$/.test(r.url) ? 'új' : 'régi'); };
  const context = { URL, Request:FakeRequest, Response:function(){}, Promise, setTimeout:() => 0, console, fetch,
    caches:{ open:async () => cache, keys:async () => [], delete:async () => true },
    self:{ location:new URL(ORIGIN + 'sw.js'), addEventListener:(type, fn) => { handlers[type] = fn; } } };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), context);
  const got = {};
  for(const f of FILES){
    let answer;
    handlers.fetch({ request:new FakeRequest(ORIGIN + f, f === 'index.html' ? { mode:'navigate' } : {}), respondWith:p => { answer = p; }, waitUntil:() => {} });
    got[f] = answer ? (await answer).body : (await fetch(new FakeRequest(ORIGIN + f))).body;
  }
  return got;
}

(async () => {
  const online = await load(true), offline = await load(false);
  check('kiadás után, neten: a program, a stílus, az adat és az oldal is az új', FILES.every(f => online[f] === 'új'), JSON.stringify(online));
  check('net nélkül: mind a tárolt (egy kiadás)', FILES.every(f => offline[f] === 'régi'), JSON.stringify(offline));
  console.log(fails ? `check-sw-release: ${fails} hiba` : 'check-sw-release: rendben'); process.exit(fails ? 1 : 0);
})();
