type DialogLayer = {
  dialog: HTMLElement;
  restore: HTMLElement | null;
};

const layers: DialogLayer[] = [];

let scrollLocks = 0;
let previousOverflow = "";
let inertLocks = 0;

export function activateDialog(dialog: HTMLElement): () => void {
  const restore = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const previous = layers[layers.length - 1];
  if (previous) previous.dialog.setAttribute("inert", "");
  layers.push({ dialog, restore });
  dialog.focus();

  let released = false;
  return () => {
    if (released) return;
    released = true;
    const index = layers.findIndex((layer) => layer.dialog === dialog);
    if (index >= 0) layers.splice(index, 1);
    dialog.removeAttribute("inert");
    const top = layers[layers.length - 1];
    if (top) top.dialog.removeAttribute("inert");
    restore?.focus();
  };
}

export function lockBodyScroll(): () => void {
  if (scrollLocks === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollLocks += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLocks = Math.max(0, scrollLocks - 1);
    if (scrollLocks === 0) document.body.style.overflow = previousOverflow;
  };
}

export function inertAppRoot(): () => void {
  const root = document.getElementById("app-root");
  if (inertLocks === 0 && root) root.setAttribute("inert", "");
  inertLocks += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    inertLocks = Math.max(0, inertLocks - 1);
    if (inertLocks === 0) root?.removeAttribute("inert");
  };
}
