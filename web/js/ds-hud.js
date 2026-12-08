// ============================================================
//  beeco design system — JÁTÉKFELÜLET 3D JÁTÉKOKHOZ (DS.hud): a közös váz, hogy minden játékban ugyanott legyen ugyanaz.
//  Állapot: JAVASLAT (docs/javaslatok/46-jatekfelulet-3d.md). Szabályok: docs/jatek-iranyelvek.md 9. · stílus: web/css/ds-hud.css
//
//  const hud = DS.hud.mount(host, {            // host: position:relative doboz, benne a vászon
//    main:{ label:'Bedobom', onTap(){} },      // jobb lent: a képernyő EGYETLEN fő gombja (elhagyható)
//    score:0, time:20, total:20,               // jobb fent: pont és idő (bármelyik elhagyható)
//    say:'Húzd a palackot a jó kukába!',       // bal lent: a méh mondata – képernyőnként egy
//    menu:{ onPause(){}, onResume(){}, onRestart(){}, onHelp(){}, onSettings(){}, onExit(){} },   // bal fent: Menü – megállítja a játékot; ami nincs megadva, annak nincs gombja
//    sky:elem, onPhase(p){}, landscape:true }) // sky: .ds-ghud-sky elem (az idő a jeleneten is látszik) · landscape: állva „fordítsd el”
//  hud.score(50) · hud.time(12) → napszak 1|2|3 · hud.say(szöveg, hangulat) · hud.main(felirat, fn) · hud.main(null)
//  hud.good('Szép! +10')  – legfeljebb három szó, magától eltűnik · hud.retry()  – „Majdnem!”, NEM lép tovább magától → hud.clear()
//  hud.intro({ title, goal, rules:[[ikon, szöveg]], start, onStart }) · hud.end({ stars, title, line, stats:[[ikon, szöveg]], learned, next, onNext })
//  hud.openMenu() · hud.closeMenu() · hud.close() (panel be) · hud.refresh() (a nyitott Menü újraolvassa a hang állapotát) · hud.paused · hud.blocked · hud.panel ('intro'|'end'|'menu'|null) · hud.el · hud.destroy()
//  további beállítás: lowAt (hány mp-nél vajszínű az idő; 0 = soha), silent:true (nincs hang és rezgés), onBlock(igaz|hamis) (álló telefon)
//  Szünet: onPause, ha nyílik a Menü vagy futó kör közben álló helyzetbe fordul a telefon; onResume, ha mindkettő megszűnt. hud.paused: áll-e a játék.
//  Bevezető és kör vége alatt a váz nem szól a játéknak, és az addigi szünet onResume nélkül ér véget: állapotot állíts vele, ne számlálót.
//  A váz a mount() visszatérése előtt soha nem hív vissza; ha álló telefonon jön létre, az első jelzés közvetlenül utána érkezik.
//  Állandó szám jobb fent (javaslat 50): mount(host, { stat:{ icon?, label?, value, onTap? } }) – a játék saját száma pasztillában (a pont és az idő mellett). Ha van onTap, koppintható gomb
//    (is-tap, 44 px, aria-expanded = nyitva van-e a lap); a játék ilyenkor sheet.open()-t hív, csukás után a fókusz ide tér vissza. hud.stat({ label?, value }) frissít (igaz, ha van ilyen pasztilla).
//  Saját menüsor (javaslat 50): menu:{ items:[{ id, label, icon?, toggle?:true, on?:false, disabled?, onTap(on){} }] } – a Folytatás alatt, a beépített gombok előtt; a Menü nyitva marad.
//    Kapcsoló-sornál (toggle) a váz fordítja az állapotot, aria-pressed + „Be / Ki” felirat; az onTap(on) az ÚJ állapotot kapja (sima soré: undefined).
//    hud.item(id, { on, disabled, label }) → igaz, ha van ilyen sor (a nyitott Menüben azonnal látszik; a fókusz marad).
//  Alsó lap (javaslat 50; kell hozzá js/ds-hud-sheet.js + css/ds-hud-sheet.css): hud.sheet({ title, tabs:[{ id, label, render(el), empty? }] (legfeljebb 5), onOpen?, onClose? }) → { open(tabId?), close(), tab(id), refresh(tabId?), el, isOpen }
//    a lapot a stat pasztilla vagy egy menu.items sor nyitja (nincs alsó fogantyú: a négy sarok marad) · részletek: web/js/ds-hud-sheet.js fejléce · hud.sheetOpen: nyitva van-e valamelyik lap. Nyitva a játék áll (ugyanaz az onPause / onResume), és a Menü zárva; hud.close() és a bevezető / kör vége a lapot is zárja.
//  Kell hozzá: js/pics.js, js/ds.js (dsFeedback, dsMood); ha van: js/hang.js (Hang: be / ki), js/i18n.js (tr).
// ============================================================
(function(root){
  const DS = root.DS = root.DS || {};
  const T = (s, v) => typeof root.tr === 'function' ? root.tr(s, v) : s.replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
  const P = n => (typeof pic === 'function' ? pic(n) : '');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const mood = n => (typeof root.dsMood === 'function' ? root.dsMood(n) : 'assets/brand/moods/' + ({ think:'think', love:'love' }[n] || 'action') + '.webp');   // ds.js nélkül: a meglévő képek közül
  const still = () => !!root.document && (document.body.classList.contains('reduce-motion') || (root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
  const sound = () => (typeof beecoHang !== 'undefined' ? beecoHang : null);

  // ---- tiszta segédek (böngésző nélkül is futnak: tests/check-hud.js) ----
  const LIMIT = { words:3, rules:3, stats:3, lowAt:5, goodMs:1400 }, TURN = '(orientation:portrait) and (max-width:600px)';   // TURN: ugyanaz, mint a ds-hud.css-ben
  const clock = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const phase = (s, total) => { const k = total > 0 ? s / total : 1; return k > 0.65 ? 1 : k > 0.3 ? 2 : 3; };   // 1 délelőtt · 2 délután · 3 naplemente
  const words = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;
  const hex = icon => `<i class="ds-ghud-hex" aria-hidden="true">${P(icon)}</i>`;
  const chip = (icon, text, o) => `<span class="ds-cut ds-ghud-chip${o && o.small ? ' is-small' : ''}"${o && o.key ? ` data-hud="${o.key}"` : ''}${o && o.label ? ` role="img" aria-label="${esc(o.label)}"` : ''}>${hex(icon)}<b>${esc(text)}</b></span>`;
  const btn = (label, act, icon) => `<button type="button" class="ds-cut is-tap ds-ghud-btn" data-hud-act="${act}">${icon ? P(icon) : ''}${esc(label)}</button>`;
  const sm = (icon, label, act) => `<button type="button" class="ds-cut is-tap ds-ghud-sm" data-hud-act="${act}">${hex(icon)}${esc(label)}</button>`;
  const stars = (n, max) => `<span class="ds-ghud-stars" role="img" aria-label="${esc(T('{max}-ból {n} csillag', { max, n }))}">${Array.from({ length:max }, (_, i) => P(i < n ? 'star' : 'nostar')).join('')}</span>`;
  const statLabel = st => st.label ? st.label + ': ' + st.value : String(st.value);
  const stat = st => st.onTap ? `<button type="button" class="ds-cut is-tap ds-ghud-chip ds-ghud-stat" data-hud="stat" data-hud-act="stat" aria-expanded="false" aria-label="${esc(statLabel(st))}">${hex(st.icon || 'star')}<b>${esc(st.value)}</b></button>`
    : chip(st.icon || 'star', st.value, { key:'stat', label:statLabel(st) });
  const row = list => `<div class="ds-ghud-row">${list.map(([icon, text]) => chip(icon, text, { small:true })).join('')}</div>`;
  const html = {
    stat,
    frame:o => `<div class="ds-ghud-tl">${sm('menu', T('Menü'), 'menu')}</div>
      <div class="ds-ghud-tr">${o.stat ? stat(o.stat) : ''}${o.score != null ? chip('star', o.score, { key:'score', label:T('Pont: {n}', { n:o.score }) }) : ''}${o.time != null ? chip('timer', clock(o.time), { key:'time', label:T('Idő: {t}', { t:clock(o.time) }) }) : ''}</div>
      <div class="ds-ghud-bl"><img class="ds-ghud-bee" data-hud="bee" src="${esc(o.bee || mood('hello'))}" alt="" width="64" height="64"><p class="ds-cut ds-ghud-bubble" data-hud="say" aria-live="polite">${esc(o.say)}</p></div>
      <div class="ds-ghud-br">${btn(o.main ? o.main.label : '', 'main')}</div>
      <div class="ds-ghud-top" data-hud="top" role="status" aria-live="polite"></div>
      <div class="ds-ghud-scrim" data-hud="scrim" hidden></div><div class="ds-ghud-center" data-hud="center"></div>
      <div class="ds-ghud-turn"><p class="ds-cut ds-ghud-bubble">${esc(T('Fordítsd el a telefont: a játék fektetve fut.'))}</p></div>`,
    feedback:(text, retry) => `<span class="ds-cut ds-ghud-fb${retry ? ' is-retry' : ''}">${P(retry ? 'refresh' : 'check')}${esc(text)}</span>`,
    intro:o => `<div class="ds-cut ds-ghud-panel" role="dialog" aria-modal="true" aria-label="${esc(o.title)}"><div class="ds-ghud-side"><img src="${esc(o.bee || mood(o.mood || 'hello'))}" alt="" width="104" height="104"></div>
      <div class="ds-ghud-col"><h2>${esc(o.title)}</h2><p>${esc(o.goal)}</p>${row((o.rules || []).slice(0, LIMIT.rules))}${btn(o.start || T('Kezdjük!'), 'start')}</div></div>`,
    end:o => `<div class="ds-cut ds-ghud-panel" role="dialog" aria-modal="true" aria-label="${esc(o.title)}"><div class="ds-ghud-side"><img src="${esc(o.bee || mood(o.mood || (o.stars >= 3 ? 'great' : 'good')))}" alt="" width="104" height="104">${o.stars != null ? stars(o.stars, o.maxStars || 3) : ''}</div>
      <div class="ds-ghud-col"><h2>${esc(o.title)}</h2><p>${esc(o.line)}</p>${row((o.stats || []).slice(0, LIMIT.stats))}${o.learned ? `<p class="ds-ghud-learn">${esc(o.learned)}</p>` : ''}${btn(o.next || T('Még egy kör'), 'next')}</div></div>`,
    item:it => `<button type="button" class="ds-cut is-tap ds-ghud-sm ds-ghud-item${it.icon ? ' has-icon' : ''}${it.on ? ' is-on' : ''}" data-hud-act="item" data-hud-item="${esc(it.id)}"${it.toggle ? ` aria-pressed="${!!it.on}"` : ''}${it.disabled ? ' disabled' : ''}>${it.icon ? hex(it.icon) : ''}<span class="ds-ghud-item-label">${esc(it.label)}</span>${it.toggle ? `<b class="ds-ghud-state">${esc(it.on ? T('Be') : T('Ki'))}</b>` : ''}</button>`,
    menu:o => `<div class="ds-cut ds-ghud-panel is-menu" role="dialog" aria-modal="true" aria-label="${esc(T('Szünet'))}"><h2>${esc(T('Szünet'))}</h2>${btn(T('Folytatás'), 'resume', 'play')}
      ${o.items && o.items.length ? `<div class="ds-ghud-items">${o.items.map(html.item).join('')}</div>` : ''}
      <div class="ds-ghud-row">${o.sound != null ? sm(o.sound ? 'sound' : 'mute', o.sound ? T('Hang: be') : T('Hang: ki'), 'sound') : ''}${o.help ? sm('info', T('Súgó'), 'help') : ''}${o.settings ? sm('gear', T('Beállítások'), 'settings') : ''}${o.restart ? sm('refresh', T('Újra'), 'restart') : ''}${o.exit ? sm('home', T('Kilépés'), 'exit') : ''}</div></div>`,
  };

  // ---- a váz felrakása ----
  function mount(host, o){
    o = Object.assign({ say:'' }, o); const M = o.menu || {};
    const el = document.createElement('div'); el.className = 'ds-ghud' + (o.landscape ? ' needs-landscape' : ''); el.innerHTML = html.frame(o); host.appendChild(el);
    const $ = k => el.querySelector(`[data-hud="${k}"]`), mainBtn = el.querySelector('.ds-ghud-br button'), menuBtn = el.querySelector('.ds-ghud-tl button');
    let main = o.main || null, panel = null, cb = {}, held = false, blocked = false, destroyed = false, wasRetry = false, total = o.total || o.time || 0, timer = 0, lastScore = Number(o.score) || 0;
    mainBtn.hidden = !main;
    const seen = {}, items = (Array.isArray(M.items) ? M.items : []).filter(i => { const ok = i && i.id != null && i.id !== '' && i.label && !seen[i.id]; if(i && !ok && root.console) console.warn('DS.hud: a menu.items sorának egyedi id és label kell – kihagyva: ' + (i.id == null ? '?' : i.id)); if(ok) seen[i.id] = 1; return ok; })
      .map(i => Object.assign({}, i, { id:String(i.id), toggle:!!i.toggle, on:!!i.toggle && !!i.on, disabled:!!i.disabled })), fns = []; let sheetOpen = null;
    const setPhase = s => { const p = phase(s, total); el.dataset.time = p; if(o.sky) o.sky.dataset.time = p; if(o.onPhase) o.onPhase(p); return p; };
    if(o.time != null) setPhase(o.time);
    const dismissSheet = () => { if(sheetOpen) sheetOpen.shut({ focus:false, sync:false }); };   // a hívó után maga szinkronizál: így nincs közben onResume
    function show(kind, markup, handlers){
      dismissSheet(); panel = kind; cb = handlers || {}; $('center').innerHTML = markup; $('scrim').hidden = false; el.classList.add('has-panel');
      const first = $('center').querySelector('button'); if(first) first.focus({ preventScroll:true });
    }
    function hide(){ panel = null; cb = {}; $('center').innerHTML = ''; $('scrim').hidden = true; el.classList.remove('has-panel'); }
    // egy helyen dől el, áll-e a játék: nyitott Menü, vagy álló telefon futó kör közben. Bevezető és kör vége alatt nem szól a játéknak.
    function sync(){ if(destroyed) return; const want = panel === 'menu' || !!sheetOpen || (blocked && !panel); if(want === held) return; held = want; if(panel === 'intro' || panel === 'end') return; const fn = want ? M.onPause : M.onResume; if(fn) fn(); }
    const refocus = () => { if(!panel && !destroyed) (main ? mainBtn : menuBtn).focus({ preventScroll:true }); };   // panel után a fókusz nem esik a lap elejére
    const low = o.lowAt == null ? LIMIT.lowAt : o.lowAt;
    const menuMarkup = () => html.menu({ items, sound:sound() ? !sound().muted : null, help:!!M.onHelp, settings:!!M.onSettings, restart:!!M.onRestart, exit:!!M.onExit });
    const findItem = id => [...$('center').querySelectorAll('[data-hud-item]')].find(x => x.dataset.hudItem === id);
    function paint(it){ if(panel !== 'menu') return; const b = findItem(it.id); if(!b) return;   // a gomb helyben frissül: a fókusz és a képernyőolvasó állapota marad
      b.classList.toggle('is-on', it.on); if(it.toggle) b.setAttribute('aria-pressed', String(it.on)); b.disabled = it.disabled; b.querySelector('.ds-ghud-item-label').textContent = it.label; const s = b.querySelector('.ds-ghud-state'); if(s) s.textContent = it.on ? T('Be') : T('Ki'); }
    function tapItem(id){ const it = items.find(i => i.id === id); if(!it || it.disabled) return; if(it.toggle){ it.on = !it.on; paint(it); } if(it.onTap) it.onTap(it.toggle ? it.on : undefined); }
    // az alsó lap (js/ds-hud-sheet.js) ezen keresztül kapcsolódik a vázhoz: egy helyen dől el a szünet és az, hogy Menüből, lapból legfeljebb egy nyitott
    const expanded = on => { const b = $('stat'); if(b && b.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded', String(on)); };
    const hold = { el, menuBtn, mainBtn, get panel(){ return panel; }, get gone(){ return destroyed; }, onDestroy:f => fns.push(f),
      claim(sh){ if(destroyed || panel === 'intro' || panel === 'end') return false; if(sheetOpen && sheetOpen !== sh) sheetOpen.shut({ focus:false, sync:false }); if(panel === 'menu') hide(); sheetOpen = sh; el.classList.add('has-sheet'); expanded(true); sync(); return true; },
      free(sh, sy){ if(sheetOpen !== sh) return; sheetOpen = null; el.classList.remove('has-sheet'); expanded(false); if(sy !== false) sync(); } };
    const api = {
      el, get paused(){ return held; }, get sheetOpen(){ return !!sheetOpen; }, get blocked(){ return blocked; }, get panel(){ return panel; },
      score(n){ const c = $('score'); if(!c) return; c.querySelector('b').textContent = n; c.setAttribute('aria-label', T('Pont: {n}', { n }));
        if(Number(n) > lastScore && !still()){ c.classList.remove('is-pop'); void c.offsetWidth; c.classList.add('is-pop'); } lastScore = Number(n) || 0; },
      time(s, t){ if(t) total = t; const c = $('time'); if(c){ c.querySelector('b').textContent = clock(s); c.setAttribute('aria-label', T('Idő: {t}', { t:clock(s) })); c.classList.toggle('is-low', low > 0 && s <= low && !panel); } return setPhase(s); },
      say(text, m){ $('say').textContent = text; if(m) $('bee').src = mood(m); },
      main(label, fn){ main = label == null ? null : { label, onTap:fn || (main && main.onTap) }; mainBtn.hidden = !main; if(main) mainBtn.textContent = label; },
      good(text){ api.feedback(text, false); }, retry(text){ api.feedback(text || T('Majdnem!'), true); },
      feedback(text, retry){ clearTimeout(timer); if(words(text) > LIMIT.words && root.console) console.warn('DS.hud: a visszajelzés legfeljebb ' + LIMIT.words + ' szó – ' + text);
        $('top').innerHTML = html.feedback(text, retry); if(!o.silent && typeof root.dsFeedback === 'function') root.dsFeedback(retry ? 'try' : 'good');
        wasRetry = !!retry; if(retry) $('bee').src = mood('think'); else timer = setTimeout(api.clear, LIMIT.goodMs); },
      clear(){ clearTimeout(timer); $('top').innerHTML = ''; if(wasRetry){ wasRetry = false; $('bee').src = o.bee || mood('hello'); } },
      intro(p){ show('intro', html.intro(p), { start:p.onStart }); sync(); }, end(p){ api.clear(); show('end', html.end(p), { next:p.onNext }); sync(); },   // nyitott menü fölé is jöhet: a szünet ilyenkor véget ér, onResume nélkül
      openMenu(){ if(panel) return; show('menu', menuMarkup()); sync(); },
      closeMenu(){ if(panel !== 'menu') return; hide(); menuBtn.focus({ preventScroll:true }); sync(); },
      sheet(p){ if(!DS.hud.sheetFor) throw new Error('DS.hud.sheet: töltsd be a js/ds-hud-sheet.js és a css/ds-hud-sheet.css fájlt'); return DS.hud.sheetFor(hold, p); },
      stat(p){ const b = $('stat'); if(!b || !o.stat) return false; o.stat = Object.assign({}, o.stat, p); b.querySelector('b').textContent = o.stat.value; b.setAttribute('aria-label', statLabel(o.stat)); return true; },
      item(id, p){ const it = items.find(i => i.id === String(id)); if(!it) return false; p = p || {}; if('on' in p && it.toggle) it.on = !!p.on; if('disabled' in p) it.disabled = !!p.disabled; if(p.label) it.label = String(p.label); paint(it); return true; },
      close(){ dismissSheet(); hide(); sync(); refocus(); }, refresh(){ if(panel === 'menu') $('center').innerHTML = menuMarkup(); }, destroy(){ destroyed = true; clearTimeout(timer); fns.forEach(f => f()); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); if(mq){ if(mq.removeEventListener) mq.removeEventListener('change', onTurn); else mq.removeListener(onTurn); } el.remove(); },
    };
    function onClick(e){
      const b = e.target.closest('[data-hud-act]'); if(!b || !el.contains(b)) return; const a = b.dataset.hudAct;
      if(a === 'menu') api.openMenu(); else if(a === 'resume') api.closeMenu(); else if(a === 'main'){ if(main && main.onTap) main.onTap(); }
      else if(a === 'sound'){ const H = sound(); if(H){ H.setMuted(!H.muted); b.outerHTML = sm(H.muted ? 'mute' : 'sound', H.muted ? T('Hang: ki') : T('Hang: be'), 'sound'); const s = $('center').querySelector('[data-hud-act="sound"]'); if(s) s.focus({ preventScroll:true }); } }   // csak a gomb cserélődik, a panel nem érkezik újra
      else if(a === 'stat'){ if(o.stat && o.stat.onTap) o.stat.onTap(); }
      else if(a === 'item') tapItem(b.dataset.hudItem);
      else if(a === 'help'){ if(M.onHelp) M.onHelp(); } else if(a === 'settings'){ if(M.onSettings) M.onSettings(); }
      else if(a === 'restart'){ hide(); held = false; if(M.onRestart) M.onRestart(); sync(); refocus(); } else if(a === 'exit'){ hide(); held = false; if(M.onExit) M.onExit(); sync(); refocus(); }
      else if(a === 'start' || a === 'next'){ const fn = cb[a]; hide(); if(fn) fn(); sync(); refocus(); }
    }
    function onKey(e){   // Esc: a menü zár · Tab: a nyitott panelen belül marad
      if(e.key === 'Escape' && panel === 'menu'){ api.closeMenu(); return; }
      if(e.key !== 'Tab' || !panel) return; const at = document.activeElement; if(at && at !== document.body && !el.contains(at)) return;   // a vázon kívüli ablak (pl. Beállítások) fókuszát nem visszük el
      const f = [...$('center').querySelectorAll('button:not([disabled])')]; if(!f.length) return;
      const i = f.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i === f.length - 1 || i < 0 ? 0 : i + 1); e.preventDefault(); f[n].focus();
    }
    // álló telefon (landscape:true): a „fordítsd el” lapka alatt a játék áll – ugyanazt a szünetet kapja, mint a Menünél
    const mq = o.landscape && root.matchMedia ? matchMedia(TURN) : null;
    function onTurn(){ const b = !!mq.matches; if(b === blocked) return; blocked = b; sync(); if(o.onBlock) o.onBlock(b); }
    if(mq){ if(mq.addEventListener) mq.addEventListener('change', onTurn); else mq.addListener(onTurn);
      // ha már állva jön létre: a játéknak csak a mount() visszatérése után szólunk (addig a hud változója még üres nála)
      if(mq.matches){ blocked = true; Promise.resolve().then(() => { if(destroyed || !blocked) return; sync(); if(o.onBlock) o.onBlock(true); }); } }
    el.addEventListener('click', onClick); document.addEventListener('keydown', onKey);
    return api;
  }

  DS.hud = Object.assign(DS.hud || {}, { mount, html, clock, phase, words, LIMIT });   // a ds-hud-sheet.js bármelyik sorrendben betölthető
  if(typeof module !== 'undefined' && module.exports) module.exports = DS.hud;
})(typeof window !== 'undefined' ? window : globalThis);
