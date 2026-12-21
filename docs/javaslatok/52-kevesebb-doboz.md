# Javaslat 52 – Kevesebb doboz: térköz és halvány vonal a keretek helyett

*Állapot: **jóváhagyva (A változat, 2026-12-21)** · készítette: Claude (partner-app munkamenet) · dátum: 2026-12-17*
*Irány: Kristóf, 2026-12-17 – „teljes mértékben kevesebb container, doboz ahova nem kell, inkább térközzel válasszuk szét a tartalmakat vagy halvány vonalakkal; a partner és admin app DS-ét is finomítani kell e mentén”.*

## 1. Igény
- **Hol kell:** partner-app és admin, minden oldal.
- **Mit old meg:** a felületek zsúfoltak. A partner-app 56 mért nézetében (28 oldal asztali és telefonos szélességben) 340 nem kattintható doboz volt, ebből 106 egy másik dobozon belül. A sok egyforma keret miatt nem látszik, mi a fontos és mi kattintható.
- **Mit használtak eddig:** keretes `bc-card` minden szakasznak; a DS-sablonok is ezt rajzolták alapból.

## 2. Mire épül
- Meglévő elemek: `bc-divided`, `bc-divider`, `bc-section-title` (Javaslat 19), DataTable `bare`.
- Szint: CSS-módosítók és sablon-alapértékek, új React-komponens nincs.

## 3. Változatok
| | A | B | C |
|---|---|---|---|
| Mi | keret nélküli szakasz az alap, doboz csak 5 esetben (szabálykönyv 6/B) | marad a kártya, de 1 px-es, árnyék nélküli (`is-flat`) | egy nagy kártya oldalanként, benne vonalak |
| Előny | a kattintható elem tényleg kiemelkedik; telefonon több hely marad a szövegnek | kis változás | fehér háttér a szöveg alatt |
| Hátrány | a meglévő oldalak kinézete változik | a dobozok száma nem csökken | a lista, tábla, figyelmeztetés megint doboz a dobozban |

**Javaslat:** A.

## 4. Mi változik a DS-ben
| Elem | Változás |
|---|---|
| `.bc-card.is-bare` | új módosító: nincs keret, háttér, árnyék, belső margó |
| `.bc-divided` | a vonal 2 px helyett 1 px (`line-soft`) |
| `.bc-section-head` | új: cím balra, művelet jobbra |
| `.bc-stats.is-flat` | új: számsor keret nélkül |
| FormSection, InfoCard, ChartCard | alapból keret nélkül; `framed` adja vissza a régit |
| DetailPage, Dashboard, ListPage | összegzés, számsor, üres állapot keret nélkül |
| `.bc-main.bc-honeycomb` | a munkafelület háttérmintája halványabb, mert a szöveg most közvetlenül rajta áll |
| `.bc-chart-card.is-bare > .bc-disclosure` | a keret nélküli grafikonban nincs belső vonal a „Hogyan olvasd?” fölött – a vonal a szakaszhatár |
| `oldal-meres.js` | új „Doboz” (P3) lelet: keretes doboz keretes dobozban |

Név nem tűnt el, kötelező prop nem jött: MELLÉK verzió. A kinézet viszont minden fogyasztónál változik, ahol a fenti sablonokat használják.

## 5. Szélső esetek (tesztlapon)
- `vezerlok`: két FormSection egymás alatt, `framed`, tagolt szakaszok hosszú címmel és művelettel.
- `adat-mutato`: lapos számsor, hiányzó értékkel.
- `sablon-*`: részletek, irányítópult, szerkesztő, üres lista.

## 6. API
```tsx
<div className="bc-divided">
  <section>
    <div className="bc-section-head"><h2 className="bc-section-title">Időpont</h2><a href="…">Részletek</a></div>
    …
  </section>
</div>
<FormSection title="Alapadatok">…</FormSection>   {/* keret nélkül */}
<FormSection framed title="…">…</FormSection>      {/* a régi kinézet */}
```

## 7. Hozzáférhetőség
A szakaszokat cím jelöli (`h2`/`h3`), nem csak a vonal. A `line-soft` díszítő elválasztó, vezérlő határa nem lehet.

## 8. Döntés (Kristóf tölti ki)
- Dátum: 2026-12-21
- Választott változat: A (Kristóf: „a javaslataid elfogadom”)
- Megjegyzés / módosítás: a partner `Section`/`Sections` elemei maradnak; a figyelmet kérő szám kiemelése megmarad méz színű vonallal (V5); a belépés és a regisztráció is a hatókörbe tartozik (V9: egy fő felület, doboz a dobozban nincs).
