import { cartReducer, initialCartState, type CartItem } from "./cart";

const course: CartItem = {
  id: 1,
  name: "Основы веб-дизайна",
  price: 50,
  imageUrl: "/images/product1.jpg",
  quantity: 1,
};

describe("cartReducer: добавление товара в корзину", () => {
  it("добавляет новый товар в пустую корзину", () => {
    const next = cartReducer(initialCartState, {
      type: "ADD_ITEM",
      payload: course,
    });

    expect(next.items).toHaveLength(1);
    expect(next.items[0]).toEqual(course);
  });

  it("увеличивает количество, если товар уже есть в корзине", () => {
    const withCourse = cartReducer(initialCartState, {
      type: "ADD_ITEM",
      payload: course,
    });

    const next = cartReducer(withCourse, {
      type: "ADD_ITEM",
      payload: { ...course, quantity: 2 },
    });

    expect(next.items).toHaveLength(1);
    expect(next.items[0].name).toBe("Основы веб-дизайна");
    expect(next.items[0].quantity).toBe(3);
  });

  it("не опускает количество товара ниже 1", () => {
    const withCourse = cartReducer(initialCartState, {
      type: "ADD_ITEM",
      payload: course,
    });

    const next = cartReducer(withCourse, {
      type: "SET_QUANTITY",
      payload: { id: course.id, quantity: 0 },
    });

    expect(next.items[0].quantity).toBe(1);
  });
});
