import { Heart, KeyRound, LogOut, MapPin, Package, UserRound } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { Button } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { cn, date } from '../utils/format';

const LINKS = [['', 'Profile', UserRound], ['orders', 'Orders', Package], ['wishlist', 'Wishlist', Heart], ['addresses', 'Addresses', MapPin], ['password', 'Password', KeyRound]];
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();

export default function AccountLayout() {
  const { user, logout } = useAuth();
  const { items } = useWishlist();
  const toast = useToast();
  const signOut = async () => { try { await logout(); toast.success('You are signed out.'); } catch (e) { toast.error(e.message); } };
  return (
    <>
      <section className="on-dark relative isolate overflow-hidden bg-navy text-white">
        <div aria-hidden="true" className="absolute -right-20 -top-48 -z-10 size-[34rem] rounded-full bg-royal/50 blur-[110px]" />
        <div aria-hidden="true" className="absolute -bottom-40 right-1/3 -z-10 size-72 rounded-full bg-gold/15 blur-[90px]" />
        <div className="container-page flex flex-wrap items-center gap-4 pb-24 pt-9 sm:gap-6 sm:pb-28 sm:pt-12">
          <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-2xl bg-gold text-2xl font-bold text-navy sm:size-20 sm:text-3xl">{initials(user.name)}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-2xl font-bold tracking-tight sm:text-3xl">{user.name}</p>
            <p className="mt-1 truncate text-sm text-slate-300">{user.email}</p>
            {user.createdAt && <p className="mt-0.5 text-sm text-slate-300">Member since {date(user.createdAt)}</p>}
          </div>
          <Button variant="outlineLight" size="sm" onClick={signOut} className="max-sm:w-full"><LogOut className="size-4" />Sign out</Button>
        </div>
      </section>
      <div className="container-page relative -mt-14 grid items-start gap-6 sm:-mt-16 lg:grid-cols-[15rem_1fr] lg:gap-8">
        <nav aria-label="Account" className="grid grid-cols-5 gap-1 rounded-2xl bg-white p-1.5 shadow-lift lg:sticky lg:top-32 lg:grid-cols-1 lg:p-3">
          {LINKS.map(([to, label, Icon]) => (
            <NavLink key={label} to={`/account${to && `/${to}`}`} end={!to} className={({ isActive }) => cn('flex min-w-0 flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 text-xs font-medium transition-colors lg:flex-row lg:gap-3 lg:px-4 lg:py-3 lg:text-sm', isActive ? 'bg-royal text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-ink')}>
              {({ isActive }) => <><Icon className="size-5 shrink-0" />{label}{to === 'wishlist' && items.length > 0 && <span className={cn('ml-auto rounded-full px-2 py-0.5 text-xs font-bold max-lg:hidden', isActive ? 'bg-white/20' : 'bg-blue-50 text-royal')}>{items.length}</span>}</>}
            </NavLink>
          ))}
        </nav>
        <div className="min-w-0 lg:pt-20"><Outlet /></div>
      </div>
    </>
  );
}
