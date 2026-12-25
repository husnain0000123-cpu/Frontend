import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'guest-cart';
const EMPTY = { items: [], itemCount: 0, subtotal: 0, discount: 0, shippingCost: 0, total: 0, canCheckout: false };
const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const readGuest = () => {
  try {
    const lines = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(lines) ? lines.filter((l) => /^[a-f\d]{24}$/i.test(l?.product) && Number.isInteger(l.quantity) && l.quantity > 0 && l.quantity < 1000) : [];
  } catch { return []; }
};
const writeGuest = (lines) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)); } catch { /* Storage is blocked: the cart lasts until the page closes. */ }
};
const preview = async (lines) => (lines.length ? (await api.post('/cart/preview', { items: lines })).data.cart : EMPTY);

/** Signed-in customers have a cart on the server; guests keep only ids and quantities locally. The server prices both. */
export function CartProvider({ children }) {
  const { user, ready } = useAuth();
  const [cart, setCart] = useState(EMPTY);
  const [loadedFor, setLoadedFor] = useState(null);
  const [error, setError] = useState(null);
  const guest = useRef(readGuest());
  const owner = ready ? user?._id ?? 'guest' : null;

  const refresh = useCallback(async () => {
    if (!owner) return;
    try {
      let next;
      if (owner === 'guest') next = await preview(guest.current);
      else if (guest.current.length) {
        const lines = guest.current;
        guest.current = [];
        try {
          next = (await api.post('/cart/merge', { items: lines })).data.cart;
          writeGuest([]);
        } catch (e) { guest.current = lines; throw e; }
      } else next = (await api.get('/cart')).data.cart;
      setCart(next);
      setError(null);
    } catch (e) { setError(e); }
    setLoadedFor(owner);
  }, [owner]);
  useEffect(() => { refresh(); }, [refresh]);

  const value = useMemo(() => {
    const updateGuest = async (lines, productId) => {
      const next = await preview(lines);
      const line = next.items.find((i) => i.product._id === productId);
      if (line?.issue === 'insufficient_stock') throw new Error(`Only ${line.product.stock} of this product ${line.product.stock === 1 ? 'is' : 'are'} in stock.`);
      if (line?.issue) throw new Error('This product is not available right now.');
      guest.current = lines;
      writeGuest(lines);
      setCart(next);
    };
    const isGuest = owner === 'guest';
    return {
      cart, error, refresh, loading: loadedFor !== owner || !owner,
      add: async (product, quantity = 1) => {
        if (!isGuest) return setCart((await api.post('/cart/items', { product, quantity })).data.cart);
        const lines = guest.current;
        const existing = lines.find((l) => l.product === product);
        return updateGuest(existing ? lines.map((l) => (l === existing ? { product, quantity: l.quantity + quantity } : l)) : [...lines, { product, quantity }], product);
      },
      setQuantity: async (product, quantity) => (isGuest
        ? updateGuest(guest.current.map((l) => (l.product === product ? { product, quantity } : l)), product)
        : setCart((await api.put(`/cart/items/${product}`, { quantity })).data.cart)),
      remove: async (product) => (isGuest
        ? updateGuest(guest.current.filter((l) => l.product !== product))
        : setCart((await api.delete(`/cart/items/${product}`)).data.cart)),
    };
  }, [cart, error, refresh, loadedFor, owner]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
