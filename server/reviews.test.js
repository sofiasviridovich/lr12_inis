/**
 * @jest-environment node
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { createApp } = require("./createApp");

describe("API отзывов и заголовки Helmet", () => {
  /** @type {import("http").Server} */
  let server;
  let base;
  let filePath;

  beforeAll((done) => {
    filePath = path.join(os.tmpdir(), `digital-shop-reviews-${Date.now()}.json`);
    const app = createApp({ filePath, echoQuery: true });
    server = app.listen(0, "127.0.0.1", () => {
      const address = server.address();
      base = `http://127.0.0.1:${address.port}`;
      done();
    });
  });

  afterAll((done) => {
    fs.rmSync(filePath, { force: true });
    server.close(done);
  });

  it("сохраняет отзыв без HTML-тегов и отдаёт заголовки Helmet", async () => {
    const response = await fetch(`${base}/api/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: 1,
        author: "<b>Анна</b>",
        text: "<b>Отличный</b> курс <script>alert(1)</script>",
      }),
    });

    expect(response.status).toBe(201);
    const payload = await response.json();
    expect(payload.review.author).toBe("Анна");
    expect(payload.review.text).toBe("Отличный курс");

    const csp = response.headers.get("content-security-policy") || "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("img-src 'self' data:");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("x-frame-options")).toBe("DENY");
  });

  it("отвечает 400, если отзыв пустой или длиннее 1000 символов", async () => {
    const empty = await fetch(`${base}/api/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: 1, text: "   " }),
    });
    expect(empty.status).toBe(400);
    const emptyBody = await empty.json();
    expect(emptyBody.message).toBe("Отзыв не может быть пустым");

    const tooLong = await fetch(`${base}/api/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: 1, text: "а".repeat(1001) }),
    });
    expect(tooLong.status).toBe(400);
    const tooLongBody = await tooLong.json();
    expect(tooLongBody.message).toBe("Отзыв не длиннее 1000 символов");
  });

  it("очищает параметр поиска q", async () => {
    const response = await fetch(`${base}/echo?q=${encodeURIComponent("<b>figma</b>")}`);
    const payload = await response.json();
    expect(payload.url).toBe("/echo?q=figma");
  });
});
