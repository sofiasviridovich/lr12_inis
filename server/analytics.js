const { MongoClient } = require("mongodb");
const { buildPriceSnapshots } = require("./priceSeed");

const MONTHS = {
  "01": "Январь",
  "02": "Февраль",
  "03": "Март",
  "04": "Апрель",
  "05": "Май",
  "06": "Июнь",
  "07": "Июль",
  "08": "Август",
  "09": "Сентябрь",
  "10": "Октябрь",
  "11": "Ноябрь",
  "12": "Декабрь",
};

let dbPromise;
let memoryServer;

function round2(value) {
  return Math.round(value * 100) / 100;
}

function periodLabel(period) {
  const [year, month] = period.split("-");
  return `${MONTHS[month] || month} ${year}`;
}

/**
 * Приводит строки агрегации к рядам линейного графика:
 * одна линия на категорию, общая ось месяцев.
 */
function formatSummary(rows) {
  const periods = [...new Set(rows.map((row) => row._id.period))].sort();
  const byCategory = new Map();

  for (const row of rows) {
    const category = row._id.category;
    if (!byCategory.has(category)) byCategory.set(category, new Map());
    byCategory.get(category).set(row._id.period, {
      averagePrice: round2(row.averagePrice),
      productCount: row.productCount,
    });
  }

  const series = [...byCategory.keys()]
    .sort((a, b) => a.localeCompare(b, "ru"))
    .map((category) => {
      const points = byCategory.get(category);
      return {
        category,
        periods: periods.map(periodLabel),
        averagePrices: periods.map((period) => points.get(period)?.averagePrice ?? null),
        productCounts: periods.map((period) => points.get(period)?.productCount ?? 0),
      };
    });

  return {
    title: "Динамика средней цены по категориям",
    description: "Средняя цена товаров категории за каждый месяц.",
    xAxis: "Месяц",
    yAxis: "Средняя цена, $",
    currency: "USD",
    periods: periods.map(periodLabel),
    series,
  };
}

/**
 * Группировка снимков цен: категория + месяц, среднее и число товаров.
 * Вычисления выполняет MongoDB, а не приложение.
 */
async function aggregatePriceDynamics(db) {
  const rows = await db
    .collection("priceSnapshots")
    .aggregate([
      {
        $group: {
          _id: { category: "$category", period: "$period" },
          averagePrice: { $avg: "$price" },
          productCount: { $sum: 1 },
        },
      },
      { $sort: { "_id.period": 1, "_id.category": 1 } },
    ])
    .toArray();

  return formatSummary(rows);
}

async function ensureSeed(db) {
  const collection = db.collection("priceSnapshots");
  const count = await collection.estimatedDocumentCount();
  if (count === 0) {
    await collection.insertMany(buildPriceSnapshots());
  }
  await collection.createIndex({ category: 1, period: 1 });
}

async function openDb() {
  const uri = process.env.MONGODB_URI;
  let client;

  // Явный os-адаптер: драйвер MongoDB 7.6+ в Jest не собирает metadata и сервер рвёт рукопожатие.
  const clientOptions = { runtimeAdapters: { os: require("os") } };

  if (uri) {
    client = new MongoClient(uri, clientOptions);
    await client.connect();
    console.log("> Analytics MongoDB:", uri);
  } else {
    const { MongoMemoryServer } = require("mongodb-memory-server");
    memoryServer = await MongoMemoryServer.create();
    client = new MongoClient(memoryServer.getUri(), clientOptions);
    await client.connect();
    console.log("> Analytics MongoDB: in-memory server (MONGODB_URI не задан)");
  }

  const db = client.db(process.env.MONGODB_DB || "digitalshop");
  await ensureSeed(db);
  return db;
}

function getDb() {
  if (!dbPromise) {
    dbPromise = openDb().catch((error) => {
      dbPromise = undefined;
      throw error;
    });
  }
  return dbPromise;
}

async function loadAnalyticsSummary() {
  const db = await getDb();
  return aggregatePriceDynamics(db);
}

module.exports = {
  formatSummary,
  aggregatePriceDynamics,
  loadAnalyticsSummary,
  periodLabel,
  round2,
};
