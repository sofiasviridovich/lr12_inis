export type CartItem = {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
};

export type CartState = {
  items: CartItem[];
};

export const initialCartState: CartState = { items: [] };

export type CartAction =
  | { type: "HYDRATE"; payload: CartState }
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "SET_QUANTITY"; payload: { id: number; quantity: number } }
  | { type: "REMOVE_ITEM"; payload: number };

function readQuantity(value: number) {
  if (!Number.isFinite(value) || value < 1) {
    return 1;
  }
  return Math.floor(value);
}

export function cartReducer(state: CartState = initialCartState, action: CartAction): CartState {
  switch (action.type) {
    case "HYDRATE":
      return {
        items: Array.isArray(action.payload?.items) ? action.payload.items : [],
      };

    case "ADD_ITEM": {
      const quantity = readQuantity(action.payload.quantity);
      const existing = state.items.find((item) => item.id === action.payload.id);

      if (!existing) {
        return {
          items: [...state.items, { ...action.payload, quantity }],
        };
      }

      return {
        items: state.items.map((item) =>
          item.id === action.payload.id ? { ...item, quantity: item.quantity + quantity } : item
        ),
      };
    }

    case "SET_QUANTITY":
      return {
        items: state.items.map((item) =>
          item.id === action.payload.id
            ? { ...item, quantity: readQuantity(action.payload.quantity) }
            : item
        ),
      };

    case "REMOVE_ITEM":
      return {
        items: state.items.filter((item) => item.id !== action.payload),
      };

    default:
      return state;
  }
}
