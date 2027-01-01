# Offline mód és automatikus ellenőrzés (CI)

## Offline mód – mit csinál?

Rendezvényen (Brain Bar stand, kioszk: `?kioszk=rezsi`) leeshet a Wi-Fi. Ezért a játék egy **service workert** használ: ez egy háttérben futó szkript, ami a böngésző és a hálózat közé áll, és a letöltött fájlokat eltárolja a böngészőben.

* **Első betöltéskor** a háttérben letöltődik a **teljes** játékgyűjtemény (kb. 4 MB, mind a hat játék + a QR-könyvtár a cdnjs-ről; a Three.js a játék helyi példányából, vagy ha nincs neki, a cdnjs-ről). Ezután internet nélkül is minden játék indul, nem csak az, amelyiket megnyitották.
* **Tartalom és kód (HTML, `*.json`, `*.js`, `*.css`)**: mindig a hálózatról próbálja (fájlonként max. 4 mp), ha nincs net, a tárolt példányt adja → kiadás után a program és az adat ugyanabból a változatból jön.
  * **Az ára:** visszatérő játékosnál minden JS- és CSS-fájlra megy egy rövid kérdés a kiszolgálóhoz (a legnagyobb játékban kb. 500; változatlan fájlra nincs letöltés). A `netlify.toml` `/js/*` és `/css/*` gyorstár-szabálya így csak az első látogatásnál számít.
  * **Amit nem véd ki:** (1) azt a kiadást, amelyik ezt a javítást először viszi ki: akkor még a régi háttértár van szolgálatban; (2) nagyon lassú netet, ahol egyes fájlok 4 mp-nél tovább jönnek, ezért a régi tárból érkeznek. Mindkettőre a kiadás-egyeztetés való (`index.html`, `releaseCheck` – a Szelektálj! városához készült csomag).
* **Képek, betűk, modellek, hang**: a tárból jönnek azonnal, a háttérben frissülnek.
* **Ranglista (Supabase) és minden beküldés (POST)**: soha nincs tárolva.
* **Új verzió**: a háttérben települ, és csak a megváltozott fájlokat tölti le. A futó játékot **nem** tölti újra, az új háttértár a következő oldalbetöltéstől szolgál ki.
* A játékos semmit nem lát belőle. Állapot a konzolban: `beecoOffline.cached` (true = minden a tárban).

Fájlok: `web/sw.js` (service worker), `web/js/offline.js` (regisztrálás), `web/sw-files.json` (fájllista, **generált**).

**Rendezvény előtt:** a kioszk-gépen nyisd meg egyszer a játékot **működő** neten, várj ~1 percet, és kész. (Próba: kapcsold ki a Wi-Fit, töltsd újra az oldalt.)

## A fájllista frissítése – minden commit előtt, ha a `web/` mappában bármi változott

```
node tools/sw-lista.js
```

Ez újraírja a `web/sw-files.json`-t és a `web/sw.js` verziószámát (a fájlok tartalmából számolt ujjlenyomat). Mindkettőt commitold.

## Élesítés csak kézzel (Kristóf döntése, 2026-10-05)

A Netlify-ra **csak Kristóf kérésére** megy ki bármi („hogy spóroljunk” – egy éles kiadás 15 Netlify-kredit).
A push és a pull request csak **ellenőriz**, nem élesít; a napi automatikus kiadás megszűnt.

**Élesítés, ha Kristóf kéri:**
1. GitHub → **Actions** fül → bal oldalt **„Deploy to Netlify”** → jobbra **„Run workflow”** → ág: `main` → **Run workflow**.
2. Vagy parancssorból: `gh workflow run deploy.yml --ref main`.
3. Előbb lefut a teljes ellenőrzés (kb. 17–20 perc), és csak ha minden zöld, akkor megy ki a `web/` mappa.

Az adatbázisban (Supabase Table Editor) szerkesztett tartalom és a Bolygó friss nyilvános adatai (OWID, NOAA)
is csak a következő kézi élesítéssel kerülnek ki.

## Mit ellenőriz a CI?

`.github/workflows/deploy.yml` – minden `main`-push (és pull request) után ellenőriz; kézi indításnál, **csak ha minden zöld, akkor élesít**:

1. `tests/check-*.js` – arculat, matricák, Greenwashing, Hűtő-mester, Mi van mögötte?, 2075, Ökos-rejtély tartalma.
2. `node tools/sw-lista.js --check` – naprakész-e az offline fájllista.
3. `node tools/smoke.js --offline` – fej nélküli Chrome-ban elindítja **mind a hat játékot** (a Szelektálj! mind a 4 szintjét) a főmenüből és a kioszkból, aztán elvágja a hálózatot, és offline is újra. Bármilyen JS-hiba, `console.error`, 404 vagy CSP-tiltás = piros.

Helyben is futtatható: `node tools/smoke.js` (~1,5 perc) vagy `node tools/smoke.js --offline` (~3,5 perc).

### A service worker és a szemétgyűjtés (`node tools/sw-gc-check.js`, ~1 perc)

A Chrome a tárból (Cache Storage) vett választ „élő csőként” adja át az oldalnak. Ha a service worker szemétgyűjtője (a böngésző
memória-takarítása) épp akkor fut le, amikor az oldal még nem olvasta végig a fájlt, a kérés megszakad (`net::ERR_ABORTED`):
a `<script>` csendben kimarad, és a rá épülő játék „… is not defined” hibával nem indul el. Ez ritka és véletlenszerű, főleg a
service worker telepítése (frissítése) utáni **első** betöltést érinti – a smoke-tesztben a kioszk-oldal volt ilyen.

Ezért a `web/sw.js` a tárból vett választ nem adja tovább közvetlenül: a `blobBacked()` a törzsét blobként kiolvassa, és abból
épít új választ, amit már a böngésző tart életben. **Ezt ne egyszerűsítsd vissza `return hit`-re.** A `tools/sw-gc-check.js`
szándékosan kiváltja a helyzetet (betöltés közben ~10 ms-onként szemétgyűjtést kényszerít a service workerben): ha a `web/sw.js`
kérés-kezelését módosítod, futtasd le – a javítás nélkül pirosat ad.

## Ha a CI piros

1. GitHub → **Actions** fül → a piros futás → a piros lépés naplója.
2. Lépésenként:
   * **check-…** hiba: a naplóban ott a hibás tartalom/elem; javítsd, vagy futtasd helyben ugyanazt a parancsot.
   * **sw-lista ELAVULT**: futtasd `node tools/sw-lista.js`, commitold a `web/sw-files.json`-t és a `web/sw.js`-t.
   * **Smoke-teszt HIBA**: az összesítő megmondja, melyik játék indításakor jött a hiba és mi az; futtasd helyben `node tools/smoke.js`, javítsd, push.
3. Amíg piros, az élő oldal a **régi, működő** verzión marad – nincs baj, csak nem frissül.
