const fs = require("fs");
const path = require("path");
const { sanitizePlainText, REVIEW_TEXT_MAX, AUTHOR_MAX } = require("../lib/sanitizeText");

function createReviewStore(filePath) {
  function readAll() {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      if (error && error.code !== "ENOENT") {
        return [];
      }
      return [];
    }
  }

  function writeAll(items) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(items, null, 2), "utf8");
  }

  function present(item) {
    const text = sanitizePlainText(item && item.text).slice(0, REVIEW_TEXT_MAX);
    if (!text) return null;

    const createdAt = typeof item.createdAt === "string" ? item.createdAt : "";
    return {
      id: String(item.id || "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 64),
      productId: Number(item.productId),
      author: sanitizePlainText(item.author).slice(0, AUTHOR_MAX) || "Гость",
      text,
      createdAt,
    };
  }

  return {
    listByProduct(productId) {
      return readAll()
        .map(present)
        .filter((item) => item && item.productId === productId)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, 50);
    },
    add(review) {
      const items = readAll();
      items.push(review);
      writeAll(items);
      return present(review);
    },
  };
}

module.exports = { createReviewStore };
