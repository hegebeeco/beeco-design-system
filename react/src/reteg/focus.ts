import { useRef, useState } from 'react';

/** Első billentyűzettel elérhető elem egy konténerben (tiltott és rejtett kimarad). */
const TABBABLE = 'input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
export function firstTabbable(root: Element | null | undefined) {
  return root ? [...root.querySelectorAll<HTMLElement>(TABBABLE)].find((el) => el.offsetParent !== null || el.getClientRects().length > 0) ?? null : null;
}

/** Kezdő fókusz egy ablakban: az első kitölthető mező (nem a súgó ⓘ), ha nincs, az első elérhető elem. */
export function firstField(root: Element | null | undefined) {
  const fields = root ? [...root.querySelectorAll<HTMLElement>('input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled])')] : [];
  return fields.find((el) => el.getClientRects().length > 0) ?? firstTabbable(root);
}

/**
 * Ahová egy most nyíló réteg bezárása után a fókusznak vissza kell térnie: a fókuszban lévő elem. Menüpontnál (a menü közben
 * bezárul, a menüpont eltűnik) a menü nyitógombja – almenünél a legkülső menüé.
 */
function focusedOpener() {
  let el = document.activeElement as HTMLElement | null;
  for (let menu = el?.closest('[role=menu]'); menu?.id; menu = el?.closest('[role=menu]')) {
    const trigger = document.querySelector<HTMLElement>(`[aria-controls="${menu.id}"]`);
    if (!trigger || menu.contains(trigger)) break;
    el = trigger;
  }
  return el === document.body ? null : el;
}

/**
 * Fókusz vissza oda, ahonnan a réteget megnyitották – akkor is, ha a nyitó gomb nem Radix-trigger
 * (vezérelt ablak). Ha menüpontból nyílt (a menü közben bezárult), a menü nyitógombjára tér vissza.
 */
export function useReturnFocus() {
  const opener = useRef<HTMLElement | null>(null);
  return {
    remember() {
      const el = focusedOpener();
      if (el) opener.current = el;
    },
    restore(e: Event) {
      const el = opener.current;
      if (el && el.isConnected) { e.preventDefault(); el.focus(); }
    },
  };
}

/**
 * A Radix Dialog / AlertDialog tartalmához (a shadcn-registry ablakai használják): bezárás után a fókusz nem vész el.
 * A Radix a triggerre fókuszál, és közben letiltja a saját visszaadását – állapotból nyitott ablaknál nincs trigger, így a fókusz
 * a lap elejére esne. A visszaadott függvény a `Content` `onCloseAutoFocus`-a; a hívóé a paraméter.
 * - Csak akkor lép, ha a fókusz tényleg elveszett: a trigger, a hívó kezelője és az app saját fókusza elsőbbséget élvez.
 * - Olyan komponensben hívd, amely csak nyitott ablaknál épül fel (a Portal-on belül): a nyitó elemet az első rajzoláskor jegyzi
 *   meg, mert az `autoFocus` mező utána már elviszi a fókuszt, és olyankor az `onOpenAutoFocus` le sem fut.
 */
export function useDialogReturnFocus(onCloseAutoFocus?: (event: Event) => void) {
  const [opener] = useState(focusedOpener);
  return (event: Event) => {
    onCloseAutoFocus?.(event);
    if (event.defaultPrevented) return;
    // a Radix kezelője (fókusz a triggerre, ha van) ezután, de még ugyanebben a feladatban fut le
    queueMicrotask(() => {
      const active = document.activeElement;
      if (opener?.isConnected && (!active || active === document.body)) opener.focus();
    });
  };
}
