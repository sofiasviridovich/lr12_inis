import { loadCatalogFromApi } from "./catalogApi";
import { requestJson } from "./http";

jest.mock("./http", () => ({
  requestJson: jest.fn(),
}));

const requestJsonMock = jest.mocked(requestJson);

describe("loadCatalogFromApi", () => {
  it("загружает каталог через модуль HTTP и дополняет локальные данные товара", async () => {
    requestJsonMock.mockResolvedValue([
      {
        _id: "64b000000000000000000001",
        name: "Основы веб-дизайна",
        price: 50,
        imageUrl: "/images/product1.jpg",
      },
    ]);

    const products = await loadCatalogFromApi();

    expect(requestJsonMock).toHaveBeenCalledTimes(1);
    expect(requestJsonMock).toHaveBeenCalledWith("/api/products");
    expect(products).toEqual([
      {
        id: 1,
        name: "Основы веб-дизайна",
        price: 50,
        imageUrl: "/images/product1.jpg",
        rating: 5,
        description: "Курс по современному веб-дизайну для начинающих.",
        stock: 12,
      },
    ]);
  });
});
