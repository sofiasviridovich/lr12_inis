import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.removeItem("digital-shop-cart");
  });
});

test("быстрый просмотр удерживает фокус, закрывается по Esc и показывает alertdialog", async ({
  page,
}) => {
  await page.goto("/products");
  await expect(page.getByRole("heading", { name: "Каталог цифровых товаров" })).toBeVisible();

  const card = page.getByRole("article").filter({ hasText: "Основы веб-дизайна" });
  const open = card.getByRole("button", { name: "Быстрый просмотр" });
  await open.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Основы веб-дизайна" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toBeFocused();

  for (let step = 0; step < 12; step += 1) {
    await page.keyboard.press("Tab");
    await expect
      .poll(() => dialog.evaluate((node) => node.contains(document.activeElement)))
      .toBe(true);
  }

  await dialog.getByRole("button", { name: "Добавить в корзину" }).click();
  const alert = page.getByRole("alertdialog", { name: "Товар добавлен в корзину" });
  await expect(alert).toBeVisible();
  await expect(alert).toBeFocused();

  await page.keyboard.press("Tab");
  await expect
    .poll(() => alert.evaluate((node) => node.contains(document.activeElement)))
    .toBe(true);

  await page.keyboard.press("Escape");
  await expect(alert).toBeHidden();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Добавить в корзину" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
});

test("поиск в шапке — диалог, который закрывается по Esc и фильтрует каталог", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Курсы по дизайну и вёрстке" })).toBeVisible();
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Перейти к содержимому" });
  await expect(skip).toBeFocused();

  await page.getByRole("button", { name: "Поиск" }).click();
  const dialog = page.getByRole("dialog", { name: "Поиск по каталогу" });
  await expect(dialog).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Поиск" })).toBeFocused();

  await page.getByRole("button", { name: "Поиск" }).click();
  await dialog.getByLabel("Название курса").fill("Figma");
  await dialog.getByRole("button", { name: "Найти" }).click();
  await expect(page).toHaveURL(/q=Figma/);
  await expect(page.getByRole("heading", { name: "Figma для дизайнеров" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(1);
});
