/**
 * История цен каталога. По этим документам MongoDB считает среднюю цену
 * категории за каждый месяц. Имена первых курсов совпадают с витриной.
 */
const PERIODS = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];

const TREND = {
  "Веб-дизайн": [0, 2, 3, 5, 6, 8],
  "UI/UX": [0, 3, 6, 8, 11, 14],
  Инструменты: [0, -1, -2, -2, -4, -5],
  Вёрстка: [0, 0, 1, 1, 3, 4],
};

const PRODUCTS = [
  { name: "Основы веб-дизайна", category: "Веб-дизайн", price: 50 },
  { name: "Типографика в вебе", category: "Веб-дизайн", price: 44 },
  { name: "Цвет и композиция", category: "Веб-дизайн", price: 58 },
  { name: "UI/UX дизайн PRO", category: "UI/UX", price: 79 },
  { name: "Исследование пользователей", category: "UI/UX", price: 66 },
  { name: "Дизайн-системы", category: "UI/UX", price: 90 },
  { name: "Figma для дизайнеров", category: "Инструменты", price: 45 },
  { name: "Прототипы в Figma", category: "Инструменты", price: 36 },
  { name: "Адаптивная вёрстка", category: "Вёрстка", price: 60 },
  { name: "CSS Grid и Flexbox", category: "Вёрстка", price: 48 },
];

function buildPriceSnapshots() {
  const snapshots = [];

  for (const product of PRODUCTS) {
    PERIODS.forEach((period, index) => {
      snapshots.push({
        productName: product.name,
        category: product.category,
        period,
        price: product.price + TREND[product.category][index],
      });
    });
  }

  return snapshots;
}

module.exports = { PERIODS, PRODUCTS, buildPriceSnapshots };
