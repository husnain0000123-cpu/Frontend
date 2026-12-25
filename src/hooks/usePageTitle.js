import { useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';

export default function usePageTitle(title) {
  const { storeName, tagline } = useSettings();
  useEffect(() => { document.title = title ? `${title} | ${storeName}` : [storeName, tagline].filter(Boolean).join(' | '); }, [title, storeName, tagline]);
}
