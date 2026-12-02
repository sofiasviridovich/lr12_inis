const helmet = require("helmet");

/**
 * Заголовки Helmet. Подключать первым middleware.
 * Next.js записывает служебный inline-скрипт __NEXT_DATA__, его нельзя вынести в файл,
 * поэтому в script-src добавлен 'unsafe-inline'. В разработке webpack нужен 'unsafe-eval'.
 * Стили собраны в файлы; в dev-режиме Next добавляет inline-стили, для них разрешён 'unsafe-inline'.
 */
function helmetMiddleware() {
  const isProd = process.env.NODE_ENV === "production";
  const scriptSrc = ["'self'", "'unsafe-inline'"];
  // Plotly рисует подсказки и панель графика своими стилями, их нельзя вынести в файл.
  const styleSrc = ["'self'", "'unsafe-inline'"];

  if (!isProd) {
    scriptSrc.push("'unsafe-eval'");
  }

  return helmet({
    // На учебном http://127.0.0.1 HSTS заставляет браузер перейти на https и ломает сайт.
    strictTransportSecurity: false,
    // Совпадает с frame-ancestors 'none': страницу нельзя встроить во фрейм.
    frameguard: { action: "deny" },
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc,
        scriptSrcAttr: ["'none'"],
        styleSrc,
        imgSrc: ["'self'", "data:"],
        fontSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        // На учебном http://127.0.0.1 этот заголовок ломает загрузку страницы.
        upgradeInsecureRequests: null,
      },
    },
  });
}

module.exports = { helmetMiddleware };
