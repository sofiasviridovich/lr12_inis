const { body, query, validationResult } = require("express-validator");
const { sanitizePlainText, REVIEW_TEXT_MAX, AUTHOR_MAX } = require("../lib/sanitizeText");

const validateReview = [
  body("productId").isInt({ min: 1 }).withMessage("Укажите товар").toInt(),
  body("author")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Имя должно быть строкой")
    .bail()
    .trim()
    .isLength({ max: AUTHOR_MAX })
    .withMessage(`Имя не длиннее ${AUTHOR_MAX} символов`),
  body("text")
    .exists({ checkNull: true })
    .withMessage("Отзыв должен быть строкой")
    .bail()
    .isString()
    .withMessage("Отзыв должен быть строкой")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Отзыв не может быть пустым")
    .isLength({ max: REVIEW_TEXT_MAX })
    .withMessage(`Отзыв не длиннее ${REVIEW_TEXT_MAX} символов`),
];

const validateReviewQuery = [
  query("productId").isInt({ min: 1 }).withMessage("Укажите товар").toInt(),
];

function rejectInvalid(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: errors.array()[0].msg });
    return;
  }
  next();
}

/**
 * Очищает поля отзыва после проверки формата и до записи в хранилище.
 */
function sanitizeReview(req, res, next) {
  const text = sanitizePlainText(req.body.text);
  const author = sanitizePlainText(req.body.author || "");

  if (!text) {
    res.status(400).json({ message: "Отзыв не может быть пустым" });
    return;
  }

  req.body.text = text;
  req.body.author = author || "Гость";
  next();
}

module.exports = {
  validateReview,
  validateReviewQuery,
  rejectInvalid,
  sanitizeReview,
};
