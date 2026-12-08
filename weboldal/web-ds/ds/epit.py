"""Web DS (fő forrás) – ellenőrzés, szekcióképek és a Kézikönyv nézete.

A web DS forrása ez a mappa (README.md): elemek.json, szekciok.json, hatterek.json, mozgas.json, seo.json, sablonok.json,
a mért adatok meres.json-ban, a szekcióképek kepek/<szekció>-<nézet>.webp néven. A Webflow-leltár a ../leltar/ mappában.

  python3 weboldal/web-ds/ds/epit.py --check              # adatok, képek, források és a Webflow-komponensek teljessége
  python3 weboldal/web-ds/ds/epit.py --kepek <mappa>      # a szekciokep.cjs kimenetéből: kepek/*.webp + meres.json
  python3 weboldal/web-ds/ds/epit.py --nezet <ki.html>    # HTML-töredék a Kézikönyv Web DS fülére (nem commitoljuk)

Kód-azonosítók angolul (G1); a JSON-kulcsok és a felület szövege magyar (a repó meglévő konvenciója).
"""
from html import escape as e
import json, pathlib, re, subprocess, sys, tempfile

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parents[2]
IMAGES = HERE / 'kepek'
VIEWS = ('asztal', 'tablet', 'mobil')
VIEW_LABEL = {'asztal': 'Asztal · 1440', 'tablet': 'Tablet · 768', 'mobil': 'Mobil · 390'}
STATUSES = {'hivatalos', 'elteres', 'javaslat', 'regi'}
STATUS_LABEL = {'hivatalos': 'Hivatalos', 'elteres': 'Eltérés, döntés kell', 'javaslat': 'Jóváhagyásra vár', 'regi': 'Régi minta'}
RGB_TO_BG = {'rgb(255, 248, 231)': 'krem', 'rgb(255, 255, 255)': 'feher', 'rgb(240, 243, 236)': 'zold',
             'rgb(254, 238, 187)': 'vaj', 'rgb(47, 55, 30)': 'sotet', 'rgba(0, 0, 0, 0)': 'krem'}


def load(name):
    return json.loads((HERE / name).read_text())


def data():
    return {k: load(k + '.json') for k in ('elemek', 'szekciok', 'hatterek', 'mozgas', 'seo', 'sablonok')}


# ---------- mérésből: képek és meres.json ----------
def pixelate(png, width, block=20):
    """The repo is public: a section showing private persons (name, face, e-mail) keeps only its layout (kep.takar)."""
    from PIL import Image  # only needed for --kepek, not for --check (CI)
    im = Image.open(png).convert('RGB')
    im = im.resize((width, max(1, round(im.height * width / im.width))))
    small = im.resize((max(1, im.width // block), max(1, im.height // block)), Image.BILINEAR)
    out = pathlib.Path(tempfile.mkstemp(suffix='.png')[1])
    small.resize(im.size, Image.NEAREST).save(out)
    return out


def import_images(src):
    src = pathlib.Path(src)
    index = json.loads((src / 'szekciok.json').read_text())
    by_key = {(x['oldal'], x['sorrend'], x['nezet']): x for x in index}
    d = data()
    widths = {v: d['szekciok']['nezetek'][v]['kep'] for v in VIEWS}
    IMAGES.mkdir(exist_ok=True)
    missing = []
    for s in d['szekciok']['szekciok']:
        for view in VIEWS:
            row = by_key.get((s['kep']['oldal'], s['kep']['sorrend'], view))
            if not row:
                missing.append(f"{s['id']} {view}")
                continue
            out = IMAGES / f"{s['id']}-{view}.webp"
            png = src / row['fajl']
            if s['kep'].get('takar'):
                png = pixelate(png, widths[view])
            subprocess.run(['cwebp', '-quiet', '-q', '70', '-resize', str(widths[view]), '0', str(png), '-o', str(out)], check=True)
    pages = {}
    for x in index:
        page = pages.setdefault(x['oldal'], {'ut': x['ut'], 'szekciok': {}})
        sec = page['szekciok'].setdefault(x['sorrend'], {'sorrend': x['sorrend'], 'nev': x['nev'], 'hatter': RGB_TO_BG.get(x['hatter'], x['hatter']), 'magassag': {}, 'jelzok': []})
        sec['magassag'][x['nezet']] = x['h']
        if x['kilog']:
            sec['jelzok'].append(f"{x['nezet']}: belső túlnyúlás {x['kilog']} px")
        if x['torott']:
            sec['jelzok'].append(f"{x['nezet']}: törött kép ({x['torott']})")
    meres = {'_leiras': 'Generált (epit.py --kepek a szekciokep.cjs kimenetéből). Oldalanként a szekciók sorrendje, háttere, magassága nézetenként és a gépi jelzők.',
             'datum': __import__('datetime').date.today().isoformat(), 'alap': 'https://beeco-weboldal.webflow.io',
             'oldalak': {k: {'ut': v['ut'], 'szekciok': [v['szekciok'][n] for n in sorted(v['szekciok'])]} for k, v in pages.items()}}
    (HERE / 'meres.json').write_text(json.dumps(meres, ensure_ascii=False, indent=1) + '\n')
    print(f'{len(list(IMAGES.glob("*.webp")))} kép, {len(pages)} mért oldal; hiányzik: {missing or "semmi"}')
    return 1 if missing else 0


def background_findings(meres):
    """H2 (vaj csak a nyitóban, kivéve a fo- záró letöltést és a beeboltot) és H3 (legfeljebb egy sötét szekció) a mért oldalakon."""
    out = []
    for key, page in meres['oldalak'].items():
        secs = page['szekciok']
        dark = [s['sorrend'] for s in secs if s['hatter'] == 'sotet']
        if len(dark) > 1:
            out.append(f"{page['ut']}: {len(dark)} sötét szekció ({', '.join(map(str, dark))}.) – H3 legfeljebb egyet enged")
        fo_page = any(s['nev'] in ('hero', 'most-fut') for s in secs)
        butter = [s for s in secs[1:] if s['hatter'] == 'vaj' and not (fo_page and s['nev'] in ('letoltes', 'beebolt'))]
        if butter:
            out.append(f"{page['ut']}: vaj háttér a nyitón kívül ({', '.join(str(s['sorrend']) + '. ' + s['nev'] for s in butter)}) – H2")
        for s in secs:
            for j in s['jelzok']:
                if 'törött' in j:
                    out.append(f"{page['ut']} {s['sorrend']}. {s['nev']}: {j}")
    return out


# ---------- ellenőrzés ----------
def source_paths(text):
    return [m for m in re.findall(r'(?:docs|weboldal|tokens|termek|tools|tests|grafika|\.claude)/[\w./-]+\.\w+', text)]


def class_owners(d):
    """Each live family class -> the DS element or section that owns it (osztalyterkep.json; README: Osztálytérkép)."""
    usage_file = HERE.parent / 'leltar' / 'hasznalat.json'
    if not usage_file.exists():
        return None, ['hiányzik a leltar/hasznalat.json (teszt/osztalyhasznalat.cjs)']
    usage, cmap = json.loads(usage_file.read_text())['osztalyok'], load('osztalyterkep.json')
    rows = d['elemek']['elemek'] + d['szekciok']['szekciok']
    ids, problems = {r['id'] for r in rows}, []
    exact = {r['minta']: r['cel'] for r in cmap['szabalyok'] if not r['minta'].endswith('*')}
    prefix = sorted(((r['minta'][:-1], r['cel']) for r in cmap['szabalyok'] if r['minta'].endswith('*')), key=lambda x: -len(x[0]))
    for r in cmap['szabalyok']:
        if r['cel'] not in ids:
            problems.append(f'osztálytérkép: ismeretlen cél {r["cel"]} ({r["minta"]})')
    mention = {}
    for r in rows:
        for c in re.findall(r'\b(?:ds|fo|fs|cs|ov|af|bc)-[\w-]+', r.get('osztaly', '') + ' ' + r.get('webflow', '')):
            mention.setdefault(c.rstrip('-'), r['id'])

    def direct(c):
        if c in exact:
            return exact[c]
        for pre, cel in prefix:
            if c.startswith(pre):
                return cel
        return mention.get(c) or (c if c in ids else None)

    owners = {}

    def owner(c, seen=()):
        if c in owners:
            return owners[c]
        own = direct(c)
        if not own and c in usage and c not in seen:  # the nearest family ancestor decides, unless it is only a frame (keret)
            for g, _ in sorted(usage[c]['gazda'].items(), key=lambda x: -x[1]):
                go = owner(g, seen + (c,)) if g != '-' else None
                if go and go not in cmap['keret']:
                    own = go
                    break
        if not seen:
            owners[c] = own
        return own

    for c, info in usage.items():
        if not owner(c):
            problems.append(f'gazdátlan osztály: {c} ({info["db"]} db, pl. {info["oldalak"][0]})')
    return owners, problems


def check():
    d, problems = data(), []
    ids = set()
    for kind, rows in (('elem', d['elemek']['elemek']), ('szekció', d['szekciok']['szekciok']), ('mozgás', d['mozgas']['mozgasok'])):
        for r in rows:
            if r['id'] in ids:
                problems.append(f'kétszer szereplő azonosító: {r["id"]}')
            ids.add(r['id'])
            if r.get('statusz') not in STATUSES:
                problems.append(f'{kind} {r["id"]}: ismeretlen statusz {r.get("statusz")}')
            if r.get('statusz') == 'elteres' and not r.get('megjegyzes'):
                problems.append(f'{kind} {r["id"]}: eltérés megjegyzés nélkül')
    backgrounds = {h['id'] for h in d['hatterek']['hatterek']}
    for s in d['szekciok']['szekciok']:
        if s['csalad'] not in ('ds', 'fo'):
            problems.append(f'{s["id"]}: család csak ds vagy fo')
        if s['hatter'] not in backgrounds:
            problems.append(f'{s["id"]}: ismeretlen háttér {s["hatter"]}')
        if set(s['reszponziv']) != set(VIEWS):
            problems.append(f'{s["id"]}: a reszponzív leírás nem mindhárom nézetre van meg')
        if not s.get('webflow'):
            problems.append(f'{s["id"]}: nincs Webflow-forrás')
        for view in VIEWS:
            if not (IMAGES / f'{s["id"]}-{view}.webp').exists():
                problems.append(f'{s["id"]}: hiányzik a kép ({view})')
    for el in d['elemek']['elemek']:
        if not el.get('webflow'):
            problems.append(f'{el["id"]}: nincs Webflow-forrás')
    for m in d['mozgas']['mozgasok']:
        if not m.get('csokkentett'):
            problems.append(f'mozgás {m["id"]}: nincs csökkentett mozgású viselkedés')
    for t in d['seo']['oldaltipusok']:
        if not t['jsonld']:
            problems.append(f'oldaltípus {t["id"]}: nincs JSON-LD')
    kinds = d['sablonok']['ds_fajta']
    sys.path.insert(0, str(HERE.parent))
    from organisms import TEMPLATES  # the ds- template rules stay in one place
    for tpl in d['sablonok']['sablonok']:
        seq = tpl.get('sorrend') or [kinds[k] for k in TEMPLATES[tpl['id']]]
        for sid in seq:
            if sid not in ids:
                problems.append(f'sablon {tpl["id"]}: ismeretlen szekció {sid}')
    # every Webflow component of the inventory has a place in the DS
    inventory = HERE.parent / 'leltar' / 'komponensek.json'
    if inventory.exists():
        text = (HERE / 'elemek.json').read_text() + (HERE / 'szekciok.json').read_text()
        for c in json.loads(inventory.read_text())['komponensek']:
            if c['id'] not in text:
                problems.append(f'Webflow-komponens nincs a DS-ben: {c["name"]} ({c["id"]})')
    else:
        problems.append('hiányzik a leltar/komponensek.json')
    # cited repo files exist
    for name in ('elemek', 'szekciok', 'hatterek', 'mozgas', 'seo', 'sablonok'):
        for p in source_paths((HERE / f'{name}.json').read_text()):
            if not (REPO / p).exists():
                problems.append(f'{name}.json: nem létező forrásfájl: {p}')
    if not (HERE / 'meres.json').exists():
        problems.append('hiányzik a meres.json (epit.py --kepek)')
    problems += class_owners(d)[1]
    return problems


# ---------- a Kézikönyv nézete ----------
CSS = """
.wds-stat{display:inline-block;padding:1px 8px;border:2px solid var(--line);border-radius:var(--r);font:700 12px/1.4 var(--body);white-space:nowrap}
.wds-stat.is-elteres{background:var(--accent);color:var(--on-accent);border-color:var(--shadow)}
.wds-stat.is-javaslat{border-style:dashed}
.wds-stat.is-regi{color:var(--ink-soft);border-color:var(--line-soft)}
.wds-sz{margin-top:28px;padding-top:20px;border-top:2px solid var(--line-soft)}
.wds-sz h3{margin:0;font:400 22px/1.2 var(--display)}
.wds-meta{margin:6px 0 0;color:var(--ink-soft);font-size:14.5px;max-width:80ch}
.wds-nez{margin-top:14px;display:grid;gap:14px;grid-template-columns:minmax(0,4fr) minmax(0,2.2fr) minmax(0,1.3fr);align-items:start}
.wds-nez figure{margin:0;min-width:0}
.wds-nez figcaption{font:600 13px/1.35 var(--body);color:var(--ink-soft);margin-bottom:6px}
.wds-nez figcaption b{display:block;color:var(--ink);font-weight:700}
.wds-kep{max-height:520px;overflow:auto;border:2px solid var(--line);border-radius:var(--r);background:var(--surface)}
.wds-kep img{display:block;width:100%;height:auto}
.wds-sav{display:flex;flex-wrap:wrap;gap:3px;margin-top:8px}
.wds-sav span{min-width:30px;height:30px;padding:0 6px;display:grid;place-items:center;border:2px solid #000;border-radius:var(--r);font:700 12px/1 var(--body);color:#000}
.wds-sav .is-sotet{color:#fff}
.wds-hiba{margin-top:12px;padding:12px 14px;border:2px solid var(--shadow);border-radius:var(--r);background:var(--accent);color:var(--on-accent)}
.wds-hiba ul{margin:6px 0 0;padding-left:18px}
.wds-szuro{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.wds-szuro button{min-height:44px;padding:0 14px;border:2px solid var(--line);border-radius:var(--r);background:var(--surface);color:var(--ink);font:600 14px/1 var(--body);cursor:pointer}
.wds-szuro button[aria-pressed=true]{background:var(--accent);color:var(--on-accent);border-color:var(--shadow)}
.wds-json{margin-top:8px;padding:12px;overflow:auto;max-height:260px;border:2px solid var(--line-soft);border-radius:var(--r);background:var(--surface);font:13px/1.5 var(--mono);white-space:pre}
@media (max-width:860px){.wds-nez{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.wds-nez figure:first-child{grid-column:1/-1}}
@media (max-width:480px){.wds-nez{grid-template-columns:minmax(0,1fr)}}
"""
BG_SWATCH = {'krem': '#FFF8E7', 'feher': '#FFFFFF', 'zold': '#F0F3EC', 'vaj': '#FEEEBB', 'sotet': '#2F371E', 'zold-kartya': '#E3ECCD'}


def status(s):
    return f'<span class="wds-stat is-{e(s)}">{e(STATUS_LABEL.get(s, s))}</span>'


def table(head, rows, cls=''):
    h = ''.join(f'<th scope="col">{e(x)}</th>' for x in head)
    body = ''.join('<tr' + (f' data-cs-sor="{r[0]}"' if cls else '') + '>' + ''.join(f'<td>{c}</td>' for c in r[1:]) + '</tr>' for r in rows)
    return f'<div class="tblWrap"><table><thead><tr>{h}</tr></thead><tbody>{body}</tbody></table></div>'


def view_sections(d, meres):
    secs = d['szekciok']['szekciok']
    out = ['<div class="cs" data-cs="szk" hidden>',
           '<section class="sec"><h2>Mintaszekciók három nézetben</h2>',
           f'<p class="lead">{len(secs)} szekció a tesztcímről ({meres["datum"]}), asztali, tablet- és telefonos nézetben. '
           'Mindegyiknél ott a Webflow-forrás: komponens, natív elem DS-osztállyal vagy embed. A kép görgethető.</p>',
           '<div class="wds-szuro" role="group" aria-label="Család">'
           '<button type="button" data-wsz="mind" aria-pressed="true">Mind</button>'
           '<button type="button" data-wsz="fo" aria-pressed="false">fo- · főoldal</button>'
           '<button type="button" data-wsz="ds" aria-pressed="false">ds- · aloldalak</button></div>']
    findings = background_findings(meres) + [f'{s["nev"]}: {s["megjegyzes"]}' for s in secs if s.get('megjegyzes', '').startswith('Hiba')]
    if findings:
        out.append('<div class="wds-hiba"><b>A mérés talált eltérést</b><ul>' + ''.join(f'<li>{e(x)}</li>' for x in findings) + '</ul></div>')
    for s in secs:
        figs = ''.join(
            f'<figure><figcaption><b>{VIEW_LABEL[v]}</b>{e(s["reszponziv"][v])}</figcaption>'
            f'<div class="wds-kep" tabindex="0" role="region" aria-label="{e(s["nev"])}, {VIEW_LABEL[v]}">'
            f'<img src="ds/kepek/{s["id"]}-{v}.webp" alt="{e(s["nev"])} szekció, {VIEW_LABEL[v].split(" ·")[0].lower()} nézet" loading="lazy"></div></figure>'
            for v in VIEWS)
        note = f'<p class="wds-meta">{e(s["megjegyzes"])}</p>' if s.get('megjegyzes') else ''
        out.append(f'<article class="wds-sz" data-wcs="{s["csalad"]}"><h3>{e(s["nev"])}</h3>'
                   f'<p class="wds-meta">{e(s["mire"])} · háttér: {e(s["hatter"])} · <code>{e(s["webflow"])}</code></p>{note}'
                   f'<div class="wds-nez">{figs}</div></article>')
    out.append('</section>')
    # templates with measured backgrounds
    out.append('<section class="sec"><h2>Mért oldalak: sorrend és háttér</h2><p class="lead">Egy négyzet egy szekció, a színe a háttere. A domb két eltérő szín között áll.</p>')
    for key, page in meres['oldalak'].items():
        cells = ''.join(f'<span class="is-{s["hatter"]}" style="background:{BG_SWATCH.get(s["hatter"], "#ccc")}" title="{e(s["nev"])}">{s["sorrend"]}</span>' for s in page['szekciok'])
        out.append(f'<p class="wds-meta"><b>{e(page["ut"])}</b></p><div class="wds-sav" aria-label="{e(page["ut"])} háttérsora">{cells}</div>')
    out.append('</section></div>')
    return '\n'.join(out)


def view_motion(d):
    hb, mz = d['hatterek'], d['mozgas']
    out = ['<div class="cs" data-cs="hm" hidden>', '<section class="sec"><h2>Hátterek</h2>']
    out.append(table(['Szín', 'Változó', 'ds-', 'fo-', 'Mire', 'Állapot'],
                     [[None, f'<span class="wds-sav"><span style="background:{h["hex"]}"></span></span> {e(h["nev"])} <code>{h["hex"]}</code>',
                       f'<code>{e(h["valtozo"])}</code>', e(h['ds']), e(h['fo']), e(h['mire']) + (f'<br><small>{e(h["megjegyzes"])}</small>' if h.get('megjegyzes') else ''), status(h['statusz'])]
                      for h in hb['hatterek']]))
    out.append(table(['Szabály', '', 'Forrás'], [[None, f'<b>{r["id"]}</b>', e(r['szoveg']), e(r['forras'])] for r in hb['szabalyok']]))
    out.append('</section><section class="sec"><h2>Mozgás</h2>')
    out.append(table(['Szabály', '', 'Állapot'], [[None, f'<b>{r["id"]}</b>', e(r['szoveg']), status(r['statusz'])] for r in mz['szabalyok']]))
    rows = []
    for m in mz['mozgasok']:
        rows.append([None, f'<b>{e(m["nev"])}</b><br><small><code>{e(m["hol"])}</code></small>', e(m['ido']) + '<br><small>' + e(m['ismetles']) + '</small>',
                     e(m['csokkentett']), e(m['webflow']), status(m['statusz']) + (f'<br><small>{e(m["megjegyzes"])}</small>' if m.get('megjegyzes') else '')])
    out.append(table(['Mozgás', 'Idő, ismétlés', 'Csökkentett mozgásnál', 'Webflow', 'Állapot'], rows))
    out.append('</section><section class="sec"><h2>Betöltés</h2>')
    out.append(table(['Állapot', 'Hogyan', 'Webflow', ''], [[None, f'<b>{e(b["nev"])}</b>', e(b['hol']) + (f'<br><small>{e(b["megjegyzes"])}</small>' if b.get('megjegyzes') else ''), e(b['webflow']), status(b['statusz'])] for b in mz['betoltes']]))
    out.append('</section></div>')
    return '\n'.join(out)


def view_seo(d):
    s = d['seo']
    out = ['<div class="cs" data-cs="seo" hidden>', '<section class="sec"><h2>SEO-írás</h2>']
    out.append(table(['Mező', 'Szabály', 'Webflow', ''], [[None, f'<b>{e(r["mezo"])}</b>', e(r['szabaly']) + (f'<br><small>„{e(r["pelda"])}”</small>' if r.get('pelda') else ''), e(r['webflow']), status(r['statusz'])] for r in s['iras']]))
    out.append('</section><section class="sec"><h2>Oldaltípusok</h2>')
    out.append(table(['Oldaltípus', 'Cím-minta', 'JSON-LD', 'Megosztókép', ''], [[None, f'<b>{e(t["nev"])}</b>', e(t['cim_minta']), e(', '.join(t['jsonld'])), e(t['og']), status(t['statusz'])] for t in s['oldaltipusok']]))
    out.append('<details><summary>JSON-LD minták</summary>' + ''.join(f'<p class="wds-meta"><b>{e(j["tipus"])}</b> · {e(j["mikor"])}</p><pre class="wds-json">{e(json.dumps(j["minta"], ensure_ascii=False, indent=1))}</pre>' for j in s['jsonld']) + f'<p class="wds-meta">{e(s["jsonld_iras"])}</p></details>')
    out.append('</section><section class="sec"><h2>AISEO: generatív keresők</h2>')
    out.append(table(['', 'Szabály', ''], [[None, f'<b>{r["id"]}</b>', e(r['szabaly']) + (f'<br><small>{e(r["megjegyzes"])}</small>' if r.get('megjegyzes') else ''), status(r['statusz'])] for r in s['aiseo']]))
    out.append('</section><section class="sec"><h2>Megosztókép (OG)</h2>')
    out.append(table(['', 'Szabály', ''], [[None, f'<b>{r["id"]}</b>', e(r['szabaly']), status(r['statusz'])] for r in s['og']['szabalyok']]))
    out.append(f'<p class="wds-meta">Webflow: {e(s["og"]["webflow"])}</p>')
    pages = HERE.parent / 'leltar' / 'oldalak.json'
    if pages.exists():
        out.append(seo_inventory(json.loads(pages.read_text())))
    out.append('</section></div>')
    return '\n'.join(out)


def seo_inventory(pages):
    rows = [p for p in pages['oldalak'] if not p.get('draft') and not p.get('archived')]
    def has_og(p):
        return p.get('ogImageAssetId') or p.get('ogImageUrl') or (p.get('staging') or {}).get('ogImageRendered')
    no_og = sorted(p['path'] for p in rows if not has_og(p))
    no_desc = [p for p in rows if not p.get('seoDescription')]
    return (f'<p class="wds-meta"><b>Webflow-leltár ({len(rows)} nem-draft oldal):</b> SEO-leírás nélkül {len(no_desc)}, megosztókép nélkül {len(no_og)}. '
            f'Részletek: <code>weboldal/web-ds/leltar/oldalak.json</code>.</p>'
            f'<details><summary>Megosztókép nélküli oldalak</summary><p class="wds-meta">{e(", ".join(no_og))}</p></details>')


def view_inventory(d):
    rows = []
    for el in d['elemek']['elemek']:
        rows.append([el['csalad'], f'<b>{e(el["nev"])}</b>' + (f'<br><small>{e(el["megjegyzes"])}</small>' if el.get('megjegyzes') else ''),
                     e(el['szint']), f'<code>{e(el["osztaly"])}</code>', e(el['webflow']), status(el['statusz'])])
    counts = {}
    for el in d['elemek']['elemek']:
        counts[el['statusz']] = counts.get(el['statusz'], 0) + 1
    summary = ' · '.join(f'{STATUS_LABEL[k]}: {v}' for k, v in counts.items())
    owners = class_owners(d)[0] or {}
    pages = len(json.loads((HERE.parent / 'leltar' / 'hasznalat.json').read_text())['oldalak'])
    return ('<div class="cs" data-cs="lelt" hidden><section class="sec"><h2>Minden elem és a Webflow-forrása</h2>'
            f'<p class="lead">{len(rows)} elem ({summary}). A Webflow mind a 49 komponense szerepel, és a tesztcím {pages} közzétett oldalán élő mind a {len(owners)} osztálynak van gazdája (osztalyterkep.json). A régi minták az oldal újrahúzásakor cserélődnek.</p>'
            + table(['Elem', 'Szint', 'Osztály', 'Webflow', 'Állapot'], rows, cls='x') + '</section></div>')


SWITCH = ('<button type="button" data-cs="szk" aria-pressed="false">Szekciók · 3 nézet</button>'
          '<button type="button" data-cs="hm" aria-pressed="false">Hátterek, mozgás, betöltés</button>'
          '<button type="button" data-cs="seo" aria-pressed="false">SEO · AISEO · megosztókép</button>'
          '<button type="button" data-cs="lelt" aria-pressed="false">Leltár</button>')
JS = """<script>(function(){var b=[].slice.call(document.querySelectorAll('.wds-szuro button'));b.forEach(function(x){x.addEventListener('click',function(){
b.forEach(function(y){y.setAttribute('aria-pressed',y===x?'true':'false')});[].forEach.call(document.querySelectorAll('.wds-sz'),function(a){a.hidden=x.dataset.wsz!=='mind'&&a.dataset.wcs!==x.dataset.wsz})})})})();</script>"""


def build_view(out):
    d, meres = data(), load('meres.json')
    html = '\n'.join(['<!-- web DS fő forrás: weboldal/web-ds/ds/epit.py --nezet -->', f'<style>{CSS}</style>',
                      f'<template id="wds-kapcsolo">{SWITCH}</template>', view_sections(d, meres), view_motion(d), view_seo(d), view_inventory(d), JS])
    pathlib.Path(out).write_text(html)
    print(f'{out}: {len(html.encode())} bájt')


if __name__ == '__main__':
    a = sys.argv[1:]
    if '--kepek' in a:
        sys.exit(import_images(a[a.index('--kepek') + 1]))
    if '--nezet' in a:
        build_view(a[a.index('--nezet') + 1])
        sys.exit(0)
    if '--check' in a or not a:
        p = check()
        meres = HERE / 'meres.json'
        found = background_findings(json.loads(meres.read_text())) if meres.exists() else []
        print('\n'.join(['HIBA: ' + x for x in p] + ['jelzés (élő oldal): ' + x for x in found]) or 'rendben')
        print(f'web DS: {len(p)} hiba, {len(found)} jelzés az élő oldalakról')
        sys.exit(1 if p else 0)
