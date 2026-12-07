# Javaslat 49 – 3D kezdőjáték a sablonban, és „Beállítások” a játék menüjében

*Állapot: **javaslat** · készítette: Kristóf + Claude · dátum: 2026-12-07*
*Csak bővítés: a 2D sablon, a meglévő játékok és a `DS.hud` eddigi hívásai nem változnak.*

## 1. Igény
- Hol kell: új 3D játék indításakor. A sablon (`sablon/`) eddig csak a 2D döntéskártyás mintát adta; az új részeket (játékfelület, mozgás,
  mérés: javaslat 46–48) minden játéknak kézzel kellett volna bekötnie.
- Mit old meg: egy paranccsal olyan projekt jön létre, amelyben a 3D játék minden kötelező darabja már a helyén van, és működik.

## 2. Mire épül
- Meglévő kód: `DS.hud`, `F_STYLE`, `F_MODELS`, `F_MOTION`, `DS.meter`, közös keret (`beecoBridge`, `beecoProfil`, `beecoHang`,
  `keretBeallitasok`, `keretKioszk`). **Új token, új forma nincs.**
- Új: `sablon-3d/` (a 2D sablonra rákerülő fájlok), `tools/uj-jatek.js --3d`, a `DS.hud` menüjében választható „Beállítások” gomb
  (`menu.onSettings`), `tests/check-starter3d.js`.

## 3. Változatok
| | A – külön `sablon-3d/` réteg, `--3d` kapcsoló (ez készült el) | B – a meglévő sablon cseréje 3D-re | C – csak leírás |
|---|---|---|---|
| Előny | a 2D indítás változatlan; a közös részek (tesztek, CI, offline) egy helyen maradnak | egy sablon van | nincs munka |
| Hátrány | két mintajáték él | a 2D játékok indítása megváltozna | minden játék másképp köti be |

**Javaslat:** A.

## 4. Mit tartalmaz a kezdőjáték
„Keresd meg!”: kis F stílusú sziget hat tárggyal; a méh megnevez egyet, a játékos megkoppintja. 30 másodperces kör.
- Jó koppintás: a tárgy ugrik, „Szép! +10”, új cél. Rossz: a tárgy billen, „Majdnem!” és egy tipp; a cél marad.
- Bevezető, kör vége és Menü a közös vázból; a Menüben „Beállítások” (hang, zene, rezgés, kevesebb mozgás, nagyobb betűk).
- Fektetve fut; álló telefonon a váz megállítja. A kör ideje a rajzoló-ciklusból telik, szünetben magától áll.
- Bekötve: kifelé menő csatorna és mérés, közös profil, hang, offline mód, kioszk, telefonos mérő (`?meter=1`), `meter.config.json`.
- A tartalom tényt és számot nem állít a világról; a „mit tanultál” sor jelölt mintaszöveg.

## 5. Szélső esetek
- **Kis tárgy:** a koppintás-választó előbb sugarat vet, utána a legközelebbi tárgy legalább 24 képpont sugarú körét nézi (48 képpont átmérő).
- **Név számjeggyel** (pl. „3D”): az indító előre megáll, mert a forrás-ellenőr a tartalomban számot csak forrással enged.
- **Beállítások a Menü fölött:** az Esc előbb a Beállításokat zárja; a váz a rajta kívüli ablak fókuszát nem viszi el.
- **Nem mértük:** valódi telefonon; billentyűzettel a 3D tárgyak nem választhatók ki (a mintajáték koppintásra épül).

## 6. API
```
node tools/uj-jatek.js <célmappa> "<Játék neve>" "<egy mondat>" --3d
```
`DS.hud.mount(host, { menu:{ onSettings(){ … } } })`: ha meg van adva, a Menüben megjelenik a „Beállítások” gomb. `hud.refresh()`: a nyitott Menü újraolvassa a hang állapotát (a kezdőjáték a Beállítások bezárásakor hívja).

## 7. Hozzáférhetőség
A felület a közös vázé (javaslat 46). A vászon neve leírja a jelenetet; a méh mondata élő régió. A beállítások ablaka párbeszédablak, Esc zárja.

## 8. Döntés (Kristóf tölti ki)
- Dátum: …
- Választott változat: …
- Megjegyzés / módosítás: …

**Ismert korlát:** a fej nélküli mérés (szoftveres képalkotás) a folyamatosan rajzoló 3D jelenetre nagyon alacsony képkockaszámot ad; ez
nem telefonos szám (`docs/jatek-meres.md`). Gépen a `--gpu` kapcsolóval érdemes mérni.
