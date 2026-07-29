import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CartContext = createContext(null);
const KEY = 'humepipe_mobile_cart';

function reducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return action.state?.items ? { items: action.state.items } : { items: [] };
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
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, { items: [] });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          try {
            dispatch({ type: 'HYDRATE', state: JSON.parse(raw) });
          } catch {
            /* ignore bad json */
          }
        }
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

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
  return useContext(CartContext);
}
