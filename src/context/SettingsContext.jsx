import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { assetUrl } from '../services/api';
import { setCurrency } from '../utils/format';

const DEFAULTS = { storeName: 'Khan Copier Solutions', tagline: '', socialLinks: {}, policies: {}, currency: 'PKR', shippingFlatRate: 0, freeShippingThreshold: 0 };
const SettingsContext = createContext({ ...DEFAULTS, reload: () => {} });
export const useSettings = () => useContext(SettingsContext);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);
  const reload = useCallback(() => api.get('/settings').then(({ data }) => {
    setCurrency(data.settings.currency);
    setSettings(data.settings);
  }).catch(() => {}), []);
  useEffect(() => { reload(); }, [reload]);
  useEffect(() => {
    document.querySelector('link[rel="icon"]')?.setAttribute('href', settings.favicon ? assetUrl(settings.favicon) : '/favicon.png');
  }, [settings.favicon]);
  const value = useMemo(() => ({ ...settings, reload }), [settings, reload]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
