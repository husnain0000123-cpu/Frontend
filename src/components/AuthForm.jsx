import { CircleAlert, Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/format';
import { applyServerErrors, emailRules, passwordRules, phonePattern, required } from '../utils/forms';
import { Button } from './ui';

function GlassField({ label, icon: Icon, type = 'text', error, hint, ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-100">{label}</label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-slate-300" aria-hidden="true" />
        <input id={id} type={isPassword && visible ? 'text' : type} className={cn('glass-field pl-11.5', isPassword ? 'pr-13' : 'pr-4')} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-note` : undefined} {...props} />
        {isPassword && (
          <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Hide password' : 'Show password'} className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white">
            {visible ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
          </button>
        )}
      </div>
      {(error || hint) && <p id={`${id}-note`} className={cn('mt-1.5 text-xs', error ? 'font-medium text-red-200' : 'text-slate-300')}>{error?.message ?? hint}</p>}
    </div>
  );
}

/** Sign-in and registration fields for a glass surface. `mode` is login, register or admin. */
export default function AuthForm({ mode, onDone }) {
  const auth = useAuth();
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ defaultValues: { name: '', email: '', phone: '', password: '' } });
  const isNew = mode === 'register';
  const submit = handleSubmit(async ({ email, password, name, phone }) => {
    setFailure('');
    try {
      const user = await { login: auth.login, admin: auth.adminLogin, register: auth.register }[mode](isNew ? { email, password, name, phone } : { email, password });
      onDone?.(user);
    } catch (e) { setFailure(applyServerErrors(e, setError)); }
  });
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {isNew && <GlassField label="Full name" icon={User} autoComplete="name" error={errors.name} {...register('name', required('Name'))} />}
      <GlassField label="Email" icon={Mail} type="email" autoComplete={isNew ? 'email' : 'username'} placeholder="you@company.com" error={errors.email} {...register('email', emailRules)} />
      {isNew && <GlassField label="Phone number (optional)" icon={Phone} type="tel" autoComplete="tel" error={errors.phone} {...register('phone', { pattern: phonePattern })} />}
      <GlassField label="Password" icon={Lock} type="password" autoComplete={isNew ? 'new-password' : 'current-password'} hint={isNew ? 'At least 8 characters with a letter and a number.' : undefined} error={errors.password} {...register('password', isNew ? passwordRules : { required: 'Password is required.' })} />
      {failure && <p role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-300/40 bg-red-500/20 px-4 py-3 text-sm text-red-50"><CircleAlert className="mt-0.5 size-4 shrink-0" />{failure}</p>}
      <Button type="submit" variant="gold" size="lg" className="w-full rounded-xl" loading={isSubmitting}>{isNew ? 'Create account' : 'Sign in'}</Button>
    </form>
  );
}
