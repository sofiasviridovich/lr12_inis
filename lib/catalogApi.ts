import { requestJson } from "./http";
import { getProducts, type Product } from "./products";

export type ApiProduct = {
  _id?: string;
  name: string;
  price: number;
  imageUrl?: string;
};

export function mapApiProducts(apiProducts: ApiProduct[]): Product[] {
  const localProducts = getProducts();

  return apiProducts.map((item, index) => {
    const match = localProducts.find((product) => product.name === item.name);

    return {
      id: match?.id ?? index + 1,
      name: item.name,
      price: item.price,
      imageUrl: item.imageUrl || match?.imageUrl || "/images/product1.jpg",
      rating: match?.rating ?? 5,
      description: match?.description ?? "Цифровой товар",
      stock: match?.stock ?? 1,
    };
  });
}

export function loadCatalogFromApi(): Promise<Product[]> {
  return requestJson<ApiProduct[]>("/api/products").then(mapApiProducts);
}
