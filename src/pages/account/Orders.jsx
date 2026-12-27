import { ArrowLeft, Check, ChevronRight, CircleX, CreditCard, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import machines from '../../assets/about-machines.webp';
import { AccountHeading, EmptyPanel } from '../../components/account';
import OrderAlerts from '../../components/OrderAlerts';
import OrderSummary from '../../components/OrderSummary';
import { Button, ConfirmDialog, ErrorState, Pagination, Picture, Skeleton, StatusBadge } from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import useFetch from '../../hooks/useFetch';
import useOrderAlertRefresh from '../../hooks/useOrderAlertRefresh';
import usePageTitle from '../../hooks/usePageTitle';
import api from '../../services/api';
import { cn, date, dateTime, METHOD_LABELS, money, ORDER_LABELS, PAYMENT_LABELS, plural } from '../../utils/format';
import { BankDetails } from '../OrderSuccess';

const STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
const NEXT = { pending: 'We will confirm it with you soon', confirmed: 'Confirmed, waiting to be prepared', processing: 'Being prepared', shipped: 'On its way to you', delivered: 'Delivered', cancelled: 'This order was cancelled' };
const PANEL = 'rounded-2xl border border-line bg-white shadow-card';

function OrderCard({ order }) {
  const [first, ...rest] = order.items;
  const step = STEPS.indexOf(order.orderStatus);
  return (
    <li className={cn(PANEL, 'group relative overflow-hidden transition-shadow hover:shadow-lift')}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line bg-slate-50 px-5 py-3.5 text-sm sm:px-6">
        <p><span className="font-bold">{order.orderNumber}</span><span className="ml-3 text-muted">{date(order.createdAt)}</span></p>
        <StatusBadge status={order.orderStatus} labels={ORDER_LABELS} />
      </div>
      <div className="flex items-center gap-4 p-5 sm:gap-6 sm:p-6">
        <Picture src={first.image} className="size-20 shrink-0 rounded-xl border border-line object-cover sm:size-24" />
        <div className="min-w-0 flex-1">
          <Link to={`/account/orders/${order._id}`} className="line-clamp-2 font-semibold leading-snug after:absolute after:inset-0 group-hover:text-royal">{first.name}</Link>
          <p className="mt-1 text-sm text-muted">{rest.length > 0 ? `and ${plural(rest.length, 'other product')}, ` : ''}{plural(order.items.reduce((n, i) => n + i.quantity, 0), 'item')}</p>
          <p className="mt-2 text-lg font-bold tabular-nums sm:hidden">{money(order.total, order.currency)}</p>
          <div className="mt-3 max-w-sm max-sm:hidden"><Progress step={step} status={order.orderStatus} /></div>
        </div>
        <p className="text-lg font-bold tabular-nums max-sm:hidden">{money(order.total, order.currency)}</p>
        <ChevronRight className="size-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-royal" aria-hidden="true" />
      </div>
      <div className="px-5 pb-5 sm:hidden"><Progress step={step} status={order.orderStatus} /></div>
    </li>
  );
}
function Progress({ step, status }) {
  return (
    <>
      {step >= 0 && <div aria-hidden="true" className="mb-2 grid grid-cols-5 gap-1">{STEPS.map((s, i) => <span key={s} className={cn('h-1.5 rounded-full', i <= step ? 'bg-success' : 'bg-line')} />)}</div>}
      <p className="text-sm text-slate-600">{NEXT[status]}</p>
    </>
  );
}

export function Orders() {
  usePageTitle('My orders');
  const [page, setPage] = useState(1);
  const { data, error, reload } = useFetch('/orders/my-orders', { page });
  useOrderAlertRefresh(reload);
  return (
    <>
      <AccountHeading title="Orders" text={data?.total ? `${plural(data.total, 'order')} so far. Open one to track it.` : 'Everything you buy is listed here.'} />
      <OrderAlerts className="mb-6" />
      {error ? <ErrorState error={error} onRetry={reload} className={PANEL} />
        : !data ? <div role="status" aria-label="Loading orders" className="space-y-4">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-44 rounded-2xl" />)}</div>
          : !data.items.length ? <EmptyPanel image={machines} imageClass="object-[50%_85%]" title="No orders yet" text="When you place an order, you can follow it here from confirmation to delivery."><Button to="/shop">Start shopping</Button><Button to="/contact?type=quote" variant="secondary">Request a Quote</Button></EmptyPanel>
            : <ul className="space-y-4">{data.items.map((o) => <OrderCard key={o._id} order={o} />)}</ul>}
      {data?.pages > 1 && <div className="mt-6"><Pagination page={data.page} pages={data.pages} onChange={setPage} /></div>}
    </>
  );
}

function Tracking({ order }) {
  if (order.orderStatus === 'cancelled') return <p className="flex items-center gap-2.5 font-medium text-danger"><CircleX className="size-5" />Cancelled on {dateTime(order.statusHistory.at(-1)?.at)}</p>;
  const current = STEPS.indexOf(order.orderStatus);
  const labels = { ...ORDER_LABELS, pending: 'Order placed' };
  return (
    <ol className="grid gap-0 sm:grid-cols-5">
      {STEPS.map((step, i) => {
        const done = i <= current;
        const at = order.statusHistory.findLast((h) => h.status === step)?.at;
        return (
          <li key={step} aria-current={i === current ? 'step' : undefined} className="relative flex gap-4 pb-6 last:pb-0 sm:flex-col sm:items-center sm:gap-2 sm:pb-0 sm:text-center">
            {i > 0 && <span className={cn('absolute bottom-full left-[15px] h-6 w-0.5 translate-y-0 sm:bottom-auto sm:left-auto sm:right-1/2 sm:top-[15px] sm:h-0.5 sm:w-full', done ? 'bg-success' : 'bg-line')} />}
            <span className={cn('z-10 grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold', done ? 'bg-success text-white' : 'border-2 border-line bg-white text-muted')}>{done ? <Check className="size-4" /> : i + 1}</span>
            <div><p className={cn('text-sm font-semibold', !done && 'text-muted')}>{labels[step]}</p>{at && <p className="text-xs text-muted">{dateTime(at)}</p>}</div>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const toast = useToast();
  const { data, error, reload } = useFetch(`/orders/${id}`);
  useOrderAlertRefresh(reload);
  const [confirming, setConfirming] = useState(false);
  usePageTitle(data?.order.orderNumber ?? 'Order');
  if (error) return <ErrorState error={error} onRetry={reload} className={PANEL} />;
  if (!data) return <div role="status" aria-label="Loading order" className="space-y-6"><Skeleton className="h-16" /><Skeleton className="h-40 rounded-2xl" /><Skeleton className="h-64 rounded-2xl" /></div>;
  const { order, bankDetails } = data;
  const a = order.shippingAddress;
  return (
    <>
      <Link to="/account/orders" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline"><ArrowLeft className="size-4" />All orders</Link>
      <AccountHeading title={order.orderNumber} text={`Placed ${dateTime(order.createdAt)}`}>{order.canCancel && <Button variant="secondary" onClick={() => setConfirming(true)}>Cancel order</Button>}</AccountHeading>
      <div className="space-y-6">
        <section className={cn(PANEL, 'p-5 sm:p-8')}><h2 className="mb-6 text-lg font-bold">Order tracking</h2><Tracking order={order} /></section>
        <BankDetails text={bankDetails} orderNumber={order.orderNumber} />
        <div className="grid items-start gap-6 xl:grid-cols-[1fr_19rem]">
          <section className={cn(PANEL, 'p-5 sm:p-8')}>
            <h2 className="text-lg font-bold">Products</h2>
            <ul className="mt-2 divide-y divide-line">{order.items.map((i) => (
              <li key={i.product} className="flex items-center gap-4 py-4"><Picture src={i.image} className="size-18 shrink-0 rounded-xl border border-line object-cover" />
                <div className="min-w-0 flex-1"><Link to={`/product/${i.slug}`} className="font-semibold leading-snug hover:text-royal">{i.name}</Link><p className="mt-0.5 text-sm text-muted">{i.quantity} x {money(i.unitPrice, order.currency)}</p><p className="mt-1 font-semibold tabular-nums sm:hidden">{money(i.lineTotal, order.currency)}</p></div>
                <p className="font-semibold tabular-nums max-sm:hidden">{money(i.lineTotal, order.currency)}</p></li>))}</ul>
            <div className="border-t border-line pt-5 sm:ml-auto sm:max-w-xs"><OrderSummary totals={order} code={order.currency} /></div>
          </section>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-1">
            <section className={cn(PANEL, 'p-5 text-sm sm:p-6')}><h2 className="flex items-center gap-2.5 text-base font-bold"><MapPin className="size-5 text-royal" aria-hidden="true" />Delivery address</h2><p className="mt-4 font-semibold">{a.fullName}</p><p className="mt-1 break-words leading-relaxed text-slate-600">{a.address}<br />{a.city} {a.postalCode}<br />{a.phone}<br />{a.email}</p>{order.customerNote && <p className="mt-3 whitespace-pre-line break-words rounded-lg bg-canvas p-3 text-slate-600">{order.customerNote}</p>}</section>
            <section className={cn(PANEL, 'p-5 text-sm sm:p-6')}><h2 className="flex items-center gap-2.5 text-base font-bold"><CreditCard className="size-5 text-royal" aria-hidden="true" />Payment</h2><p className="mb-2.5 mt-4 font-semibold">{METHOD_LABELS[order.paymentMethod]}</p><StatusBadge status={order.paymentStatus} labels={PAYMENT_LABELS} /></section>
          </div>
        </div>
      </div>
      <ConfirmDialog open={confirming} onClose={() => setConfirming(false)} title="Cancel this order?" confirmLabel="Cancel order" action={async () => { await api.post(`/orders/${id}/cancel`); toast.success('Your order is cancelled.'); reload(); }}><p>We will stop preparing {order.orderNumber}. You can place a new order at any time.</p></ConfirmDialog>
    </>
  );
}
