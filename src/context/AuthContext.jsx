import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { restoreAlerts, turnOffAlerts } from '../services/push';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    api.get('/auth/me').then(({ data }) => setUser(data.user)).catch(() => {}).finally(() => setReady(true));
  }, []);
  const userId = user?._id;
  useEffect(() => { if (userId) restoreAlerts(userId).catch(() => {}); }, [userId]);
  const authenticate = useCallback(async (path, values) => {
    const { data } = await api.post(path, values);
    setUser(data.user);
    return data.user;
  }, []);
  const value = useMemo(() => ({
    user, ready, setUser,
    login: (values) => authenticate('/auth/login', values),
    adminLogin: (values) => authenticate('/auth/admin/login', values),
    register: (values) => authenticate('/auth/register', values),
    logout: async () => {
      // The next person on this device must not see this person's orders.
      if (user) await turnOffAlerts(user._id, { keepWish: true }).catch(() => {});
      await api.post('/auth/logout');
      setUser(null);
    },
  }), [user, ready, authenticate]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
