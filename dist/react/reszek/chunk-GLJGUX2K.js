/* beeco design system – GENERÁLT FÁJL (tools/react-build.js), forrás: react/ */

// react/src/reteg/focus.ts
import { useRef, useState } from "react";
var TABBABLE = 'input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
function firstTabbable(root) {
  return root ? [...root.querySelectorAll(TABBABLE)].find((el) => el.offsetParent !== null || el.getClientRects().length > 0) ?? null : null;
}
function firstField(root) {
  const fields = root ? [...root.querySelectorAll("input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled])")] : [];
  return fields.find((el) => el.getClientRects().length > 0) ?? firstTabbable(root);
}
function focusedOpener() {
  let el = document.activeElement;
  for (let menu = el?.closest("[role=menu]"); menu?.id; menu = el?.closest("[role=menu]")) {
    const trigger = document.querySelector(`[aria-controls="${menu.id}"]`);
    if (!trigger || menu.contains(trigger)) break;
    el = trigger;
  }
  return el === document.body ? null : el;
}
function useReturnFocus() {
  const opener = useRef(null);
  return {
    remember() {
      const el = focusedOpener();
      if (el) opener.current = el;
    },
    restore(e) {
      const el = opener.current;
      if (el && el.isConnected) {
        e.preventDefault();
        el.focus();
      }
    }
  };
}
function useDialogReturnFocus(onCloseAutoFocus) {
  const [opener] = useState(focusedOpener);
  return (event) => {
    onCloseAutoFocus?.(event);
    if (event.defaultPrevented) return;
    queueMicrotask(() => {
      const active = document.activeElement;
      if (opener?.isConnected && (!active || active === document.body)) opener.focus();
    });
  };
}

export {
  firstTabbable,
  firstField,
  useReturnFocus,
  useDialogReturnFocus
};
