import { ArrowLeft, ShoppingCart, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import OrderSummary from '../components/OrderSummary';
import { Button, EmptyState, ErrorState, IconButton, Loading, Picture, QuantityInput } from '../components/ui';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import usePageTitle from '../hooks/usePageTitle';
import { cn, money, plural } from '../utils/format';

export default function Cart() {
  usePageTitle('Shopping cart');
  const { cart, loading, error, refresh, setQuantity, remove } = useCart();
  const toast = useToast();
  const [busy, setBusy] = useState(null);
  const run = async (id, action) => {
    setBusy(id);
    try { await action(); } catch (e) { toast.error(e.message); refresh(); } finally { setBusy(null); }
  };
  if (loading) return <Loading label="Loading your cart" className="py-32" />;
  if (error && !cart.items.length) return <ErrorState error={error} onRetry={refresh} className="py-28" />;
  if (!cart.items.length) return <EmptyState page icon={ShoppingCart} title="Your cart is empty" text="Products you add will appear here." className="py-28"><Button to="/shop">Start shopping</Button></EmptyState>;
  const missing = cart.freeShippingThreshold - (cart.subtotal - cart.discount);
  const issueText = (i) => ({ unavailable: 'No longer available. Remove it to continue.', out_of_stock: 'Out of stock. Remove it to continue.', insufficient_stock: `Only ${i.product.stock} left. Reduce the quantity to continue.` }[i.issue]);
  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-bold sm:text-3xl">Shopping cart</h1>
      <p className="mt-1 text-sm text-muted">{plural(cart.itemCount, 'item')}</p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div>
          <ul className="card divide-y divide-line">
            {cart.items.map((item) => {
              const { product, quantity, issue } = item;
              return (
                <li key={product._id} className={cn('flex gap-4 p-4 transition-opacity sm:p-5', busy === product._id && 'opacity-60')}>
                  <Link to={`/product/${product.slug}`} className="size-20 shrink-0 overflow-hidden rounded-lg border border-line sm:size-28"><Picture src={product.images[0]?.url} alt={product.name} className="size-full object-cover" /></Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0"><Link to={`/product/${product.slug}`} className="font-semibold leading-snug hover:text-royal">{product.name}</Link><p className="mt-0.5 text-xs text-muted">{product.brand?.name}, model {product.modelNumber}</p></div>
                      <IconButton label={`Remove ${product.name}`} disabled={busy === product._id} onClick={() => run(product._id, () => remove(product._id))} className="-mr-2 -mt-1.5 hover:text-danger!"><Trash2 className="size-4.5" /></IconButton>
                    </div>
                    {issue && <p className="mt-2 text-xs font-semibold text-danger">{issueText(item)}</p>}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                      {issue === 'unavailable' || issue === 'out_of_stock' ? <span className="text-sm text-muted">Quantity {quantity}</span> : <QuantityInput size="sm" value={quantity} max={product.stock} disabled={busy === product._id} onChange={(n) => run(product._id, () => setQuantity(product._id, Math.min(n, product.stock)))} />}
                      <div className="text-right"><p className="font-bold tabular-nums">{money(product.effectivePrice * quantity)}</p>{quantity > 1 && <p className="text-xs text-muted">{money(product.effectivePrice)} each</p>}</div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <Link to="/shop" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-royal hover:text-royal-dark"><ArrowLeft className="size-4" />Continue shopping</Link>
        </div>
        <aside className="card p-6 lg:sticky lg:top-36">
          <h2 className="mb-5 text-lg font-semibold">Order summary</h2>
          <OrderSummary totals={cart} />
          {cart.shippingCost > 0 && cart.freeShippingThreshold > 0 && missing > 0 && <p className="mt-4 rounded-lg bg-blue-50 px-3 py-2.5 text-xs text-royal-dark">Add {money(missing)} more for free delivery.</p>}
          {cart.canCheckout ? <Button to="/checkout" size="lg" className="mt-6 w-full">Proceed to Checkout</Button> : <Button size="lg" className="mt-6 w-full" disabled>Proceed to Checkout</Button>}
        </aside>
      </div>
    </div>
  );
}
