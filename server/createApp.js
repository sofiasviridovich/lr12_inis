const path = require("path");
const express = require("express");
const { randomUUID } = require("crypto");
const { helmetMiddleware } = require("./helmet");
const { sanitizeSearchQuery } = require("./sanitizeQuery");
const { createReviewStore } = require("./reviewStore");
const {
  validateReview,
  validateReviewQuery,
  rejectInvalid,
  sanitizeReview,
} = require("./reviewMiddleware");
const { loadAnalyticsSummary } = require("./analytics");

function createApp(options = {}) {
  const filePath = options.filePath || path.join(__dirname, "..", "data", "reviews.json");
  const store = createReviewStore(filePath);
  const app = express();

  app.disable("x-powered-by");
  // Первый middleware: заголовки безопасности и CSP для всех ответов.
  app.use(helmetMiddleware());
  app.use(sanitizeSearchQuery);

  app.get("/api/analytics/summary", async (req, res) => {
    try {
      const summary = await (options.getAnalytics || loadAnalyticsSummary)();
      res.json(summary);
    } catch (error) {
      console.error(error);
      res.status(503).json({ message: "Не удалось собрать аналитику" });
    }
  });

  app.get("/api/reviews", validateReviewQuery, rejectInvalid, (req, res) => {
    res.json({ reviews: store.listByProduct(req.query.productId) });
  });

  app.post(
    "/api/reviews",
    express.json({ limit: "16kb" }),
    validateReview,
    rejectInvalid,
    sanitizeReview,
    (req, res) => {
      const review = store.add({
        id: randomUUID(),
        productId: req.body.productId,
        author: req.body.author,
        text: req.body.text,
        createdAt: new Date().toISOString(),
      });
      res.status(201).json({ review });
    }
  );

  if (options.echoQuery) {
    app.get("/echo", (req, res) => {
      res.json({ url: req.url });
    });
  }

  app.use((error, _req, res, next) => {
    if (error && (error.type === "entity.parse.failed" || error instanceof SyntaxError)) {
      res.status(400).json({ message: "Некорректное тело запроса" });
      return;
    }
    next(error);
  });

  return app;
}

module.exports = { createApp };
