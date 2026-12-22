export declare function firstTabbable(root: Element | null | undefined): HTMLElement | null;
/** Kezdő fókusz egy ablakban: az első kitölthető mező (nem a súgó ⓘ), ha nincs, az első elérhető elem. */
export declare function firstField(root: Element | null | undefined): HTMLElement | null;
/**
 * Fókusz vissza oda, ahonnan a réteget megnyitották – akkor is, ha a nyitó gomb nem Radix-trigger
 * (vezérelt ablak). Ha menüpontból nyílt (a menü közben bezárult), a menü nyitógombjára tér vissza.
 */
export declare function useReturnFocus(): {
    remember(): void;
    restore(e: Event): void;
};
/**
 * A Radix Dialog / AlertDialog tartalmához (a shadcn-registry ablakai használják): bezárás után a fókusz nem vész el.
 * A Radix a triggerre fókuszál, és közben letiltja a saját visszaadását – állapotból nyitott ablaknál nincs trigger, így a fókusz
 * a lap elejére esne. A visszaadott függvény a `Content` `onCloseAutoFocus`-a; a hívóé a paraméter.
 * - Csak akkor lép, ha a fókusz tényleg elveszett: a trigger, a hívó kezelője és az app saját fókusza elsőbbséget élvez.
 * - Olyan komponensben hívd, amely csak nyitott ablaknál épül fel (a Portal-on belül): a nyitó elemet az első rajzoláskor jegyzi
 *   meg, mert az `autoFocus` mező utána már elviszi a fókuszt, és olyankor az `onOpenAutoFocus` le sem fut.
 */
export declare function useDialogReturnFocus(onCloseAutoFocus?: (event: Event) => void): (event: Event) => void;
