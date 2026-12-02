/**
 * @jest-environment node
 */
const { MongoMemoryServer } = require("mongodb-memory-server");
const { MongoClient } = require("mongodb");
const { createApp } = require("./createApp");
const { buildPriceSnapshots } = require("./priceSeed");
const { aggregatePriceDynamics, formatSummary } = require("./analytics");

function listen(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => resolve(server));
  });
}

describe("GET /api/analytics/summary", () => {
  it("отдаёт ряды, которые подготовила функция аналитики", async () => {
    const summary = formatSummary([
      {
        _id: { category: "Вёрстка", period: "2026-07" },
        averagePrice: 54,
        productCount: 2,
      },
    ]);
    const app = createApp({ getAnalytics: async () => summary });
    const server = await listen(app);
    const address = server.address();
    const response = await fetch(`http://127.0.0.1:${address.port}/api/analytics/summary`);
    const body = await response.json();
    await new Promise((resolve) => server.close(resolve));

    expect(response.status).toBe(200);
    expect(body.series[0].category).toBe("Вёрстка");
    expect(body.series[0].averagePrices).toEqual([54]);
    expect(body.xAxis).toBe("Месяц");
    expect(body.yAxis).toBe("Средняя цена, $");
  });
});

describe("агрегация MongoDB", () => {
  /** @type {import("mongodb-memory-server").MongoMemoryServer} */
  let memory;
  /** @type {import("mongodb").MongoClient} */
  let client;

  beforeAll(async () => {
    memory = await MongoMemoryServer.create();
    client = new MongoClient(memory.getUri(), { runtimeAdapters: { os: require("os") } });
    await client.connect();
    await client.db("digitalshop").collection("priceSnapshots").insertMany(buildPriceSnapshots());
  }, 180000);

  afterAll(async () => {
    if (client) await client.close();
    if (memory) await memory.stop();
  });

  it("считает среднюю цену по категории и месяцу", async () => {
    const summary = await aggregatePriceDynamics(client.db("digitalshop"));
    const design = summary.series.find((series) => series.category === "Веб-дизайн");
    const july = buildPriceSnapshots().filter(
      (item) => item.category === "Веб-дизайн" && item.period === "2026-07"
    );
    const expected = july.reduce((sum, item) => sum + item.price, 0) / july.length;

    expect(design.periods[0]).toBe("Июль 2026");
    expect(design.averagePrices[0]).toBeCloseTo(expected, 2);
    expect(design.productCounts[0]).toBe(july.length);
    expect(summary.series.map((series) => series.category)).toEqual(
      ["UI/UX", "Веб-дизайн", "Вёрстка", "Инструменты"].sort((a, b) => a.localeCompare(b, "ru"))
    );
  });
});
