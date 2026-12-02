import { sanitizePlainText } from "./sanitizeText";

describe("sanitizePlainText", () => {
  it("оставляет обычный текст без изменений", () => {
    expect(sanitizePlainText("  Отличный курс  ")).toBe("Отличный курс");
  });

  it("убирает теги оформления и оставляет текст", () => {
    expect(sanitizePlainText("<b>Отличный курс</b>")).toBe("Отличный курс");
  });

  it("убирает тег script вместе с содержимым", () => {
    expect(sanitizePlainText("<script>alert(1)</script>Полезный курс")).toBe("Полезный курс");
  });

  it("сохраняет знак сравнения как текст", () => {
    expect(sanitizePlainText("Оценка 5 < 10")).toBe("Оценка 5 < 10");
  });
});
