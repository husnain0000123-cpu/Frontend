import logoOnLight from '../assets/logo.webp';
import logoOnDark from '../assets/logo-dark.webp';
import { useSettings } from '../context/SettingsContext';
import { assetUrl } from '../services/api';
import { cn } from '../utils/format';

/** The store logo. A logo uploaded in the admin settings replaces the built-in one. */
export default function Brandmark({ light, className }) {
  const { logo, storeName } = useSettings();
  return <img src={logo ? assetUrl(logo) : light ? logoOnDark : logoOnLight} alt={storeName} className={cn('h-12 w-auto max-w-60 object-contain object-left', className)} />;
}
