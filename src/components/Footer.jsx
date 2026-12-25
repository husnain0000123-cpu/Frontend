import { Clock, Mail, MapPin, Phone, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { GROUP_LABELS, POLICY_LABELS } from '../utils/format';
import Brandmark from './Brandmark';
import SocialLinks from './SocialLinks';

export default function Footer() {
  const s = useSettings();
  const contact = [[UserRound, s.ownerName], [Phone, s.phone, s.phone && `tel:${s.phone.replace(/[^+\d]/g, '')}`], [Mail, s.contactEmail, `mailto:${s.contactEmail}`], [MapPin, s.address], [Clock, s.businessHours]].filter(([, value]) => value);
  return (
    <footer className="on-dark mt-20 bg-navy text-slate-300">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.4fr]">
        <div>
          <Brandmark light className="h-20" />
          {s.footerText && <p className="mt-4 max-w-xs text-sm leading-relaxed">{s.footerText}</p>}
          <SocialLinks className="mt-5" />
        </div>
        <FooterLinks title="Products" links={Object.entries(GROUP_LABELS).map(([key, label]) => [label, `/shop?group=${key}`])} />
        <FooterLinks title="Customer care" links={[['Contact us', '/contact'], ['Request a quote', '/contact?type=quote'], ['Track an order', '/account/orders'], ...Object.entries(POLICY_LABELS).filter(([key]) => s.policies?.[key]).map(([key, label]) => [label, `/policies/${key}`])]} />
        <div>
          <h2 className="text-sm font-semibold text-white">Get in touch</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {contact.map(([Icon, value, href]) => <li key={value} className="flex gap-3"><Icon className="mt-0.5 size-4 shrink-0 text-gold" />{href ? <a href={href} className="break-words hover:text-white">{value}</a> : <span>{value}</span>}</li>)}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10"><p className="container-page py-5 text-xs text-slate-400">© {new Date().getFullYear()} {s.storeName}. All rights reserved.</p></div>
    </footer>
  );
}
const FooterLinks = ({ title, links }) => (
  <div>
    <h2 className="text-sm font-semibold text-white">{title}</h2>
    <ul className="mt-4 space-y-2.5 text-sm">{links.map(([label, to]) => <li key={to}><Link to={to} className="hover:text-white">{label}</Link></li>)}</ul>
  </div>
);
