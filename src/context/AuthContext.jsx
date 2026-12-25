import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    api.get('/auth/me').then(({ data }) => setUser(data.user)).catch(() => {}).finally(() => setReady(true));
  }, []);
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
    logout: async () => { await api.post('/auth/logout'); setUser(null); },
  }), [user, ready, authenticate]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
