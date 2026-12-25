import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthForm from './AuthForm';
import Brandmark from './Brandmark';

const DELAY = 5000;
const KEY = 'login-prompt-dismissed';
const QUIET_MS = 24 * 60 * 60 * 1000;
const wasDismissed = () => { try { return Date.now() - Number(localStorage.getItem(KEY)) < QUIET_MS; } catch { return false; } };
/** Never cover another dialog or interrupt someone who is typing. */
const isBusy = () => document.querySelector('dialog[open]') || document.activeElement?.matches('input, textarea, select');

/** Invites guests to sign in after a few seconds. Declining keeps it away for a day; the store stays fully usable. */
export default function LoginPrompt() {
  const { user, ready } = useAuth();
  const toast = useToast();
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('login');
  const isGuest = ready && !user;

  useEffect(() => {
    if (!isGuest || wasDismissed()) return undefined;
    let timer;
    const tryOpen = () => { if (isBusy()) timer = setTimeout(tryOpen, 2000); else setOpen(true); };
    timer = setTimeout(tryOpen, DELAY);
    return () => clearTimeout(timer);
  }, [isGuest]);
  useEffect(() => { if (open) ref.current.showModal(); }, [open]);

  const decline = () => {
    try { localStorage.setItem(KEY, String(Date.now())); } catch { /* Storage is blocked: ask again on the next visit. */ }
    setOpen(false);
  };
  if (!open || !isGuest) return null;
  const isLogin = mode === 'login';
  return (
    <dialog ref={ref} aria-labelledby="login-prompt-title" onClose={decline} onClick={(e) => { if (e.target === ref.current) decline(); }}
      className="on-dark glass m-auto max-h-[94dvh] w-[calc(100%-2rem)] max-w-md animate-rise overflow-y-auto rounded-3xl p-0 backdrop:bg-navy/45 backdrop:backdrop-blur-xs">
      <div className="relative p-6 sm:p-8">
        <button type="button" aria-label="Close" onClick={decline} className="absolute right-4 top-4 grid size-10 place-items-center rounded-full text-slate-200 transition-colors hover:bg-white/10 hover:text-white"><X className="size-5" /></button>
        <Brandmark light className="h-12" />
        <h2 id="login-prompt-title" className="mt-5 text-2xl font-bold">{isLogin ? 'Sign in to your account' : 'Create your account'}</h2>
        <p className="mb-5 mt-1.5 text-sm text-slate-200">{isLogin ? 'Track orders, save products and check out faster.' : 'Items already in your cart will be kept.'}</p>
        <AuthForm key={mode} mode={mode} onDone={(u) => toast.success(`Welcome, ${u.name}.`)} />
        <button type="button" onClick={decline} className="mt-3 h-12 w-full rounded-xl border border-white/25 text-sm font-semibold transition-colors hover:bg-white/10">Continue as guest</button>
        <p className="mt-5 text-center text-sm text-slate-200">{isLogin ? 'New here?' : 'Already have an account?'} <button type="button" className="font-semibold text-white underline underline-offset-4" onClick={() => setMode(isLogin ? 'register' : 'login')}>{isLogin ? 'Create an account' : 'Sign in'}</button></p>
      </div>
    </dialog>
  );
}
