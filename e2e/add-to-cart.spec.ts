import { expect, test } from "@playwright/test";

const catalog = [
  {
    _id: "64b000000000000000000001",
    name: "Основы веб-дизайна",
    price: 50,
    imageUrl: "/images/product1.jpg",
  },
  {
    _id: "64b000000000000000000002",
    name: "UI/UX дизайн PRO",
    price: 79,
    imageUrl: "/images/product2.jpg",
  },
];

test("Добавление в корзину: товар из каталога появляется в списке корзины", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.removeItem("digital-shop-cart");
  });

  await page.route("**/api/products", async (route) => {
    if (route.request().method() !== "GET") {
      await route.continue();
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(catalog),
    });
  });

  await page.goto("/products");

  await expect(page.getByTestId("catalog-source")).toHaveText("Данные каталога получены из API");
  await expect(page.getByRole("heading", { name: "Каталог цифровых товаров" })).toBeVisible();

  const card = page.getByRole("article").filter({ hasText: "Основы веб-дизайна" });
  await expect(card).toBeVisible();
  await card.getByRole("button", { name: "Добавить в корзину" }).click();

  await page.getByRole("link", { name: "Корзина" }).click();

  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.getByRole("heading", { name: "Корзина" })).toBeVisible();

  const cartItem = page.getByTestId("cart-item");
  await expect(cartItem).toBeVisible();
  await expect(cartItem).toContainText("Основы веб-дизайна");
  await expect(cartItem).toContainText("50$");
  await expect(page.getByText("Итого:")).toContainText("50$");
});
