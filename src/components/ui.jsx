import { ChevronLeft, ChevronRight, ImageOff, LoaderCircle, Star, TriangleAlert, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl } from '../services/api';
import { cn } from '../utils/format';

const VARIANTS = {
  primary: 'bg-royal text-white hover:bg-royal-dark',
  gold: 'bg-gold text-navy hover:bg-amber-400',
  secondary: 'border border-slate-300 bg-white text-ink hover:border-slate-400 hover:bg-slate-50',
  ghost: 'text-ink hover:bg-slate-100',
  outlineLight: 'border border-white/40 text-white hover:bg-white/10',
  danger: 'bg-danger text-white hover:bg-red-700',
};
const SIZES = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-5 text-sm', lg: 'h-12 px-7 text-base' };

/** One button for the whole site. Renders a router link with `to`. */
export function Button({ variant = 'primary', size = 'md', loading, to, className, children, disabled, type = 'button', ...props }) {
  const classes = cn('inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-55', VARIANTS[variant], SIZES[size], className);
  if (to) return /^https:/.test(to) ? <a href={to} className={classes} {...props}>{children}</a> : <Link to={to} className={classes} {...props}>{children}</Link>;
  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading && <LoaderCircle className="size-4 animate-spin" />}{children}
    </button>
  );
}

export function IconButton({ label, className, children, ...props }) {
  return <button type="button" aria-label={label} title={label} className={cn('grid size-9 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-slate-100 hover:text-ink disabled:opacity-40', className)} {...props}>{children}</button>;
}

/** Label, control, hint and error. Spread `register(...)` on it, or pass children for a custom control. */
export function Field({ label, error, hint, as = 'input', className, children, required, options, ...props }) {
  const id = useId();
  const Control = as;
  const control = { id, className: 'field', 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? `${id}-note` : undefined, ...props };
  return (
    <div className={className}>
      <label htmlFor={children ? undefined : id} className="mb-1.5 block text-sm font-medium">{label}{required && <span className="text-danger" aria-hidden="true"> *</span>}</label>
      {children ?? (as === 'select'
        ? <select {...control}>{options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select>
        : <Control {...control} />)}
      {(error || hint) && <p id={`${id}-note`} className={cn('mt-1.5 text-xs', error ? 'text-danger' : 'text-muted')}>{error?.message ?? hint}</p>}
    </div>
  );
}
export function Checkbox({ label, hint, className, ...props }) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-2.5 text-sm', className)}>
      <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-royal" {...props} />
      <span>{label}{hint && <span className="block text-xs text-muted">{hint}</span>}</span>
    </label>
  );
}
export function Switch({ checked, onChange, label, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} title={label} disabled={disabled} onClick={() => onChange(!checked)}
      className={cn('relative h-6 w-10 shrink-0 rounded-full transition-colors disabled:opacity-50', checked ? 'bg-success' : 'bg-slate-300')}>
      <span className={cn('absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform', checked && 'translate-x-4')} />
    </button>
  );
}

const TONES = {
  neutral: 'bg-slate-100 text-slate-700', blue: 'bg-blue-50 text-royal-dark', green: 'bg-green-50 text-green-800',
  amber: 'bg-amber-50 text-amber-800', red: 'bg-red-50 text-red-700', navy: 'bg-navy text-white', gold: 'bg-gold text-navy',
};
export const Badge = ({ tone = 'neutral', className, children }) => <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold', TONES[tone], className)}>{children}</span>;

export function Picture({ src, alt = '', className, eager, ...props }) {
  const [failed, setFailed] = useState(null);
  if (!src || failed === src) return <div role="img" aria-label={alt || 'No image'} className={cn('grid place-items-center bg-slate-100 text-slate-400', className)}><ImageOff className="size-1/4 max-h-8 min-h-4" /></div>;
  return <img src={assetUrl(src)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(src)} className={className} {...props} />;
}

export function Stars({ value, size = 'size-4' }) {
  return (
    <span className="inline-flex" role="img" aria-label={`Rated ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn(size, n <= Math.round(value) ? 'fill-gold text-gold' : 'fill-slate-200 text-slate-200')} />)}
    </span>
  );
}

export const Skeleton = ({ className }) => <div className={cn('animate-pulse rounded-lg bg-slate-200/80', className)} />;
export const Loading = ({ label = 'Loading', className }) => <div role="status" className={cn('flex items-center justify-center gap-3 py-20 text-sm text-muted', className)}><LoaderCircle className="size-5 animate-spin text-royal" />{label}</div>;

/** Set `page` when this is the whole page, so the title becomes the page heading. */
export function EmptyState({ icon: Icon, title, text, children, className, page = false }) {
  const Heading = page ? 'h1' : 'h2';
  return (
    <div className={cn('flex flex-col items-center px-6 py-16 text-center', className)}>
      {Icon && <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-blue-50 text-royal"><Icon className="size-6" /></span>}
      <Heading className={cn('font-semibold', page ? 'text-2xl' : 'text-lg')}>{title}</Heading>
      {text && <p className="mt-1.5 max-w-md text-sm text-muted">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
export const ErrorState = ({ error, onRetry, className }) => (
  <EmptyState icon={TriangleAlert} title="This could not be loaded" text={error?.message} className={className}>{onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}</EmptyState>
);
export const FormError = ({ children }) => (children ? <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{children}</p> : null);

/** Native dialog: traps focus, closes on Escape and returns focus afterwards. */
export function Modal({ open, onClose, title, children, wide, footer }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onCancel={(e) => { if (e.target !== ref.current) return; e.preventDefault(); onClose(); }}
      className={cn('m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] overflow-hidden rounded-2xl bg-white p-0 text-ink shadow-lift backdrop:bg-navy/60 open:animate-drop open:backdrop:animate-fade', wide ? 'max-w-3xl' : 'max-w-lg')}>
      {open && (
        <div className="flex max-h-[92dvh] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
            <h2 className="text-lg font-semibold">{title}</h2>
            <IconButton label="Close" onClick={onClose}><X className="size-5" /></IconButton>
          </div>
          <div className="overflow-y-auto px-6 py-5">{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-line px-6 py-4">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

/** Asks before a destructive action. `action` may be async; errors are shown in the dialog. */
export function ConfirmDialog({ open, onClose, title, children, confirmLabel = 'Delete', action, variant = 'danger' }) {
  const [state, setState] = useState({ busy: false, error: '' });
  const close = () => { setState({ busy: false, error: '' }); onClose(); };
  const confirm = async () => {
    setState({ busy: true, error: '' });
    try { await action(); close(); } catch (error) { setState({ busy: false, error: error.message }); }
  };
  return (
    <Modal open={open} onClose={close} title={title} footer={<><Button variant="secondary" onClick={close}>Keep</Button><Button variant={variant} loading={state.busy} onClick={confirm}>{confirmLabel}</Button></>}>
      <div className="space-y-4 text-sm text-slate-600">{children}<FormError>{state.error}</FormError></div>
    </Modal>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  const visible = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages);
  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-1">
      <IconButton label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft className="size-4" /></IconButton>
      {visible.map((n, i) => (
        <span key={n} className="flex items-center gap-1">
          {i > 0 && n - visible[i - 1] > 1 && <span className="px-1 text-muted">…</span>}
          <button type="button" onClick={() => onChange(n)} aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined}
            className={cn('h-9 min-w-9 rounded-lg px-2 text-sm font-medium transition-colors', n === page ? 'bg-royal text-white' : 'hover:bg-slate-200/70')}>{n}</button>
        </span>
      ))}
      <IconButton label="Next page" disabled={page >= pages} onClick={() => onChange(page + 1)}><ChevronRight className="size-4" /></IconButton>
    </nav>
  );
}

export function QuantityInput({ value, max, onChange, disabled, size = 'md' }) {
  const box = size === 'sm' ? 'size-8' : 'size-11';
  return (
    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white" role="group" aria-label="Quantity">
      <button type="button" aria-label="Decrease quantity" disabled={disabled || value <= 1} onClick={() => onChange(value - 1)} className={cn(box, 'text-lg disabled:text-slate-300')}>−</button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" disabled={disabled || value >= max} onClick={() => onChange(value + 1)} className={cn(box, 'text-lg disabled:text-slate-300')}>+</button>
    </div>
  );
}

const ORDER_TONES = { pending: 'amber', confirmed: 'blue', processing: 'blue', shipped: 'navy', delivered: 'green', cancelled: 'red', paid: 'green', failed: 'red', refunded: 'neutral' };
export const StatusBadge = ({ status, labels }) => <Badge tone={ORDER_TONES[status]}>{labels[status]}</Badge>;
