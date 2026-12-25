import { AtSign, Check, Circle, Eye, EyeOff, KeyRound, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { AccountHeading, SettingsSection } from '../../components/account';
import { Button, Field, FormError } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import usePageTitle from '../../hooks/usePageTitle';
import api from '../../services/api';
import { cn } from '../../utils/format';
import { applyServerErrors, emailRules, passwordRules, phonePattern, required } from '../../utils/forms';

/** The customer's profile page. The admin account page shows the same forms. */
export function Profile() {
  usePageTitle('My profile');
  return <><AccountHeading title="Profile" text="Your details fill in the checkout for you." /><div className="space-y-6"><DetailsForm /><EmailForm /></div></>;
}

export function DetailsForm() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting, isDirty } } = useForm({ defaultValues: { name: user.name, phone: user.phone ?? '' } });
  return (
    <SettingsSection icon={UserRound} title="Personal details" text="The name and number we use when we contact you about an order.">
      <form noValidate className="grid gap-5 @2xl:grid-cols-2" onSubmit={handleSubmit(async (v) => {
        setFailure('');
        try {
          const saved = (await api.put('/auth/profile', v)).data.user;
          setUser(saved);
          reset({ name: saved.name, phone: saved.phone ?? '' });
          toast.success('Profile saved.');
        } catch (e) { setFailure(applyServerErrors(e, setError)); }
      })}>
        <Field label="Full name" required autoComplete="name" error={errors.name} {...register('name', required('Name'))} />
        <Field label="Phone number" type="tel" autoComplete="tel" placeholder="+92 300 1234567" error={errors.phone} {...register('phone', { pattern: phonePattern })} />
        <div className="space-y-4 @2xl:col-span-2"><FormError>{failure}</FormError><Button type="submit" loading={isSubmitting} disabled={!isDirty}>Save changes</Button></div>
      </form>
    </SettingsSection>
  );
}

export function EmailForm() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({ defaultValues: { email: '', currentPassword: '' } });
  const close = () => { reset(); setFailure(''); setEditing(false); };
  return (
    <SettingsSection icon={AtSign} title="Sign-in email" text="You use this address to sign in and we use it for your orders.">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-canvas px-4 py-3.5">
        <p className="min-w-0 break-all font-semibold">{user.email}</p>
        {!editing && <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>Change email</Button>}
      </div>
      {editing && (
        <form noValidate className="mt-5 grid gap-5 @2xl:grid-cols-2" onSubmit={handleSubmit(async (v) => {
          setFailure('');
          try { setUser((await api.put('/auth/email', v)).data.user); toast.success('Email changed.'); close(); } catch (e) { setFailure(applyServerErrors(e, setError)); }
        })}>
          <Field label="New email" type="email" required autoFocus autoComplete="email" error={errors.email} {...register('email', emailRules)} />
          <PasswordField label="Current password" autoComplete="current-password" error={errors.currentPassword} {...register('currentPassword', { required: 'Enter your current password.' })} />
          <div className="space-y-4 @2xl:col-span-2"><FormError>{failure}</FormError><div className="flex flex-wrap gap-3"><Button type="submit" loading={isSubmitting}>Save new email</Button><Button variant="ghost" onClick={close}>Cancel</Button></div></div>
        </form>
      )}
    </SettingsSection>
  );
}

function PasswordField({ error, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Field type={visible ? 'text' : 'password'} required error={error} style={{ paddingRight: '3rem' }} {...props} />
      <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Hide password' : 'Show password'} className="absolute right-1 top-[1.85rem] grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-slate-100 hover:text-ink">{visible ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}</button>
    </div>
  );
}

export function Password() {
  usePageTitle('Change password');
  return <><AccountHeading title="Password" text="Keep your account and your orders private." /><PasswordForm /></>;
}

export function PasswordForm() {
  const toast = useToast();
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, reset, setError, getValues, control, formState: { errors, isSubmitting } } = useForm({ defaultValues: { currentPassword: '', newPassword: '', confirm: '' } });
  const [next, repeat] = useWatch({ control, name: ['newPassword', 'confirm'] });
  const checks = [['At least 8 characters', next.length >= 8], ['A letter', /[a-z]/i.test(next)], ['A number', /\d/.test(next)], ['Both entries match', next !== '' && next === repeat]];
  return (
    <SettingsSection icon={KeyRound} title="Change password" text="Your other devices will be signed out. This one stays signed in.">
      <form noValidate className="space-y-5" onSubmit={handleSubmit(async ({ currentPassword, newPassword }) => {
        setFailure('');
        try { toast.success((await api.put('/auth/password', { currentPassword, newPassword })).data.message); reset(); } catch (e) { setFailure(applyServerErrors(e, setError)); }
      })}>
        <PasswordField label="Current password" autoComplete="current-password" error={errors.currentPassword} {...register('currentPassword', { required: 'Enter your current password.' })} />
        <div className="grid gap-5 @2xl:grid-cols-2">
          <PasswordField label="New password" autoComplete="new-password" error={errors.newPassword} {...register('newPassword', passwordRules)} />
          <PasswordField label="Repeat new password" autoComplete="new-password" error={errors.confirm} {...register('confirm', { validate: (v) => v === getValues('newPassword') || 'The passwords do not match.' })} />
        </div>
        <ul className="grid gap-x-5 gap-y-2.5 rounded-xl bg-canvas p-4 text-sm @md:grid-cols-2">
          {checks.map(([label, done]) => <li key={label} className={cn('flex items-center gap-2.5', done ? 'font-medium text-green-800' : 'text-muted')}>{done ? <Check className="size-4 shrink-0" /> : <Circle className="size-4 shrink-0" />}{label}{done && <span className="sr-only">, done</span>}</li>)}
        </ul>
        <FormError>{failure}</FormError>
        <Button type="submit" loading={isSubmitting}>Change password</Button>
      </form>
    </SettingsSection>
  );
}
