import { useMemo, useState } from 'react';
import { Button, DataNote, DataState, DataTable, EmptyState, Pagination, SkeletonRows, TooltipIconButton, type PaginationState, type SortingState, IcEdit, IcNew, IcTrash } from '../src';
import { pois, type Poi } from './_adat-minta';
import { PoiReszletek, poiOszlopok } from './_adat-oszlopok';
import { Case, Grid, mount } from './_keret';

const SOK = pois(1200);
const KEVES = pois(6);
const ID = (p: Poi) => p.id;
const NEV = (p: Poi) => p.nev;
/** Javaslat 15: fontosság, jobbra rögzített műveletoszlop, kártya-szerepek */
const PRIORITAS = [
  { ...poiOszlopok[0], meta: { label: 'Név', priority: 1, card: 'title' } },
  { ...poiOszlopok[1], meta: { label: 'Kategória', priority: 2, card: 'main' } },
  { ...poiOszlopok[2], meta: { label: 'Címkék', priority: 3, card: 'detail' } },
  { ...poiOszlopok[3], meta: { label: 'Aktív', priority: 2, card: 'badge' } },
  { ...poiOszlopok[4], meta: { num: true, label: 'Képek (db)', priority: 3, card: 'detail' } },
  { ...poiOszlopok[5], meta: { label: 'Módosítva', priority: 3, card: 'detail' } },
  { id: '_muv', header: () => <span className="bc-sr">Műveletek</span>, enableSorting: false, size: 120, meta: { label: 'Műveletek', pinEnd: true },
    cell: ({ row }: { row: { original: Poi } }) => <Button size="sm" variant="secondary" icon={<IcEdit />} aria-label={`Szerkesztés: ${row.original.nev}`}>Szerkesztés</Button> },
] as typeof poiOszlopok;

/** Javaslat 54: tömör kártya – egy adatsor, egy művelet, a cím az adatlapra visz */
const TOMOR = [
  { ...PRIORITAS[0], cell: ({ row }: { row: { original: Poi } }) => <a href={`#${row.original.id}`}>{row.original.nev}</a> },
  PRIORITAS[1], PRIORITAS[2], PRIORITAS[3],
  { ...PRIORITAS[4], meta: { num: true, label: 'Képek (db)', card: 'main', cardCell: (p: Poi) => `${p.kepek ?? 0} kép` } },
  PRIORITAS[5],
  { ...PRIORITAS[6], meta: { label: 'Műveletek', pinEnd: true, cardCell: (p: Poi) => <TooltipIconButton label={`Szerkesztés: ${p.nev}`} onClick={() => undefined}><IcEdit /></TooltipIconButton> } },
] as typeof poiOszlopok;
const TOMOR_ALUL = TOMOR.map((c, i) => (i === 6 ? { ...c, meta: { ...c.meta, card: 'footer' } } : c)) as typeof poiOszlopok;

function TelefonosBulk() {
  const [uzenet, setUzenet] = useState('');
  return (
    <div style={{ maxWidth: 360 }}>
      <DataTable data={pois(8)} columns={PRIORITAS} caption="POI-k – telefonos tömeges sáv" getRowId={ID} rowLabel={NEV} itemLabel="POI" mobile="cards" selectable densityToggle={false}
        bulkActions={(ids) => (<>
          <Button variant="secondary" size="sm" icon={<IcEdit />} onClick={() => setUzenet(`módosítás: ${ids.length}`)}>Módosítás</Button>
          <Button variant="secondary" size="sm" onClick={() => setUzenet(`képek: ${ids.length}`)}>Képek</Button>
          <Button variant="danger" size="sm" icon={<IcTrash />} onClick={() => setUzenet(`törlés: ${ids.length}`)}>Törlés</Button>
        </>)} />
      <p className="tl-out" data-out="telefonos-bulk">{uzenet || 'nincs művelet'}</p>
    </div>
  );
}

/** Javaslat 21: oszlopfejléc-súgó (meta.help) – rendezhető (Név, Képek) és nem rendezhető (Aktív) oszlopon is */
const SUGOS = [
  { ...poiOszlopok[0], meta: { label: 'Név', help: 'A POI neve, ahogy az appban látszik. Rendezéshez a fejlécre kattints – a ⓘ nem rendez.' } },
  poiOszlopok[1],
  { ...poiOszlopok[3], enableSorting: false, meta: { label: 'Aktív', help: <p>Aktív POI látszik az appban. <strong>Mintaadat.</strong></p> } },
  { ...poiOszlopok[4], meta: { num: true, label: 'Képek (db)', help: 'Hány kép tartozik a POI-hoz (mintaadat).' } },
] as typeof poiOszlopok;

/** Egyik oszlop sem rendezhető (pl. szerver nem tud rendezni) */
const NEM_RENDEZHETO = poiOszlopok.map((c) => ({ ...c, enableSorting: false }));

function Teljes() {
  const [sel, setSel] = useState<Record<string, boolean>>({});
  const [uzenet, setUzenet] = useState('');
  return (
    <>
      <DataTable data={SOK} columns={poiOszlopok} caption="POI-k (mintaadat)" getRowId={ID} rowLabel={NEV} itemLabel="POI" densityToggle
        selectable maxSelection={200} selection={sel} onSelectionChange={setSel} renderExpanded={(p) => <PoiReszletek p={p} />} resizable
        bulkActions={(ids) => (<>
          <Button variant="secondary" size="sm" onClick={() => setUzenet(`módosítás: ${ids.length}`)}>Tömeges módosítás</Button>
          <Button variant="danger" size="sm" onClick={() => setUzenet(`törlés kérve: ${ids.length}`)}>Végleges törlés</Button>
        </>)} />
      <p className="tl-out" data-out="teljes">kijelölt: {Object.keys(sel).filter((k) => sel[k]).length} {uzenet && `· ${uzenet}`}</p>
    </>
  );
}

function Hibas() {
  const [st, setSt] = useState<'error' | 'loading' | 'ready'>('error');
  const retry = () => { setSt('loading'); setTimeout(() => setSt('ready'), 300); };
  return <DataTable data={st === 'ready' ? KEVES : []} columns={poiOszlopok} caption="POI-k – hiba" getRowId={ID} rowLabel={NEV} itemLabel="POI" status={st} onRetry={retry} densityToggle={false} />;
}

function Szerver() {
  // Szerveroldali lapozás és rendezés szimulálva: a „szerver” csak az aktuális lapot adja vissza
  const [pg, setPg] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [sort, setSort] = useState<SortingState>([]);
  const lap = useMemo(() => {
    const all = pois(312);
    const s = sort[0];
    if (s) all.sort((a, b) => String(a[s.id as keyof Poi] ?? '').localeCompare(String(b[s.id as keyof Poi] ?? ''), 'hu') * (s.desc ? -1 : 1));
    return all.slice(pg.pageIndex * pg.pageSize, (pg.pageIndex + 1) * pg.pageSize);
  }, [pg, sort]);
  return <DataTable data={lap} columns={poiOszlopok} caption="Partnerek – szerveroldali lapozás" getRowId={ID} rowLabel={NEV} itemLabel="partner"
    serverRowCount={312} pagination={pg} onPaginationChange={setPg} sorting={sort} onSortingChange={setSort} densityToggle={false} />;
}

function Ures({ szurt }: { szurt?: boolean }) {
  const [n, setN] = useState(0);
  return (
    <>
      <DataTable data={[]} columns={poiOszlopok} caption={szurt ? 'POI-k – szűrésre üres' : 'POI-k – üres'} getRowId={ID} rowLabel={NEV} itemLabel="POI" densityToggle={false}
        empty={szurt
          ? <EmptyState compact title="Nincs találat" action={<Button variant="secondary" onClick={() => setN((x) => x + 1)}>Szűrők törlése</Button>}>A szűrőkkel egy POI sem egyezik.</EmptyState>
          : <EmptyState compact title="Még nincs POI" action={<Button icon={<IcNew />} onClick={() => setN((x) => x + 1)}>Új POI felvétele</Button>}>Az első helyszínt itt veheted fel.</EmptyState>} />
      <p className="tl-out" data-out={szurt ? 'szurt' : 'ures'}>teendő: {n}</p>
    </>
  );
}

function LapozoEgyedul() {
  const [p, setP] = useState(0);
  const [s, setS] = useState(25);
  return <><Pagination page={p} pageSize={s} total={312} itemLabel="partner" onPageChange={setP} onPageSizeChange={(x) => { setS(x); setP(0); }} /><p className="tl-out" data-out="lapozo">lap: {p + 1} · {s}/oldal</p></>;
}

function Oldal() {
  return (
    <>
      <Grid title="Adattáblázat (DataTable) – 1a A, 1b A · mintaadat">
        <Case id="tabla-teljes" title="1200 sor: rendezés, kijelölés (max. 200) + tömeges sáv, lenyitás, oszlophúzás, lapozás, sűrűség" wide><Teljes /></Case>
        <Case id="tabla-hianyzo" title="Hiányzó érték (–) a rendezés végén · egyenlő értékek stabilan · hosszú cella" wide>
          <DataTable data={KEVES} columns={poiOszlopok} caption="POI-k – hiányzó értékek" getRowId={ID} rowLabel={NEV} itemLabel="POI" renderExpanded={(p) => <PoiReszletek p={p} />} />
        </Case>
        <Case id="tabla-egy" title="1 sor" wide><DataTable data={pois(1)} columns={poiOszlopok} caption="POI-k – egy sor" getRowId={ID} rowLabel={NEV} itemLabel="POI" densityToggle={false} /></Case>
        <Case id="tabla-suru" title="Sűrű nézet, kijelöléssel" wide>
          <DataTable data={KEVES} columns={poiOszlopok} caption="POI-k – sűrű" getRowId={ID} rowLabel={NEV} itemLabel="POI" density="dense" selectable densityToggle={false} />
        </Case>
        <Case id="tabla-szerver" title="Szerveroldali lapozás és rendezés (312 partner, 10/oldal)" wide><Szerver /></Case>
        <Case id="tabla-rovid-link" title="Rövid nevű link a cellában (érintéssel is 44 × 44 px)">
          <DataTable data={[{ id: '1', nev: 'X' }, { id: '2', nev: 'vds' }]} getRowId={(r) => r.id} rowLabel={(r) => r.nev} caption="Rövid nevek" densityToggle={false}
            columns={[{ accessorKey: 'nev', header: 'Név', cell: ({ row }) => <a href="#rovid">{row.original.nev}</a> }]} />
        </Case>
        <Case id="tabla-kartya-sav" title="Kártyanézet sűrűség-kapcsoló nélkül: széles nézetben nincs üres eszközsáv (Javaslat 18)" wide><DataTable data={pois(3)} columns={poiOszlopok} caption="POI-k – kártyanézet" getRowId={ID} rowLabel={NEV} itemLabel="POI" mobile="cards" densityToggle={false} /></Case>
        <Case id="tabla-bare" title="Kártyába ágyazva: keret nélkül (bare); alapból sűrű, sűrűség-kapcsoló nélkül (1.57)" wide><section className="bc-card"><h3 className="bc-card-title">Kártyában</h3><DataTable data={pois(3)} columns={poiOszlopok} caption="POI-k – kártyában" getRowId={ID} rowLabel={NEV} itemLabel="POI" bare /></section></Case>
        <Case id="tabla-sugo" title="Oszlopfejléc-súgó (meta.help, Javaslat 21): rendezhető és nem rendezhető oszlopon, szám-oszlopon is" wide>
          <DataTable data={pois(3)} columns={SUGOS} caption="POI-k – fejléc-súgóval" getRowId={ID} rowLabel={NEV} itemLabel="POI" densityToggle={false} />
        </Case>
        <Case id="tabla-ures" title="0 sor – üres állapot teendővel"><Ures /></Case>
        <Case id="tabla-szurt" title="Szűrésre üres – Szűrők törlése"><Ures szurt /></Case>
        <Case id="tabla-tolt" title="Töltés: a fejléc marad, csontváz-sorok">
          <DataTable data={[]} columns={poiOszlopok} caption="POI-k – töltés" getRowId={ID} rowLabel={NEV} status="loading" densityToggle={false} />
        </Case>
        <Case id="tabla-frissit" title="Frissítés: a régi adat látszik, felül töltésjel">
          <DataTable data={pois(3)} columns={poiOszlopok} caption="POI-k – frissítés" getRowId={ID} rowLabel={NEV} refreshing densityToggle={false} />
        </Case>
        <Case id="tabla-hiba" title="Hiba – Újrapróbálás"><Hibas /></Case>
        <Case id="tabla-jog" title="Nincs jogosultság">
          <DataTable data={[]} columns={poiOszlopok} caption="POI-k – jogosultság" getRowId={ID} rowLabel={NEV} status="forbidden" densityToggle={false} />
        </Case>
        <Case id="tabla-kartya" title={'Telefonon soronként kártya (mobile="cards", keskeny tároló)'}>
          <div style={{ maxWidth: 360 }}>
            <DataTable data={pois(4)} columns={poiOszlopok} caption="Partnerek – kártyanézet" getRowId={ID} rowLabel={NEV} itemLabel="partner" mobile="cards" selectable densityToggle={false} />
          </div>
        </Case>
        <Case id="tabla-prioritas" title="Javaslat 15: szűk helyen a 3-as, majd a 2-es oszlop a „Részletek” lenyitóba kerül; a műveletoszlop jobbra rögzítve" wide>
          <div style={{ maxWidth: '44rem' }}>
            <DataTable data={pois(5)} columns={PRIORITAS} caption="POI-k – fontosság szerint" getRowId={ID} rowLabel={NEV} itemLabel="POI" densityToggle={false} />
          </div>
        </Case>
        <Case id="tabla-prioritas-szeles" title="Ugyanez széles helyen: minden oszlop látszik, nincs Részletek-lenyitó" wide>
          <DataTable data={pois(3)} columns={PRIORITAS} caption="POI-k – széles" getRowId={ID} rowLabel={NEV} itemLabel="POI" densityToggle={false} />
        </Case>
        <Case id="tabla-kartya-szerep" title="Kártya-szerepek: cím + jelvény fejlécben, fő adat, a többi a Részletekben">
          <div style={{ maxWidth: 360 }}>
            <DataTable data={pois(3)} columns={PRIORITAS} caption="POI-k – kártya-szerepek" getRowId={ID} rowLabel={NEV} itemLabel="POI" mobile="cards" densityToggle={false} />
          </div>
        </Case>
        <Case id="tabla-kartya-tomor" title="Tömör kártya (cards=compact, Javaslat 54): név, állapot, egy adatsor, egy művelet">
          <div style={{ maxWidth: 360 }}>
            <DataTable data={pois(4)} columns={TOMOR} caption="POI-k – tömör kártya" getRowId={ID} rowLabel={NEV} itemLabel="POI" mobile="cards" cards="compact" selectable renderExpanded={(p) => <PoiReszletek p={p} />} />
          </div>
        </Case>
        <Case id="tabla-kartya-tomor-alul" title="Tömör kártya hosszú címmel: a művelet a kártya alján">
          <div style={{ maxWidth: 300 }}>
            <DataTable data={pois(3)} columns={TOMOR_ALUL} caption="POI-k – tömör kártya, művelet alul" getRowId={ID} rowLabel={NEV} itemLabel="POI" mobile="cards" cards="compact" />
          </div>
        </Case>
        <Case id="tabla-tomor-szeles" title="Ugyanez széles helyen: a táblázat változatlan" wide>
          <DataTable data={pois(2)} columns={TOMOR} caption="POI-k – tömör, széles" getRowId={ID} rowLabel={NEV} itemLabel="POI" mobile="cards" cards="compact" />
        </Case>
        <Case id="tabla-telefonos-bulk" title="Telefonon a tömeges sáv alul rögzítve, egysoros (Javaslat 15, 3.3)"><TelefonosBulk /></Case>
        <Case id="tabla-nincs-rendezes" title="Kártyanézet rendezhető oszlop nélkül – nincs „Rendezés” választó, nincs üres sáv">
          <div style={{ maxWidth: 360 }}>
            <DataTable data={pois(2)} columns={NEM_RENDEZHETO} caption="Partnerek – rendezés nélkül" getRowId={ID} rowLabel={NEV} itemLabel="partner" mobile="cards" densityToggle={false} />
          </div>
        </Case>
      </Grid>
      <Grid title="Részek: lapozó, üres állapot, töltés, hiba, megjegyzés">
        <Case id="lapozo" title="Lapozó – 312 partner, 10 / 25 / 100" wide><LapozoEgyedul /></Case>
        <Case id="ures-allapot" title="Üres állapot (kép helye üres: a méhecske későbbi csomag)">
          <EmptyState title="Nincs találat" action={<Button variant="secondary">Szűrők törlése</Button>}>A szűrőkkel egy partner sem egyezik.</EmptyState>
        </Case>
        <Case id="allapot-tolt" title="DataState – töltés"><DataState status="loading" what="a partnereket" /></Case>
        <Case id="allapot-hiba" title="DataState – időtúllépés, újrapróbálás">
          <DataState status="error" error="A szerver nem válaszolt időben." onRetry={() => undefined} />
        </Case>
        <Case id="allapot-jog" title="DataState – nincs jogosultság"><DataState status="forbidden" /></Case>
        <Case id="csontvaz" title="Csontváz-sorok önállóan">
          <div className="bc-table-wrap"><table className="bc-table"><caption className="bc-sr">Csontváz</caption><thead><tr><th scope="col">Név</th><th scope="col">Kategória</th></tr></thead><tbody><SkeletonRows rows={3} cols={2} /></tbody></table></div>
        </Case>
        <Case id="megjegyzes" title="Adat-megjegyzés (DataNote)">
          <DataNote title="Mit számol ez az oldal?">Egy felhasználó naponta egyszer számít. A kevesebb mint 5 érintettből álló értékeket rejtjük.</DataNote>
        </Case>
      </Grid>
    </>
  );
}
mount('Adattáblázat', 'DataTable, lapozó, üres / töltés / hiba állapotok. Minden szám és név mintaadat.', <Oldal />);
