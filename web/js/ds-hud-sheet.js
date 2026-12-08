// ============================================================
//  beeco design system — ALSÓ LAP a 3D játékfelülethez (DS.hud.sheet): grafikon, lista, sorrend a jelenet takarása nélkül.
//  Állapot: JAVASLAT (docs/javaslatok/50-jatek-lap-menusor.md). Stílus: web/css/ds-hud-sheet.css · a váz: web/js/ds-hud.js (ez egészíti ki)
//
//  const sheet = hud.sheet({                  // hud = DS.hud.mount(…); a lapot a játék egyszer építi fel, aztán nyitja-zárja
//    title:'Ökossági szint',                  // a lap neve (párbeszédablak címe)
//    tabs:[{ id:'merok', label:'Mérők',       // legfeljebb 5 fül; egy fülnél nincs fülsor
//            render(el){ … },                 // a fül tartalmát ide rajzolja; MINDIG újrarajzolódik, ha a fül (újra) megjelenik
//            empty:'Itt jelennek meg a mérők.' }],   // üres fül: ha a render false-t ad, vagy semmit nem írt az elembe
//    onOpen(){}, onClose(){} })               // a játék saját jelzései (a szünet külön: a váz menu.onPause / onResume-ja)
//  sheet.open(tabId?) · sheet.close() · sheet.tab(id) (fülváltás; zárt lapnál a következő nyitás fülét állítja) · sheet.refresh(tabId?) · sheet.destroy() · sheet.el · sheet.isOpen
//  open() → igaz, ha kinyílt (bevezető és kör vége alatt, lebontás után nem nyílik: hamis). tab() → igaz, ha van ilyen fül.
//  Töltés és hiba: a render(el) Promise-t is adhat – amíg függ, „Töltés…” látszik; ha elutasítják (vagy dob), „Nem sikerült betölteni” és Újra gomb.
//  Szabályok: nyitva a játék áll (ugyanaz az onPause / onResume, mint a Menünél; a kettő együtt is egy pár) · a lap és a Menü egyszerre nem lehet nyitva ·
//  csukás: Esc, bezáró gomb, a fejléc lefelé húzása – utána a fókusz a nyitó elemre megy vissza (ha az már nincs, a Menü gombra) ·
//  a lap mögötti jelenet és váz nem kapja a koppintást (inert), de a pont és az idő látszik.
//  Nincs „fogantyú” a váz alján (Kristóf, 2026-12-08): a lapot a jobb fenti koppintható pasztilla (mount stat:{ onTap }), egy menu.items sor vagy a játék saját eleme nyitja.
// ============================================================
(function(root){
  const DS = root.DS = root.DS || {};
  const T = (s, v) => typeof root.tr === 'function' ? root.tr(s, v) : s.replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
  const P = n => (typeof pic === 'function' ? pic(n) : '');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const still = () => !!root.document && (document.body.classList.contains('reduce-motion') || (root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));

  // ---- tiszta segédek (böngésző nélkül is futnak: tests/check-hud.js) ----
  const LIMIT = { tabs:5, minHeight:220, share:0.4, dragPx:64, flickPx:24, flickSpeed:0.5 };   // a magasság a css-ben: max(40%, 220px)
  // a fülek rendbetétele: kell id és label, az id egyedi, legfeljebb LIMIT.tabs; a kihagyottak száma is jön (a hívó figyelmeztet)
  function tabsOf(list){
    const seen = {}, out = []; let dropped = 0;
    for(const t of Array.isArray(list) ? list : []){
      if(!t || t.id == null || t.id === '' || !t.label || seen[t.id] || out.length >= LIMIT.tabs){ dropped++; continue; }
      seen[t.id] = 1; out.push(Object.assign({}, t, { id:String(t.id) }));
    }
    return { tabs:out, dropped };
  }
  // fülsor billentyűi: új sorszám (körbeér), vagy -1, ha a billentyű nem a fülsoré
  function nextTab(i, key, n){
    if(!(n > 0)) return -1;
    if(key === 'ArrowRight' || key === 'ArrowDown') return (i + 1) % n;
    if(key === 'ArrowLeft' || key === 'ArrowUp') return (i - 1 + n) % n;
    if(key === 'Home') return 0; if(key === 'End') return n - 1; return -1;
  }
  // a fejléc lefelé húzása: elég hosszú, vagy rövid, de gyors húzás zár
  const dragCloses = (dy, ms) => dy >= LIMIT.dragPx || (dy >= LIMIT.flickPx && ms > 0 && dy / ms >= LIMIT.flickSpeed);
  const note = (kind, text) => kind === 'loading' ? `<p class="ds-ghud-sheet-note is-loading" role="status">${esc(T('Töltés…'))}</p>`
    : kind === 'error' ? `<div class="ds-cut ds-ghud-sheet-note is-error" role="alert"><p>${esc(T('Nem sikerült betölteni.'))}</p><button type="button" class="ds-cut is-tap ds-ghud-sm" data-sheet="retry">${esc(T('Újra'))}</button></div>`
    : `<p class="ds-ghud-sheet-note is-empty">${esc(text || T('Itt még nincs semmi.'))}</p>`;
  const html = {
    note,
    sheet:(o, id) => `<section class="ds-cut ds-ghud-panel ds-ghud-sheet" role="dialog" aria-modal="true" aria-labelledby="${id}-h">
      <header class="ds-ghud-sheet-head" data-sheet="head"><i class="ds-ghud-sheet-grip" aria-hidden="true"></i><h2 id="${id}-h">${esc(o.title)}</h2>
        <button type="button" class="ds-cut is-tap ds-ghud-sm ds-ghud-sheet-x" data-sheet="close" aria-label="${esc(T('Bezár'))}"><i class="ds-ghud-hex" aria-hidden="true">${P('close')}</i></button></header>
      ${o.tabs.length > 1 ? `<div class="ds-ghud-tabs" role="tablist" aria-label="${esc(o.title)}">${o.tabs.map((t, i) => `<button type="button" class="ds-cut is-tap ds-ghud-tab" role="tab" id="${id}-t${i}" aria-controls="${id}-b" data-sheet="tab" data-i="${i}">${esc(t.label)}</button>`).join('')}</div>` : ''}
      <div class="ds-ghud-sheet-body" id="${id}-b" role="${o.tabs.length > 1 ? 'tabpanel' : 'region'}" tabindex="0" ${o.tabs.length > 1 ? '' : `aria-labelledby="${id}-h"`}></div></section>`,
  };

  // ---- a lap felépítése: a hold a vázé (ds-hud.js mount) ----
  let seq = 0;
  function sheetFor(hold, o){
    o = o || {}; const title = String(o.title || T('Lap')), parsed = tabsOf(o.tabs), tabs = parsed.tabs.length ? parsed.tabs : [{ id:'', label:title }];
    if(root.console){ if(parsed.dropped) console.warn('DS.hud.sheet: legfeljebb ' + LIMIT.tabs + ' fül lehet, egyedi id-vel és label-lel – kihagyva: ' + parsed.dropped); if(!parsed.tabs.length) console.warn('DS.hud.sheet: nincs érvényes fül – üres lap'); }
    const id = 'dsgs' + (++seq), box = document.createElement('div'); box.className = 'ds-ghud-sheetbox'; box.hidden = true; box.innerHTML = html.sheet({ title, tabs }, id); hold.el.appendChild(box);
    const q = s => box.querySelector(s), sheet = q('.ds-ghud-sheet'), head = q('[data-sheet="head"]'), body = q('.ds-ghud-sheet-body'), tabEls = [...box.querySelectorAll('[data-sheet="tab"]')], closeBtn = q('[data-sheet="close"]');
    let open = false, cur = 0, token = 0, opener = null, drag = null, inert = [];
    const self = { shut };   // a váznak (hold) átadott, nem a játéknak szóló fogantyú

    function mark(){ tabEls.forEach((b, i) => { const on = i === cur; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; }); if(tabEls.length) body.setAttribute('aria-labelledby', id + '-t' + cur); }
    function paint(){   // a fül tartalma: rajzolás, töltés, üres, hiba – a késve érkező, már nem aktuális válasz eldobódik
      const t = tabs[cur], my = ++token; body.innerHTML = ''; body.setAttribute('aria-busy', 'false'); body.scrollTop = 0;
      const content = document.createElement('div'); content.className = 'ds-ghud-sheet-content'; body.appendChild(content);
      const show = (kind, text) => { body.querySelectorAll('.ds-ghud-sheet-note').forEach(n => n.remove()); body.setAttribute('aria-busy', String(kind === 'loading')); if(kind) body.insertAdjacentHTML('afterbegin', note(kind, text)); content.hidden = !!kind; };
      const done = v => { if(my !== token) return; const blank = v === false || (!content.childNodes.length && !String(content.textContent || '').trim()); show(blank ? 'empty' : null, t.empty); };
      const fail = e => { if(my !== token) return; if(root.console) console.warn('DS.hud.sheet: a(z) „' + t.label + '” fül nem töltődött be', e); show('error'); };
      if(typeof t.render !== 'function'){ show('empty', t.empty); return; }
      let r; try{ r = t.render(content); }catch(e){ fail(e); return; }
      if(r && typeof r.then === 'function'){ show('loading'); r.then(done, fail); } else done(r);
    }
    function pick(i, focus){ if(!(i >= 0 && i < tabs.length)) return false; cur = i; if(open){ mark(); paint(); if(focus && tabEls[i]) tabEls[i].focus({ preventScroll:true }); } return true; }
    function setInert(on){   // aria-modal: a lap mögötti váz a képernyőolvasónak és a billentyűzetnek is zárva
      if(on){ for(const c of hold.el.children) if(c !== box && !c.hasAttribute('inert')){ c.setAttribute('inert', ''); inert.push(c); } }
      else { inert.forEach(c => c.removeAttribute('inert')); inert = []; } }
    function restore(){ const t = opener; opener = null; const b = t && t.isConnected && t !== document.body && !box.contains(t) ? t : hold.menuBtn; if(b && !hold.gone) b.focus({ preventScroll:true }); }
    function shut(f){   // f: { focus:false → nem ad fókuszt (a hívó ad), sync:false → nem szól a játéknak a szünetről (a hívó szinkronizál) }
      if(!open) return; f = f || {}; open = false; token++; box.hidden = true; sheet.style.transform = ''; drag = null; setInert(false); document.removeEventListener('keydown', onKey);
      hold.free(self, f.sync); if(f.focus !== false) restore(); if(o.onClose) o.onClose(); }

    function onKey(e){   // Esc zár · Tab a lapon belül marad; a vázon kívüli ablak (pl. Beállítások) fókuszát nem visszük el
      const at = document.activeElement; if(at && at !== document.body && !box.contains(at)) return;
      if(e.key === 'Escape'){ e.preventDefault(); api.close(); return; }
      if(e.key !== 'Tab') return; const f = [...sheet.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(x => !x.hidden && !x.closest('[hidden]'));
      if(!f.length) return; const i = f.indexOf(at), n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i === f.length - 1 || i < 0 ? 0 : i + 1); e.preventDefault(); f[n].focus();
    }
    box.addEventListener('click', e => { const b = e.target.closest('[data-sheet]'); if(!b || !box.contains(b)) return; const a = b.dataset.sheet;
      if(a === 'close') api.close(); else if(a === 'tab') pick(Number(b.dataset.i), true); else if(a === 'retry') paint(); });
    box.addEventListener('keydown', e => { if(!e.target.closest || !e.target.closest('[role="tablist"]')) return; const n = nextTab(cur, e.key, tabs.length); if(n < 0) return; e.preventDefault(); pick(n, true); });
    // a fejléc lefelé húzása zár; „Kevesebb mozgás” mellett a lap nem követi az ujjat, de a döntés ugyanaz
    head.addEventListener('pointerdown', e => { if(e.button > 0 || (e.target.closest && e.target.closest('button'))) return; drag = { y:e.clientY, t:e.timeStamp }; if(head.setPointerCapture) try{ head.setPointerCapture(e.pointerId); }catch(x){} sheet.classList.add('is-dragging'); });
    head.addEventListener('pointermove', e => { if(!drag) return; const dy = Math.max(0, e.clientY - drag.y); if(!still()) sheet.style.transform = dy ? `translateY(${dy}px)` : ''; });
    const drop = e => { if(!drag) return; const dy = Math.max(0, e.clientY - drag.y), go = e.type === 'pointerup' && dragCloses(dy, e.timeStamp - drag.t); drag = null; sheet.classList.remove('is-dragging'); sheet.style.transform = ''; if(go) api.close(); };
    head.addEventListener('pointerup', drop); head.addEventListener('pointercancel', drop);

    const api = {
      get el(){ return box; }, get isOpen(){ return open; },
      open(tabId){
        if(open){ if(tabId != null) api.tab(tabId); return true; }
        if(tabId != null){ const i = tabs.findIndex(t => t.id === String(tabId)); if(i < 0){ if(root.console) console.warn('DS.hud.sheet: nincs ilyen fül: ' + tabId); } else cur = i; }
        const prev = document.activeElement; if(!hold.claim(self)) return false;   // a Menü ilyenkor már be van zárva, a szünet nem szakad meg
        opener = prev; open = true; box.hidden = false; setInert(true); mark(); paint(); document.addEventListener('keydown', onKey);
        (tabEls[cur] || closeBtn).focus({ preventScroll:true }); if(o.onOpen) o.onOpen(); return true; },
      close(){ shut({ focus:true }); },
      tab(tabId){ const i = tabs.findIndex(t => t.id === String(tabId)); if(i < 0) return false; return pick(i, false); },
      refresh(tabId){ if(!open || (tabId != null && tabs[cur].id !== String(tabId))) return; paint(); },
      destroy(){ if(open) shut({ focus:false }); document.removeEventListener('keydown', onKey); token++; box.remove(); },   // pl. ha a játék szintenként újraépíti a lapot
    };
    hold.onDestroy(() => { document.removeEventListener('keydown', onKey); open = false; token++; box.remove(); });
    mark(); return api;
  }

  DS.hud = Object.assign(DS.hud || {}, { sheetFor, sheetHtml:html, sheetLimit:LIMIT, tabsOf, nextTab, dragCloses });
  if(typeof module !== 'undefined' && module.exports) module.exports = DS.hud;
})(typeof window !== 'undefined' ? window : globalThis);
