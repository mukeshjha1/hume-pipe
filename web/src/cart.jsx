import { createContext, useContext, useMemo, useReducer, useEffect, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'humepipe_cart';

function readStoredCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { items: [] };
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) return { items: [] };
    return { items: parsed.items };
  } catch {
    return { items: [] };
  }
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const existing = state.items.find((i) => i.product_id === action.product.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.product_id === action.product.id
              ? {
                  ...i,
                  quantity: i.quantity + (action.qty || 1),
                  image_url: action.product.image_url || i.image_url,
                  accent_color: action.product.accent_color || i.accent_color,
                }
              : i
          ),
        };
      }
      return {
        items: [
          ...state.items,
          {
            product_id: action.product.id,
            name: action.product.name,
            material: action.product.material,
            diameter_mm: action.product.diameter_mm,
            price: Number(action.product.price),
            accent_color: action.product.accent_color,
            image_url: action.product.image_url || null,
            quantity: action.qty || 1,
          },
        ],
      };
    }
    case 'SET_QTY':
      return {
        items: state.items
          .map((i) =>
            i.product_id === action.product_id ? { ...i, quantity: Math.max(1, action.quantity) } : i
          )
          .filter((i) => i.quantity > 0),
      };
    case 'REMOVE':
      return { items: state.items.filter((i) => i.product_id !== action.product_id) };
    case 'CLEAR':
      return { items: [] };
    case 'HYDRATE':
      return action.state?.items ? { items: action.state.items } : { items: [] };
    case 'PATCH_IMAGES':
      return {
        items: state.items.map((i) => {
          const patch = action.byId[i.product_id];
          if (!patch || i.image_url) return i;
          return {
            ...i,
            image_url: patch.image_url,
            accent_color: patch.accent_color || i.accent_color,
          };
        }),
      };
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  // Load from localStorage immediately so refresh never starts empty
  const [state, dispatch] = useReducer(cartReducer, null, readStoredCart);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, ready]);

  // Backfill photos once if older cart rows are missing image_url
  useEffect(() => {
    if (!ready) return undefined;
    const missing = state.items.some((i) => !i.image_url);
    if (!missing) return undefined;

    let cancelled = false;
    (async () => {
      try {
        const { api } = await import('./api');
        const products = await api.getProducts();
        if (cancelled) return;
        const byId = Object.fromEntries(products.map((p) => [p.id, p]));
        dispatch({ type: 'PATCH_IMAGES', byId });
      } catch {
        /* ignore */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [ready]); // run once after ready — not on every items change

  const value = useMemo(
    () => ({
      items: state.items,
      count: state.items.reduce((s, i) => s + i.quantity, 0),
      add: (product, qty = 1) => dispatch({ type: 'ADD', product, qty }),
      setQty: (product_id, quantity) => dispatch({ type: 'SET_QTY', product_id, quantity }),
      remove: (product_id) => dispatch({ type: 'REMOVE', product_id }),
      clear: () => dispatch({ type: 'CLEAR' }),
    }),
    [state]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart outside provider');
  return ctx;
}
