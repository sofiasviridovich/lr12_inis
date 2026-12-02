import { FormEvent, useId, useState } from "react";
import { useRouter } from "next/router";
import AccessibleDialog from "@/components/AccessibleDialog";

export default function SearchDialog() {
  const router = useRouter();
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  function close() {
    setOpen(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = query.trim();
    setOpen(false);
    void router.push(next ? `/products?q=${encodeURIComponent(next)}` : "/products");
  }

  return (
    <>
      <button
        className="btn btn-link text-white p-2"
        type="button"
        aria-label="Поиск"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? "search-dialog" : undefined}
        onClick={() => setOpen(true)}
      >
        <img className="header-icon" src="/images/search.png" alt="" width={40} height={40} />
      </button>

      <AccessibleDialog
        id="search-dialog"
        open={open}
        onClose={close}
        title="Поиск по каталогу"
        description="Введите часть названия курса. Поиск откроет каталог с подходящими товарами."
      >
        <form onSubmit={submit}>
          <label className="form-label" htmlFor={inputId}>
            Название курса
          </label>
          <input
            id={inputId}
            className="form-control search-dialog__input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={100}
            autoComplete="off"
          />
          <div className="d-grid gap-2 d-sm-flex mt-3">
            <button className="btn btn-primary flex-fill" type="submit">
              Найти
            </button>
            <button className="btn btn-outline-primary flex-fill" type="button" onClick={close}>
              Отмена
            </button>
          </div>
        </form>
      </AccessibleDialog>
    </>
  );
}
