import Link from "next/link";
import Layout from "@/components/Layout";
import QuantitySelector from "@/components/QuantitySelector";
import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const { items, setQuantity, removeItem, totalPrice } = useCart();

  return (
    <Layout title="Корзина — DigitalStore" description="Выбранные цифровые товары.">
      <div className="container py-4 py-md-5">
        <h1 className="h3 fw-bold mb-4">Корзина</h1>

        {items.length === 0 ? (
          <p className="text-body-secondary">
            Корзина пуста. <Link href="/products">Перейти в каталог</Link>
          </p>
        ) : (
          <>
            <ul className="list-unstyled d-grid gap-3 mb-4">
              {items.map((item) => (
                <li key={item.id} className="card border-0 shadow-sm product-card" data-testid="cart-item">
                  <div className="card-body d-flex flex-wrap align-items-center gap-3">
                    <img
                      src={item.imageUrl}
                      alt=""
                      width={72}
                      height={72}
                      className="rounded cart-thumb"
                    />
                    <div className="me-auto">
                      <h2 className="h5 mb-1">{item.name}</h2>
                      <p className="product-price mb-0">{item.price}$</p>
                    </div>
                    <QuantitySelector
                      value={item.quantity}
                      onChange={(quantity) => setQuantity(item.id, quantity)}
                    />
                    <p className="product-price mb-0">{item.price * item.quantity}$</p>
                    <button
                      type="button"
                      className="btn btn-link text-white"
                      onClick={() => removeItem(item.id)}
                    >
                      Удалить
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <p className="fs-4 mb-0">
              Итого: <strong className="product-price">{totalPrice}$</strong>
            </p>
          </>
        )}
      </div>
    </Layout>
  );
}
