import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { getTabDestination } from "@/lib/focusTrap";
import { sofiaSans } from "@/lib/font";
import { activateDialog, inertAppRoot, lockBodyScroll } from "@/lib/modalLock";

type AccessibleDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  role?: "dialog" | "alertdialog";
  id?: string;
  trapActive?: boolean;
  children: ReactNode;
};

export default function AccessibleDialog({
  open,
  onClose,
  title,
  description,
  role = "dialog",
  id,
  trapActive = true,
  children,
}: AccessibleDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    const unlockScroll = lockBodyScroll();
    const releaseInert = inertAppRoot();
    const releaseLayer = dialog ? activateDialog(dialog) : () => undefined;

    return () => {
      unlockScroll();
      releaseInert();
      releaseLayer();
    };
  }, [open]);

  useEffect(() => {
    if (!open || !trapActive) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab") return;
      const next = getTabDestination(dialog, document.activeElement, event.shiftKey);
      if (!next) return;
      event.preventDefault();
      next.focus();
    };

    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open, trapActive]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className={`a11y-dialog-root a11y-dialog-root--${role} ${sofiaSans.className}`}>
      <div
        className="a11y-dialog-backdrop"
        onClick={role === "dialog" ? onClose : undefined}
      />
      <div
        ref={dialogRef}
        id={id}
        className={`a11y-dialog a11y-dialog--${role}`}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
      >
        <div className="a11y-dialog__header">
          <h2 id={titleId} className="h4 mb-0">
            {title}
          </h2>
          {role === "dialog" && (
            <button type="button" className="a11y-dialog__close" onClick={onClose}>
              Закрыть
            </button>
          )}
        </div>
        {description ? (
          <p id={descriptionId} className="a11y-dialog__description">
            {description}
          </p>
        ) : null}
        {children}
      </div>
    </div>,
    document.body
  );
}
