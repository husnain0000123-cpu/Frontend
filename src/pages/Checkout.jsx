import { Banknote, Landmark, ShoppingCart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import OrderAlerts from '../components/OrderAlerts';
import OrderSummary from '../components/OrderSummary';
import { Button, EmptyState, ErrorState, Field, FormError, Loading, Picture } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import useFetch from '../hooks/useFetch';
import usePageTitle from '../hooks/usePageTitle';
import api from '../services/api';
import { cn, money } from '../utils/format';
import { applyServerErrors, emailRules, phoneRules, required } from '../utils/forms';

const METHODS = [['cod', 'Cash on Delivery', 'Pay in cash when your order arrives.', Banknote], ['bank_transfer', 'Bank Transfer', 'Our bank details are shown after you place the order. We dispatch once the payment arrives.', Landmark]];

export default function Checkout() {
  usePageTitle('Checkout');
  const { user } = useAuth();
  const { cart, loading, error, refresh } = useCart();
  const addresses = useFetch('/account/addresses').data?.items ?? [];
  const navigate = useNavigate();
  const [failure, setFailure] = useState('');
  const [placed, setPlaced] = useState(false);
  const { register, handleSubmit, reset, setError, getValues, watch, formState: { errors, isSubmitting, isDirty } } = useForm({
    defaultValues: { shippingAddress: { fullName: user.name, email: user.email, phone: user.phone ?? '', address: '', city: '', postalCode: '' }, customerNote: '', paymentMethod: 'cod' },
  });
  const fill = (a) => reset({ ...getValues(), shippingAddress: { ...getValues('shippingAddress'), fullName: a.fullName, phone: a.phone, address: a.address, city: a.city, postalCode: a.postalCode } }, { keepDefaultValues: true });
  const preferred = addresses.find((a) => a.isDefault);
  useEffect(() => { if (preferred && !isDirty) fill(preferred); }, [preferred?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = handleSubmit(async (values) => {
    setFailure('');
    try {
      const { data } = await api.post('/orders', { ...values, expectedTotal: cart.total });
      setPlaced(true);
      navigate(`/order-success/${data.order._id}`, { replace: true });
      refresh();
    } catch (e) {
      setFailure(applyServerErrors(e, setError));
      if (['CART_CHANGED', 'TOTAL_CHANGED', 'CART_EMPTY'].includes(e.code)) refresh();
    }
  });

  if (loading || placed) return <Loading label={placed ? 'Placing your order' : 'Loading checkout'} className="py-32" />;
  if (error && !cart.items.length) return <ErrorState error={error} onRetry={refresh} className="py-28" />;
  if (!cart.items.length) return <EmptyState page icon={ShoppingCart} title="Your cart is empty" text="Add a product before checking out." className="py-28"><Button to="/shop">Browse products</Button></EmptyState>;
  const e = errors.shippingAddress ?? {};
  const field = (name, rules) => ({ ...register(`shippingAddress.${name}`, rules), error: e[name], required: true });
  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-bold sm:text-3xl">Checkout</h1>
      <form onSubmit={submit} noValidate className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-lg font-semibold">Delivery details</h2>
            {addresses.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{addresses.map((a) => <Button key={a._id} size="sm" variant="secondary" onClick={() => fill(a)}>Use {a.label || a.city}</Button>)}</div>}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" autoComplete="name" {...field('fullName', required('Name'))} />
              <Field label="Phone number" type="tel" autoComplete="tel" {...field('phone', phoneRules)} />
              <Field label="Email" type="email" autoComplete="email" className="sm:col-span-2" {...field('email', emailRules)} />
              <Field label="Complete delivery address" as="textarea" rows={2} autoComplete="street-address" className="sm:col-span-2" {...field('address', required('Address'))} />
              <Field label="City" autoComplete="address-level2" {...field('city', required('City'))} />
              <Field label="Postal code" autoComplete="postal-code" {...field('postalCode', required('Postal code'))} />
              <Field label="Additional instructions" as="textarea" rows={2} className="sm:col-span-2" placeholder="Floor, gate, preferred delivery time" error={errors.customerNote} {...register('customerNote')} />
            </div>
          </section>
          <fieldset className="card p-6">
            <legend className="float-left mb-4 w-full text-lg font-semibold">Payment method</legend>
            <div className="clear-both grid gap-3 sm:grid-cols-2">
              {METHODS.map(([value, title, text, Icon]) => (
                <label key={value} className={cn('flex cursor-pointer gap-3 rounded-xl border-2 p-4 transition-colors', watch('paymentMethod') === value ? 'border-royal bg-blue-50/50' : 'border-line hover:border-slate-300')}>
                  <input type="radio" value={value} className="mt-1 size-4 shrink-0 accent-royal" {...register('paymentMethod')} />
                  <span><span className="flex items-center gap-2 font-semibold"><Icon className="size-4 text-royal" />{title}</span><span className="mt-1 block text-xs leading-relaxed text-muted">{text}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <OrderAlerts offerOnly />
        </div>
        <aside className="card p-6 lg:sticky lg:top-36">
          <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Your order</h2><Link to="/cart" className="text-sm font-semibold text-royal hover:underline">Edit cart</Link></div>
          <ul className="my-5 max-h-72 space-y-4 overflow-y-auto">
            {cart.items.map(({ product, quantity, issue }) => (
              <li key={product._id} className="flex gap-3 text-sm"><Picture src={product.images[0]?.url} className="size-14 shrink-0 rounded-lg border border-line object-cover" /><div className="min-w-0 flex-1"><p className="line-clamp-2 font-medium leading-snug">{product.name}</p><p className="mt-0.5 text-xs text-muted">Quantity {quantity}</p>{issue && <p className="text-xs font-semibold text-danger">Not available in this quantity</p>}</div><p className="shrink-0 font-semibold tabular-nums">{money(product.effectivePrice * quantity)}</p></li>
            ))}
          </ul>
          <div className="border-t border-line pt-5"><OrderSummary totals={cart} /></div>
          <div className="mt-6 space-y-4"><FormError>{failure}</FormError><Button type="submit" size="lg" className="w-full" loading={isSubmitting} disabled={!cart.canCheckout}>Place Order</Button></div>
        </aside>
      </form>
    </div>
  );
}
