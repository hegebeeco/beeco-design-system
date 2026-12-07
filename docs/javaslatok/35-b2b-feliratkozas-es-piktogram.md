# Javaslat 35 – B2B feliratkozás blokk és egységes piktogram-szín

*Állapot: **jóváhagyásra vár** (Kristóf kérésére készült, 2026-11-15; stagingen próbálható) · készítette: Claude.*

## 1. Igény (Kristóf)
- A B2B-oldalakon egységesen **fehér flekk és fekete piktogram** legyen, mert most kevert (sárga és fehér flekkes ikonok).
- Kompakt B2B feliratkozás blokk, amivel az érdeklődők híreket, új szolgáltatásokat, kampányokat és kollaborációkat kérhetnek. Minden B2B-oldal közepére.

## 2. Piktogram-szabály
- A `fs-piko-*` készletből 11 ikonban a flekk sárga (`#FECF39`), a többiben fehér. A B2B-tartalomban (`ds-kartya-piko`) használt 9 sárga ikonról új, **fehér flekkes** változat készült: `fs-piko-<név>-feher.svg` (olvas, play, kuka, otlet, sziv, taska, doboz, posta, telepules; asset-mappa: `01 Márka`). Az eredeti SVG-k nem változtak, mert a navigáció és más oldalak használják őket.
- Cserélve: `DS · Céges ajánlatok` és `DS · Utak` komponens (egy helyen), valamint a B2B-oldalak saját kártyái.
- Szabály: B2B-oldalon ikon = fekete rajz fehér flekken, sárga nincs. (Forrás-SVG-ben a sárga helyén fehér; a fekete körvonal marad.)

## 3. `DS · B2B feliratkozás` (új komponens, csoport: beeco DS)
- A `DS · Ajánlatkérés` natív Webflow-űrlapjának stílusára épül, kompakt sáv (`ds-szekcio ds-hatter-feher ds-bizalom`).
- Mezők: e-mail (kötelező), érdeklődési körök (Hírek · Új szolgáltatások · Kampányok · Kollaborációk), kötelező hozzájárulás, adatkezelési link. Űrlapnév: `B2B_FELIRATKOZAS`; azonosítók: `feliratkozas`, `feliratkozas-urlap`, `feliratkozas-email` (nem ütközik az ajánlatkérővel).
- A beküldött adat a Webflow űrlap-beküldései közé kerül. **Nyitott:** a levelezőlistába (Sender) kötés és az értesítés címzettje; amíg ez nincs bekötve, a feliratkozásokat valakinek kézzel kell átvinnie.
- Elhelyezés: az oldal szekcióinak közepe (a szekciók számának fele).

## 4. Döntés (Kristóf tölti ki)
- Dátum: · Jóváhagyva / módosítás:
