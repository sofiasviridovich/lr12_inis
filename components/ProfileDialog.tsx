import { useState } from "react";
import AccessibleDialog from "@/components/AccessibleDialog";

export default function ProfileDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="btn btn-link text-white p-2"
        type="button"
        aria-label="Профиль"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? "profile-dialog" : undefined}
        onClick={() => setOpen(true)}
      >
        <img className="header-icon" src="/images/user.png" alt="" width={40} height={40} />
      </button>
      <AccessibleDialog
        id="profile-dialog"
        open={open}
        onClose={() => setOpen(false)}
        title="Профиль"
        description="Вы просматриваете магазин как гость. Отдельный вход в этой версии не требуется."
      >
        <button className="btn btn-primary" type="button" onClick={() => setOpen(false)}>
          Понятно
        </button>
      </AccessibleDialog>
    </>
  );
}
