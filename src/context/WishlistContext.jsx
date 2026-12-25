import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);
export const useWishlist = () => useContext(WishlistContext);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [saved, setSaved] = useState({ owner: null, items: [] });
  const userId = user?._id;

  useEffect(() => {
    if (!userId) return;
    api.get('/account/wishlist').then(({ data }) => setSaved({ owner: userId, items: data.items })).catch(() => setSaved({ owner: userId, items: [] }));
  }, [userId]);

  const value = useMemo(() => {
    const items = saved.owner === userId ? saved.items : [];
    const has = (id) => items.some((p) => p._id === id);
    return {
      items, has, loading: Boolean(userId) && saved.owner !== userId,
      toggle: async (id) => {
        if (!userId) {
          toast.error('Sign in to save products to your wishlist.');
          navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
          return;
        }
        const removing = has(id);
        try {
          const { data } = await api[removing ? 'delete' : 'post'](`/account/wishlist/${id}`);
          setSaved({ owner: userId, items: data.items });
          toast.success(removing ? 'Removed from your wishlist.' : 'Saved to your wishlist.');
        } catch (error) { toast.error(error.message); }
      },
    };
  }, [saved, userId, toast, navigate, location]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
