const { sanitizePlainText, SEARCH_QUERY_MAX } = require("../lib/sanitizeText");

/**
 * Очищает поисковый запрос в URL до того, как страница его отобразит.
 */
function sanitizeSearchQuery(req, _res, next) {
  try {
    if (!req.url || !req.url.includes("q=")) {
      next();
      return;
    }

    const url = new URL(req.url, "http://127.0.0.1");
    const raw = url.searchParams.get("q");
    if (raw === null) {
      next();
      return;
    }

    const clean = sanitizePlainText(raw.slice(0, 2000)).slice(0, SEARCH_QUERY_MAX);
    if (clean) {
      url.searchParams.set("q", clean);
    } else {
      url.searchParams.delete("q");
    }

    const search = url.searchParams.toString();
    const nextUrl = url.pathname + (search ? `?${search}` : "");
    req.url = nextUrl;
    req.originalUrl = nextUrl;
  } catch {
    // Некорректный URL не блокирует остальную витрину.
  }

  next();
}

module.exports = { sanitizeSearchQuery };
