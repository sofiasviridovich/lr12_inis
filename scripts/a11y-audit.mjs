import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const base = process.env.AUDIT_BASE ?? "http://127.0.0.1:3000";
const label = process.argv[2] ?? "before";
const outDir = path.join("lab10-evidence", label);
fs.mkdirSync(outDir, { recursive: true });

const axeSource = fs.readFileSync(
  path.join("node_modules", "axe-core", "axe.min.js"),
  "utf8"
);

const routes = ["/", "/products", "/products/1", "/cart"];

function contrastRatio(fg, bg) {
  const lin = (v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const lum = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
  let f = fg.slice(0, 3);
  const b = bg.slice(0, 3);
  if (fg.length >= 4 && fg[3] < 1) {
    f = f.map((c, i) => c * fg[3] + b[i] * (1 - fg[3]));
  }
  const L1 = lum(f);
  const L2 = lum(b);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const report = [];

for (const route of routes) {
  await page.goto(base + route, { waitUntil: "networkidle" });
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () => {
    const axeResult = await window.axe.run(document, {
      resultTypes: ["violations", "incomplete", "passes"],
    });
    const slim = (list) =>
      list.map((rule) => ({
        id: rule.id,
        impact: rule.impact,
        help: rule.help,
        description: rule.description,
        helpUrl: rule.helpUrl,
        nodes: rule.nodes.slice(0, 8).map((node) => ({
          html: node.html,
          target: node.target,
          failureSummary: node.failureSummary,
        })),
      }));
    return {
      violations: slim(axeResult.violations),
      incomplete: slim(axeResult.incomplete),
      passCount: axeResult.passes.length,
    };
  });
  const slug = route === "/" ? "home" : route.replaceAll("/", "_").replace(/^_/, "");
  await page.screenshot({ path: path.join(outDir, `${slug}.png`), fullPage: true });
  report.push({ route, ...result });
  console.log(
    route,
    "violations:",
    result.violations.map((v) => `${v.id}(${v.impact})`).join(", ") || "none"
  );
}

await page.goto(base + "/products", { waitUntil: "networkidle" });
const quickView = page.getByRole("button", { name: "Быстрый просмотр" }).first();
if (await quickView.count()) {
  await page.goto(base + "/products", { waitUntil: "networkidle" });
  await quickView.click();
  await page.getByRole("dialog").waitFor();
  await page.addScriptTag({ content: axeSource });
  const dialogAudit = await page.evaluate(async () => {
    const axeResult = await window.axe.run(document, { resultTypes: ["violations"] });
    return axeResult.violations.map((rule) => ({
      id: rule.id,
      impact: rule.impact,
      nodes: rule.nodes.slice(0, 6).map((node) => ({
        html: node.html,
        failureSummary: node.failureSummary,
      })),
    }));
  });
  await page.screenshot({ path: path.join(outDir, "quick-view.png") });
  report.push({ route: "/products#quick-view", violations: dialogAudit });
  console.log(
    "quick-view violations:",
    dialogAudit.map((v) => `${v.id}(${v.impact})`).join(", ") || "none"
  );

  await page.getByRole("dialog").getByRole("button", { name: "Добавить в корзину" }).click();
  await page.getByRole("alertdialog").waitFor();
  await page.screenshot({ path: path.join(outDir, "alertdialog.png") });
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
}

const search = page.getByRole("button", { name: "Поиск" });
if (await search.count()) {
  await search.click();
  const searchDialog = page.getByRole("dialog", { name: "Поиск по каталогу" });
  if (await searchDialog.count()) {
    await searchDialog.waitFor();
    await page.screenshot({ path: path.join(outDir, "search-dialog.png") });
  }
}

await page.goto(base + "/products", { waitUntil: "networkidle" });
const samples = await page.evaluate(() => {
  const parse = (color) => {
    const match = color.match(/rgba?\(([^)]+)\)/);
    if (!match) return null;
    return match[1].split(",").map((part) => parseFloat(part.trim()));
  };
  const bgOf = (el) => {
    let node = el;
    while (node) {
      const color = getComputedStyle(node).backgroundColor;
      const parsed = parse(color);
      if (parsed && parsed[3] !== 0) return { color, parsed };
      node = node.parentElement;
    }
    return { color: "rgb(0, 0, 0)", parsed: [0, 0, 0, 1] };
  };
  const pick = (selector) =>
    [...document.querySelectorAll(selector)].slice(0, 4).map((el) => {
      const style = getComputedStyle(el);
      const bg = bgOf(el);
      return {
        selector,
        text: (el.textContent || "").trim().slice(0, 80),
        color: style.color,
        background: bg.color,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        fg: parse(style.color),
        bg: bg.parsed,
      };
    });
  return [
    ...pick(".fs-5.fw-bold"),
    ...pick(".product-price"),
    ...pick(".text-body-secondary"),
    ...pick(".btn-outline-primary"),
    ...pick(".text-success"),
    ...pick(".text-danger"),
  ];
});

const contrast = samples.map((sample) => ({
  ...sample,
  ratio: sample.fg && sample.bg ? Number(contrastRatio(sample.fg, sample.bg).toFixed(2)) : null,
}));

fs.writeFileSync(
  path.join(outDir, "axe.json"),
  JSON.stringify({ report, contrast }, null, 2),
  "utf8"
);
console.log("contrast", JSON.stringify(contrast, null, 2));
await browser.close();
