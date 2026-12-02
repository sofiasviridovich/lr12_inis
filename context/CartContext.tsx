import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { cartReducer, initialCartState, type CartState } from "@/lib/cart";
import type { Product } from "@/lib/products";

const STORAGE_KEY = "digital-shop-cart";

type CartContextValue = {
  items: CartState["items"];
  totalCount: number;
  totalPrice: number;
  addItem: (product: Product, quantity?: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  removeItem: (id: number) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): CartState {
  if (typeof window === "undefined") {
    return initialCartState;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialCartState;
    const parsed = JSON.parse(raw) as CartState;
    if (!parsed || !Array.isArray(parsed.items)) return initialCartState;
    return { items: parsed.items };
  } catch {
    return initialCartState;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    dispatch({ type: "HYDRATE", payload: readStorage() });
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      totalCount: state.items.reduce((sum, item) => sum + item.quantity, 0),
      totalPrice: state.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      addItem(product, quantity = 1) {
        dispatch({
          type: "ADD_ITEM",
          payload: {
            id: product.id,
            name: product.name,
            price: product.price,
            imageUrl: product.imageUrl,
            quantity,
          },
        });
      },
      setQuantity(id, quantity) {
        dispatch({ type: "SET_QUANTITY", payload: { id, quantity } });
      },
      removeItem(id) {
        dispatch({ type: "REMOVE_ITEM", payload: id });
      },
    }),
    [state]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart должен использоваться внутри CartProvider");
  }
  return context;
}
