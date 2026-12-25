import { Boxes, ChartNoAxesCombined, ExternalLink, FolderTree, Image, LogOut, Menu, MessageSquareText, Package, Settings, ShoppingBag, Star, Tag, UserCog, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Brandmark from '../components/Brandmark';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../utils/format';

const SECTIONS = [
  [null, [['', 'Dashboard', ChartNoAxesCombined]]],
  ['Sales', [['orders', 'Orders', ShoppingBag], ['customers', 'Customers', Users], ['inquiries', 'Quotes & messages', MessageSquareText], ['reviews', 'Reviews', Star]]],
  ['Catalog', [['products', 'Products', Package], ['categories', 'Categories', FolderTree], ['brands', 'Brands', Tag], ['inventory', 'Inventory', Boxes]]],
  ['Website', [['banners', 'Banners', Image], ['settings', 'Settings', Settings], ['account', 'My account', UserCog]]],
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  const item = 'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors';
  return (
    <div className="min-h-dvh lg:pl-64">
      {open && <div className="fixed inset-0 z-40 bg-navy/60 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={cn('on-dark fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-navy text-slate-300 transition-[transform,visibility] duration-200 lg:visible lg:translate-x-0', open ? 'visible translate-x-0' : 'invisible -translate-x-full')}>
        <div className="flex h-16 items-center justify-between px-5"><Link to="/admin"><Brandmark light /></Link><button type="button" aria-label="Close menu" className="lg:hidden" onClick={() => setOpen(false)}><X className="size-5" /></button></div>
        <nav aria-label="Administration" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {SECTIONS.map(([title, links]) => (
            <div key={title ?? 'main'}>{title && <p className="mb-1.5 px-3 text-xs font-semibold text-slate-400">{title}</p>}
              {links.map(([to, label, Icon]) => <NavLink key={label} to={`/admin${to && `/${to}`}`} end={!to} className={({ isActive }) => cn(item, 'mb-0.5', isActive ? 'bg-royal text-white' : 'hover:bg-white/8 hover:text-white')}><Icon className="size-4.5" />{label}</NavLink>)}
            </div>))}
        </nav>
        <div className="border-t border-white/10 p-3">
          <Link to="/" className={cn(item, 'hover:bg-white/8 hover:text-white')}><ExternalLink className="size-4.5" />View website</Link>
          <button type="button" className={cn(item, 'hover:bg-white/8 hover:text-white')} onClick={async () => { try { await logout(); } catch (e) { toast.error(e.message); } }}><LogOut className="size-4.5" />Sign out</button>
        </div>
      </aside>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-8">
        <button type="button" aria-label="Open menu" className="grid size-10 place-items-center rounded-lg hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)}><Menu className="size-5" /></button>
        <Link to="/admin/account" aria-label="My account" className="ml-auto flex min-w-0 items-center gap-3 rounded-lg text-right"><div className="min-w-0"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-muted">{user.email}</p></div><span className="grid size-10 shrink-0 place-items-center rounded-full bg-royal text-sm font-bold text-white">{user.name[0]?.toUpperCase()}</span></Link>
      </header>
      <main className="mx-auto max-w-[88rem] px-4 py-6 sm:px-8 sm:py-8"><Outlet /></main>
    </div>
  );
}
