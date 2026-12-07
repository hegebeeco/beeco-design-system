# Javaslat 34 – Hero-képsor és leírásos Fotósor

*Állapot: **jóváhagyva** (Kristóf: „tetszik a DS”, 2026-11-15) · készítette: Claude · a Javaslat 32 (Fotósor) változatai és két kapcsolódó elem; stagingen a Szolgáltatások főoldalon.*

## 1. Igény (Kristóf, 2026-11-15)
- A Szolgáltatások főoldal hero-jában egy kép helyett több kép legyen, sliderrel és rövid leírásokkal.
- Az „Így néz ki egy-egy beeco-program” szekció legyen galéria, leírásokkal és válogatott képekkel.
- A galéria alatt rögtön a számokban mért bizonyíték jöjjön.

## 2. Megoldás: a meglévő Fotósorra épül, két új módosítóval
| Osztály | Mit csinál | Hol |
|---|---|---|
| `ds-fotosor-hero` + `ds-fotosor-sor-hero` | egy kép látszik egyszerre (`grid-auto-columns: 100%`), a hero jobb oszlopában; a lapozó ugyanaz (`DS · Fotósor vezérlő`, `beecoFotosor` szkript) | hero |
| `ds-felirat-leiras` (+ `ds-felirat-cim`, `ds-felirat-link`) | a `ds-foto-felirat` címkéje cím + 1–2 soros leírással (max. kb. 90 karakter); a cím linkelhető a program oldalára | hero, galéria |

Nincs új szkript, nincs új komponens. A galéria a sima `ds-fotosor` (3 / 2 / 1 kártya), csak a címke gazdagabb.

## 3. Szabályok
- Leírás legfeljebb ~90 karakter, B2B-n személytelen; csak a program oldalán már szereplő állítás (forrás: az adott aloldal lead szövege).
- Minden kép leíró alt szöveggel; a leírás nem helyettesíti az alt szöveget.
- A hero első képe `loading="eager"`, a többi `lazy`.
- Szkript nélkül is görgethető; automatikus lapozás nincs.

## 4. Állapot a stagingen
- Hero: 5 kép (önkormányzat, vállalat, zöld vállalkozás, programok, a csapat), számláló, lapozó; mobilon 358 px széles, nincs kilógás.
- Galéria: 8 program (Klímafreskó, Kézműves műhely, Csere-bere, Előadás és filmklub, Kvíz és ÖkoMuki, 3D zöld játékok, Locsolóraj, Madárraj), mindegyik a saját aloldalára linkel.
- Számok: `DS · Számok` közvetlenül a galéria alatt (egy számforrás, forrással).
- Szétválasztás: a `DS · Domb` elválasztók levéve erről az oldalról; tartalomtípus szerinti sorrend és váltakozó háttér (lásd a lap 5. pontját).

## 5. Oldalszerkezet tartalomtípus szerint
Bemutatkozás (hero képsor) → Bizalom (logók) → Ajánlat (Kinek mit kínálunk?) → Bizonyíték (program-galéria → számok → vélemények) → Menet (négy lépés) → Kérdések → Ajánlatkérés.

## 5/b. Második kör (2026-11-15): eredmények, idézetek, videók
| Osztály | Mit csinál |
|---|---|
| `ds-szam-csoport` | három részes eredményblokk (sötét szekció, `ds-harom`): Önkormányzatoknak · Nagyvállalatoknak és kampányokhoz · Zöld vállalkozásoknak; a számok a meglévő `ds-szam` elemek, csoportonként saját forrássorral |
| `ds-fotosor-sor-idezet` + `ds-idezet-kartya` | oldalra görgethető idézetsáv a Fotósor-lapozóval; 2 kártya látszik egyszerre (mobilon 88%); ha minden kártya látszik, a lapozó elrejtőzik |
| `ds-fotosor-sor-short` + `ds-short` | oldalra görgethető YouTube Shorts-sor (9:16 kártya, 4 / 2,5 / 1,6 látszik); a kártya kattintásra tölti a `youtube-nocookie` lejátszót, előtte semmilyen külső kérés nincs; `dataLayer` esemény: `szolg_short_lejatszas` |

- A hat videó a beeco YouTube-csatornájáról való (a csatorna hírfolyamából), az oEmbed-ellenőrzés mind a hatra 200: Lezárult a 2026-os vízadó szezon; Közel az egymillió liter víz; Nem csak vidéket sújtja az aszály; Kint voltunk a Brain Baron; Megérkezett a Csicsergősz; Így helyezd ki az első madárodúdat. Kiválasztás cím alapján, a tartalmukat nem néztem végig.
- Idézetek: egyelőre csak a két, már korábban kint lévő (BDO, K&H). **Az advisory tagok véleménye nincs meg sehol** (se a repóban, se a Drive-on); szöveg, név, beosztás és a közlési engedély kell hozzá.
- Szám-hiány: a „Zöld vállalkozásoknak” részben csak a 25 000+ regisztrált felhasználó forrásolt. Kell: partnerek száma és beváltott kuponok száma (PartnerApp/backend, Bence). A „Nagyvállalatoknak” rész 1 200+ / 400+ számát a régi oldalról hoztam vissza „beeco belső adatok” forrással; Levi igazolja.
- A `DS · Számok` komponens erről az oldalról lekerült (a /hatasunk oldalon marad); az új eredményblokk nem komponens, mert oldalspecifikus számok vannak benne.

## 6. Nyitott
- Kristóf: jóváhagyás (A: így marad; B: más képsor-minta).
- A régi „1 200+ résztvevő” és „400+ Klímafreskó-résztvevő” szám kikerült a számok blokkból, mert az üzleti terv nem tartalmazza; forrás kell Levitől, ha vissza kell.
- A Designerben az oldalról hiányzik a „A szabályozás a valódi tettek mellé állt” (#miert) és a „Kicsiben kezdeni is lehet” (#letra) szekció, és a hero „Csomagok és szintek ›” linkje (#letra) most a semmibe mutat. Ha a törlés nem szándékos, vissza kell tenni.
