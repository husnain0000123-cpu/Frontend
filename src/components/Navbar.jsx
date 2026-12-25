import { Heart, LogOut, Menu, Package, Search, ShoppingCart, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { cn, plural } from '../utils/format';
import Brandmark from './Brandmark';

const LINKS = [
  ['Home', '/'], ['Shop', '/shop'], ['Photocopiers', '/shop?group=photocopiers'], ['Printers', '/shop?group=printers'], ['Laptops & Computers', '/shop?group=computers'],
  ['Scanners', '/shop?group=scanners'], ['Toner', '/shop?group=supplies'], ['Spare Parts', '/shop?group=accessories'], ['About Us', '/about'], ['Contact Us', '/contact'],
];

function useIsActive() {
  const { pathname, search } = useLocation();
  const group = new URLSearchParams(search).get('group');
  return (to) => {
    const [path, query] = to.split('?');
    return pathname === path && (path !== '/shop' || group === (query ? query.split('=')[1] : null));
  };
}

function SearchForm({ className, autoFocus, onDone }) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const current = pathname === '/shop' ? new URLSearchParams(search).get('search') ?? '' : '';
  return (
    <form role="search" key={current} className={cn('relative', className)} onSubmit={(e) => {
      e.preventDefault();
      const text = new FormData(e.currentTarget).get('search').trim();
      navigate(text ? `/shop?search=${encodeURIComponent(text)}` : '/shop');
      onDone?.();
    }}>
      <input name="search" type="search" defaultValue={current} autoFocus={autoFocus} aria-label="Search products" placeholder="Search copiers, laptops, parts or model" className="field h-11 pr-12" />
      <button type="submit" aria-label="Search" className="absolute right-1 top-1 grid size-9 place-items-center rounded-md text-muted hover:bg-slate-100 hover:text-royal"><Search className="size-5" /></button>
    </form>
  );
}

function AccountMenu() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  if (!user) return <Link to="/login" className={ICON} aria-label="Sign in" title="Sign in"><UserRound className="size-5.5" /></Link>;
  const items = [['My account', '/account', UserRound], ['My orders', '/account/orders', Package], ['Wishlist', '/account/wishlist', Heart]];
  return (
    <div ref={ref} className="relative">
      <button type="button" className={ICON} aria-label="Account menu" aria-expanded={open} onClick={() => setOpen(!open)}><UserRound className="size-5.5" /></button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 animate-drop rounded-xl border border-line bg-white p-1.5 shadow-lift">
          <div className="border-b border-line px-3 pb-2.5 pt-1.5"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-muted">{user.email}</p></div>
          <div className="pt-1.5">
            {items.map(([label, to, Icon]) => <Link key={to} to={to} onClick={() => setOpen(false)} className={MENU_ITEM}><Icon className="size-4 text-muted" />{label}</Link>)}
            <button type="button" className={cn(MENU_ITEM, 'w-full')} onClick={async () => { setOpen(false); try { await logout(); toast.success('You are signed out.'); } catch (e) { toast.error(e.message); } }}><LogOut className="size-4 text-muted" />Sign out</button>
          </div>
        </div>
      )}
    </div>
  );
}
const ICON = 'relative grid size-11 place-items-center rounded-lg text-navy transition-colors hover:bg-slate-100';
const MENU_ITEM = 'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-slate-100';

export default function Navbar() {
  const { cart } = useCart();
  const { items } = useWishlist();
  const isActive = useIsActive();
  const location = useLocation();
  const [panel, setPanel] = useState(null);
  useEffect(() => { setPanel(null); }, [location]);
  const toggle = (name) => setPanel((p) => (p === name ? null : name));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white lg:border-0">
      <div className="container-page flex h-16 items-center gap-2 sm:gap-4 lg:h-20">
        <button type="button" className={cn(ICON, '-ml-2 lg:hidden')} aria-label={panel === 'menu' ? 'Close menu' : 'Open menu'} aria-expanded={panel === 'menu'} onClick={() => toggle('menu')}>
          {panel === 'menu' ? <X className="size-5.5" /> : <Menu className="size-5.5" />}
        </button>
        <Link to="/" className="mr-auto rounded-lg lg:mr-6" aria-label="Home"><Brandmark className="h-12 max-[22rem]:h-10 lg:h-16" /></Link>
        <SearchForm className="hidden max-w-xl flex-1 lg:block" />
        <div className="flex items-center lg:ml-auto">
          <button type="button" className={cn(ICON, 'lg:hidden')} aria-label="Search" aria-expanded={panel === 'search'} onClick={() => toggle('search')}><Search className="size-5.5" /></button>
          <Link to="/account/wishlist" className={cn(ICON, 'hidden sm:grid')} aria-label={`Wishlist, ${plural(items.length, 'item')}`} title="Wishlist"><Heart className="size-5.5" /><Count n={items.length} /></Link>
          <AccountMenu />
          <Link to="/cart" className={ICON} aria-label={`Shopping cart, ${plural(cart.itemCount, 'item')}`} title="Cart"><ShoppingCart className="size-5.5" /><Count n={cart.itemCount} /></Link>
        </div>
      </div>
      <nav aria-label="Main" className="on-dark hidden bg-navy lg:block">
        <ul className="container-page flex justify-between gap-1">
          {LINKS.map(([label, to]) => (
            <li key={to}><Link to={to} aria-current={isActive(to) ? 'page' : undefined} className={cn('relative block whitespace-nowrap px-2 pb-3.5 pt-3 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-gold after:transition-transform after:duration-300 xl:px-3', isActive(to) ? 'text-white' : 'text-slate-300 after:scale-x-0 hover:text-white hover:after:scale-x-100')}>{label}</Link></li>
          ))}
        </ul>
      </nav>
      {panel === 'search' && <div className="animate-drop border-t border-line px-4 py-3 lg:hidden"><SearchForm autoFocus onDone={() => setPanel(null)} /></div>}
      {panel === 'menu' && (
        <nav aria-label="Main" className="absolute inset-x-0 top-full -z-10 animate-drop max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-white p-3 shadow-lift lg:hidden">
          {LINKS.map(([label, to]) => <Link key={to} to={to} aria-current={isActive(to) ? 'page' : undefined} className={cn('block rounded-lg px-4 py-3 font-medium', isActive(to) ? 'bg-blue-50 text-royal' : 'hover:bg-slate-50')}>{label}</Link>)}
        </nav>
      )}
    </header>
  );
}
const Count = ({ n }) => (n > 0 ? <span key={n} className="animate-pop absolute right-0.5 top-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-royal px-1 text-[11px] font-bold leading-none text-white">{n > 99 ? '99+' : n}</span> : null);
