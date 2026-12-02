import { useState } from "react";
import Link from "next/link";
import AccessibleDialog from "@/components/AccessibleDialog";
import QuantitySelector from "@/components/QuantitySelector";
import Rating from "@/components/Rating";
import { useCart } from "@/context/CartContext";
import { formatStock, type Product } from "@/lib/products";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [quickOpen, setQuickOpen] = useState(false);
  const [addedOpen, setAddedOpen] = useState(false);
  const available = product.stock > 0;
  const dialogId = `quick-view-${product.id}`;

  function addFromPreview() {
    addItem(product, quantity);
    setAddedOpen(true);
  }

  return (
    <article className="card h-100 border-0 shadow-sm product-card">
      <Link href={`/products/${product.id}`} aria-label={product.name}>
        <img className="card-img-top product-card__image" src={product.imageUrl} alt="" />
      </Link>

      <div className="card-body d-flex flex-column align-items-center text-center gap-2">
        <h2 className="card-title h5 fw-bold mb-0">
          <Link href={`/products/${product.id}`} className="product-card__title">
            {product.name}
          </Link>
        </h2>
        <p className="card-text text-body-secondary small mb-0">{product.description}</p>
        <Rating value={product.rating} />
        <p className={`small mb-0 stock ${available ? "stock--in" : "stock--out"}`}>
          {formatStock(product.stock)}
        </p>

        <div className="d-flex flex-wrap align-items-center justify-content-center gap-3 mt-2 w-100">
          <p className="product-price fs-5 mb-0">
            <span className="visually-hidden">Цена: </span>
            {product.price}$
          </p>

          <QuantitySelector value={quantity} onChange={setQuantity} />
        </div>
      </div>

      <div className="card-footer border-0 bg-transparent pt-0 pb-3 px-3">
        <div className="d-grid gap-2">
          <button
            className="btn btn-outline-primary"
            type="button"
            onClick={() => addItem(product, quantity)}
            disabled={!available}
          >
            Добавить в корзину
          </button>
          <button
            className="btn btn-outline-primary"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={quickOpen}
            aria-controls={quickOpen ? dialogId : undefined}
            onClick={() => setQuickOpen(true)}
          >
            Быстрый просмотр
          </button>
          <Link href={`/products/${product.id}`} className="btn btn-primary">
            Подробнее
          </Link>
        </div>
      </div>

      <AccessibleDialog
        id={dialogId}
        open={quickOpen}
        trapActive={quickOpen && !addedOpen}
        onClose={() => {
          setQuickOpen(false);
          setAddedOpen(false);
        }}
        role="dialog"
        title={product.name}
        description={product.description}
      >
        <img className="quick-view__image" src={product.imageUrl} alt="" />
        <Rating value={product.rating} />
        <p className={`small stock ${available ? "stock--in" : "stock--out"}`}>
          {formatStock(product.stock)}
        </p>
        <p className="product-price fs-3">
          <span className="visually-hidden">Цена: </span>
          {product.price}$
        </p>
        <div className="mb-3">
          <QuantitySelector value={quantity} onChange={setQuantity} size="md" />
        </div>
        <div className="d-grid gap-2 d-sm-flex">
          <button
            className="btn btn-outline-primary flex-fill"
            type="button"
            onClick={addFromPreview}
            disabled={!available}
          >
            Добавить в корзину
          </button>
          <Link href={`/products/${product.id}`} className="btn btn-primary flex-fill">
            Подробнее
          </Link>
        </div>
      </AccessibleDialog>

      <AccessibleDialog
        open={addedOpen}
        onClose={() => setAddedOpen(false)}
        role="alertdialog"
        title="Товар добавлен в корзину"
        description={`${product.name}: ${quantity} шт. на сумму ${product.price * quantity}$`}
      >
        <div className="d-grid gap-2 d-sm-flex">
          <button
            className="btn btn-outline-primary flex-fill"
            type="button"
            onClick={() => setAddedOpen(false)}
          >
            Продолжить покупки
          </button>
          <Link
            href="/cart"
            className="btn btn-primary flex-fill"
            onClick={() => {
              setAddedOpen(false);
              setQuickOpen(false);
            }}
          >
            Перейти в корзину
          </Link>
        </div>
      </AccessibleDialog>
    </article>
  );
}
