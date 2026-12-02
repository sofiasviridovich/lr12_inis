export interface Product {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  rating: number;
  description: string;
  stock: number;
}

const products: Product[] = [
  {
    id: 1,
    name: "Основы веб-дизайна",
    price: 50,
    imageUrl: "/images/product1.jpg",
    rating: 5,
    description: "Курс по современному веб-дизайну для начинающих.",
    stock: 12,
  },
  {
    id: 2,
    name: "UI/UX дизайн PRO",
    price: 79,
    imageUrl: "/images/product2.jpg",
    rating: 4,
    description: "Продвинутый курс по проектированию интерфейсов.",
    stock: 3,
  },
  {
    id: 3,
    name: "Figma для дизайнеров",
    price: 45,
    imageUrl: "/images/product3.png",
    rating: 5,
    description: "Практика работы в Figma: компоненты и автолейаут.",
    stock: 8,
  },
  {
    id: 4,
    name: "Адаптивная вёрстка",
    price: 60,
    imageUrl: "/images/product4.png",
    rating: 4,
    description: "Создание адаптивных интерфейсов на HTML и CSS.",
    stock: 1,
  },
];

export function getProducts(): Product[] {
  return products.map((product) => ({ ...product }));
}

export function getProductById(id: number): Product | undefined {
  const product = products.find((item) => item.id === id);
  return product ? { ...product } : undefined;
}

export function formatStock(_stock?: number): string {
  return "В наличии";
}
