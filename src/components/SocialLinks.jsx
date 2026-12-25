import { useSettings } from '../context/SettingsContext';
import { cn } from '../utils/format';

const ICONS = {
  facebook: 'M14 8.5V6.7c0-.8.5-1 .9-1H17V2h-3c-3.3 0-4 2.5-4 4v2.5H7.5V12.5H10V22h4v-9.5h2.7l.4-4H14Z',
  instagram: 'M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.2-3.4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z',
  linkedin: 'M3 9h4v12H3V9Zm2-6a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 5 3Zm4.5 6h3.8v1.7c.6-1 1.9-2 3.9-2 4 0 4.8 2.5 4.8 5.9V21h-4v-5.7c0-1.5 0-3.2-2-3.2s-2.4 1.5-2.4 3.1V21h-4V9Z',
  youtube: 'M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9A28 28 0 0 0 2 12c0 1.6.1 3.2.4 4.8.3.9 1 1.7 1.9 1.9 1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.3-1.6.4-3.2.4-4.8s-.1-3.2-.4-4.8ZM10 15V9l5.2 3L10 15Z',
  x: 'M17.7 3h3.1l-6.8 7.7L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.2-8.3L1.7 3h6.4l4.4 5.9L17.7 3Zm-1.1 16.2h1.7L7.2 4.7H5.3l11.3 14.5Z',
};

/** Icons for the profiles set in the admin settings, for dark backgrounds. Shows nothing when there are none. */
export default function SocialLinks({ className }) {
  const { socialLinks } = useSettings();
  const social = Object.entries(socialLinks ?? {}).filter(([name, url]) => url && ICONS[name]);
  if (!social.length) return null;
  return (
    <div className={cn('flex gap-2', className)}>
      {social.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={name} className="grid size-9 place-items-center rounded-lg bg-white/10 transition-colors hover:bg-royal hover:text-white"><svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true"><path fillRule="evenodd" d={ICONS[name]} /></svg></a>)}
    </div>
  );
}
