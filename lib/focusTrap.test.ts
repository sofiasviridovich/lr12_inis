import { getTabDestination } from "./focusTrap";

function buildDialog() {
  const dialog = document.createElement("div");
  dialog.tabIndex = -1;
  dialog.innerHTML = `
    <button type="button">Закрыть</button>
    <a href="/products/1">Подробнее</a>
    <button type="button" disabled>Недоступно</button>
    <button type="button">Добавить</button>
  `;
  document.body.appendChild(dialog);
  const [close, , add] = Array.from(dialog.querySelectorAll("button"));
  const link = dialog.querySelector("a");
  if (!close || !add || !link) throw new Error("Не собралась разметка диалога");
  return { dialog, close, add, link };
}

describe("getTabDestination", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("замыкает Tab с последнего элемента на первый и Shift+Tab — обратно", () => {
    const { dialog, close, add, link } = buildDialog();

    expect(getTabDestination(dialog, dialog, false)).toBe(close);
    expect(getTabDestination(dialog, add, false)).toBe(close);
    expect(getTabDestination(dialog, close, true)).toBe(add);
    expect(getTabDestination(dialog, link, false)).toBeNull();
    expect(getTabDestination(dialog, link, true)).toBeNull();
  });

  it("возвращает фокус внутрь, если он ушёл за пределы диалога", () => {
    const { dialog, close, add } = buildDialog();
    const outside = document.createElement("button");
    document.body.appendChild(outside);

    expect(getTabDestination(dialog, outside, false)).toBe(close);
    expect(getTabDestination(dialog, outside, true)).toBe(add);
  });
});
