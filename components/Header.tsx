import Link from "next/link";
import { useRouter } from "next/router";
import ProfileDialog from "@/components/ProfileDialog";
import SearchDialog from "@/components/SearchDialog";
import { useCart } from "@/context/CartContext";

function goodsWord(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "товар";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "товара";
  return "товаров";
}

export default function Header() {
  const { totalCount } = useCart();
  const { pathname } = useRouter();
  const catalogCurrent = pathname === "/products" || pathname.startsWith("/products/");
  const analyticsCurrent = pathname === "/analytics";
  const cartCurrent = pathname === "/cart";
  const cartName = totalCount > 0 ? `Корзина, ${totalCount} ${goodsWord(totalCount)}` : "Корзина";

  return (
    <header className="border-bottom border-secondary-subtle">
      <a className="skip-link" href="#main-content">
        Перейти к содержимому
      </a>
      <div className="container py-3 py-md-4">
        <div className="d-flex align-items-center justify-content-between gap-3">
          <Link href="/" className="d-flex align-items-center gap-2 gap-md-3 text-decoration-none">
            <img
              className="header-logo"
              src="/images/logo.svg"
              alt=""
              width={64}
              height={64}
            />
            <span className="h2 fw-bold mb-0 text-white">DigitalStore</span>
          </Link>

          <nav aria-label="Основная навигация">
            <ul className="nav-list" role="list">
              <li>
                <Link
                  href="/products"
                  className="btn btn-link text-white"
                  aria-current={catalogCurrent ? "page" : undefined}
                >
                  Каталог
                </Link>
              </li>
              <li>
                <Link
                  href="/analytics"
                  className="btn btn-link text-white"
                  aria-current={analyticsCurrent ? "page" : undefined}
                >
                  Аналитика
                </Link>
              </li>
              <li>
                <SearchDialog />
              </li>
              <li>
                <Link
                  href="/cart"
                  className="btn btn-link text-white p-2 position-relative"
                  aria-label={cartName}
                  aria-current={cartCurrent ? "page" : undefined}
                >
                  <img
                    className="header-icon"
                    src="/images/cart.png"
                    alt=""
                    width={40}
                    height={40}
                  />
                  {totalCount > 0 && (
                    <span
                      className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-primary"
                      aria-hidden="true"
                    >
                      {totalCount}
                    </span>
                  )}
                </Link>
              </li>
              <li>
                <ProfileDialog />
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
