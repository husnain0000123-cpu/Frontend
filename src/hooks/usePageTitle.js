import { useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';

export default function usePageTitle(title) {
  const { storeName } = useSettings();
  useEffect(() => { document.title = title ? `${title} | ${storeName}` : storeName; }, [title, storeName]);
}
