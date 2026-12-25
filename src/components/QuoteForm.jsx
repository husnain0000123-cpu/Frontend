import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { applyServerErrors, emailRules, phoneRules, required } from '../utils/forms';
import { Button, Field, FormError } from './ui';

/** Quotation request, for one product or for general needs. */
export default function QuoteForm({ product, onSent }) {
  const { user } = useAuth();
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ defaultValues: { name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '', company: '', quantity: 1, message: '' } });
  const submit = handleSubmit(async (values) => {
    setFailure('');
    try { onSent((await api.post('/inquiries/quote', { ...values, product: product?._id })).data.message); } catch (error) { setFailure(applyServerErrors(error, setError)); }
  });
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      {product && <p className="rounded-lg bg-canvas px-4 py-3 text-sm sm:col-span-2">Quotation for <strong>{product.name}</strong></p>}
      <Field label="Name" required autoComplete="name" error={errors.name} {...register('name', required('Name'))} />
      <Field label="Company" autoComplete="organization" error={errors.company} {...register('company')} />
      <Field label="Email" type="email" required autoComplete="email" error={errors.email} {...register('email', emailRules)} />
      <Field label="Phone number" type="tel" required autoComplete="tel" error={errors.phone} {...register('phone', phoneRules)} />
      <Field label="Quantity" type="number" min={1} error={errors.quantity} {...register('quantity', { valueAsNumber: true, min: { value: 1, message: 'Enter at least 1.' }, validate: (v) => Number.isInteger(v) || 'Enter a whole number.' })} />
      <Field label="What do you need?" as="textarea" rows={4} className="sm:col-span-2" placeholder="Pages per month, color or monochrome, delivery city" error={errors.message} {...register('message')} />
      <div className="space-y-4 sm:col-span-2"><FormError>{failure}</FormError><Button type="submit" loading={isSubmitting}>Request a Quote</Button></div>
    </form>
  );
}
