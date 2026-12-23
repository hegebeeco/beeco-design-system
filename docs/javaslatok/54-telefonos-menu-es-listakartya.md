# Javaslat 54 – telefonos menü, tömör listakártya, tömör oldalfej

*Állapot: **jóváhagyva** · készítette: Claude (admin-képernyők) · dátum: 2026-12-22*

## 1. Igény
- Hol: admin oldalsáv, telefonos menü, Partnerek, POI-k, Kuponok, Hibajelentések, Analitika.
- Mit old meg: telefonon a menü minden pontja görgetés nélkül látszik, a listák rövidebbek, a menü számlálója nem töri el a feliratot.
- Ma helyette: 86% széles egyoszlopos fiók; kártyánként minden adat címkével, „Részletek” lenyitóval.

## 2. Mire épül
`AppShell`, `DataTable mobile="cards"` (Javaslat 15), `PageHeader`, `HelpButton`. Új komponens nincs, csak kikapcsolt alapú propok.

## 3. Változatok
| | A – bekapcsolható propok (választott) | B – mindenhol új alap |
|---|---|---|
| Előny | a partner-app és a Kaptár kinézete nem változik | egy kinézet |
| Hátrány | négy opcionális prop | jóváhagyás nélkül változna más termék |

## 4. API
```tsx
<AppShell drawer="full" nav={[{ items: [{ href, label, count: 14, countLabel: '14 nyitott hibajelentés' }] }]} />
<DataTable mobile="cards" cards="compact" />   // meta.cardCell, meta.card: 'line' | 'footer'
<PageHeader phone="compact" actions={<Button>Új <span className="bc-hide-phone">partner</span></Button>} />
```

## 5. Szélső esetek
- 320 px: a menü egy oszlopra vált, görgethető. Hosszú név: a kártyán több sorba törik. 100+ számláló: „99+”.
- `cards="compact"` csak ott, ahol a cím a teljes adatlapra visz: a `detail` oszlopok és a lenyitó a kártyán nem látszanak.

## 6. Hozzáférhetőség
A kártya címkéi a képernyőolvasónak megmaradnak; `cardCell` mellett nincs külön címke, ezért annak a szövege legyen önmagában érthető; a gombok legalább 44 px-esek; a menü továbbra is fókuszcsapdás ablak, Esc zárja.

## 7. Döntés
- Dátum: 2026-12-23 · Kristóf: „Jóváhagyom” · Választott változat: A.
- Képek: „Termék · Admin-képernyők” artifact, „Javaslat: oldalsáv és telefon” oldal.
