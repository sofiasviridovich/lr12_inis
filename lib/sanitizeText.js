const sanitizeHtml = require("sanitize-html");

const REVIEW_TEXT_MAX = 1000;
const AUTHOR_MAX = 80;
const SEARCH_QUERY_MAX = 100;

const SANITIZE_OPTIONS = {
  allowedTags: [],
  allowedAttributes: {},
  disallowedTagsMode: "discard",
  // Теги script/style выбрасываются вместе с содержимым.
  nonTextTags: ["script", "style", "textarea", "option", "noscript"],
};

/**
 * Удаляет HTML-теги и опасные атрибуты. Возвращает обычный текст.
 * @param {unknown} value
 * @returns {string}
 */
function sanitizePlainText(value) {
  const source = typeof value === "string" ? value : value == null ? "" : String(value);
  const decoded = decodeBasicEntities(stripTags(source));
  // Повторный проход убирает теги, которые появились после раскодирования сущностей.
  return decodeBasicEntities(stripTags(decoded)).trim();
}

/**
 * @param {string} value
 * @returns {string}
 */
function stripTags(value) {
  return sanitizeHtml(value, SANITIZE_OPTIONS);
}

/**
 * @param {string} value
 * @returns {string}
 */
function decodeBasicEntities(value) {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

module.exports = {
  sanitizePlainText,
  REVIEW_TEXT_MAX,
  AUTHOR_MAX,
  SEARCH_QUERY_MAX,
};
