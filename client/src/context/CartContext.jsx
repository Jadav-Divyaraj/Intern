import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'shop_cart';

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const p = action.product;
      const id = p._id ?? p.id;
      const stock = typeof p.stock === 'number' ? p.stock : Infinity;
      const amount = Math.max(1, Number(action.qty) || 1);
      const existing = state.find((i) => i.id === id);

      if (existing) {
        const nextQty = Math.min(existing.qty + amount, stock);
        if (nextQty === existing.qty) return state;
        return state.map((i) => (i.id === id ? { ...i, qty: nextQty } : i));
      }
      if (stock <= 0) return state;
      return [
        ...state,
        {
          id,
          name: p.name,
          price: p.price,
          image: p.image,
          stock: p.stock,
          qty: Math.min(amount, stock),
        },
      ];
    }
    case 'INCREMENT':
      return state.map((i) =>
        i.id === action.id ? { ...i, qty: Math.min(i.qty + 1, i.stock ?? Infinity) } : i
      );
    case 'DECREMENT': {
      const item = state.find((i) => i.id === action.id);
      if (!item) return state;
      if (item.qty <= 1) return state.filter((i) => i.id !== action.id);
      return state.map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i));
    }
    case 'REMOVE':
      return state.filter((i) => i.id !== action.id);
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, undefined, loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore quota errors */
    }
  }, [items]);

  const value = useMemo(() => {
    const count = items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    return {
      items,
      count,
      subtotal,
      addItem: (product, qty = 1) => dispatch({ type: 'ADD', product, qty }),
      increment: (id) => dispatch({ type: 'INCREMENT', id }),
      decrement: (id) => dispatch({ type: 'DECREMENT', id }),
      removeItem: (id) => dispatch({ type: 'REMOVE', id }),
      clear: () => dispatch({ type: 'CLEAR' }),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
