const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

export function getFocusableElements(container: ParentNode): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((element) => {
    if (element.hasAttribute("disabled") || element.getAttribute("aria-hidden") === "true") {
      return false;
    }
    return element.closest("[inert]") === null;
  });
}

/** Куда перевести фокус по Tab. null — браузер сам переходит к следующему элементу внутри диалога. */
export function getTabDestination(
  dialog: HTMLElement,
  active: Element | null,
  shiftKey: boolean
): HTMLElement | null {
  const nodes = getFocusableElements(dialog);
  if (nodes.length === 0) return dialog;

  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  const inside = active !== null && dialog.contains(active);

  if (shiftKey) {
    if (!inside || active === first || active === dialog) return last;
    return null;
  }

  if (!inside || active === last || active === dialog) return first;
  return null;
}
