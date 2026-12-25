import { ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import OrderSummary from '../components/OrderSummary';
import { Button, ConfirmDialog, ErrorState, Field, FormError, Loading, Picture, StatusBadge } from '../components/ui';
import { useToast } from '../context/ToastContext';
import useFetch from '../hooks/useFetch';
import api from '../services/api';
import { dateTime, METHOD_LABELS, money, ORDER_LABELS, PAYMENT_LABELS } from '../utils/format';
import { ListPanel, PageHeader, Panel, useList } from './components/shared';

export function Orders() {
  const list = useList('/admin/orders', ['status', 'paymentStatus', 'paymentMethod', 'from', 'to']);
  return (
    <>
      <PageHeader title="Orders" />
      <ListPanel list={list} noun="order" placeholder="Search order, name, email or phone" empty={{ icon: ShoppingBag, title: 'No orders yet', text: 'New orders will appear here.' }}
        filters={[['status', 'Any status', Object.entries(ORDER_LABELS)], ['paymentStatus', 'Any payment', Object.entries(PAYMENT_LABELS)], ['paymentMethod', 'Any method', Object.entries(METHOD_LABELS)]]}
        columns={[
          ['Order', (o) => <Link to={`/admin/orders/${o._id}`} className="whitespace-nowrap font-semibold text-royal hover:underline">{o.orderNumber}</Link>],
          ['Customer', (o) => <div className="min-w-40"><p className="font-medium">{o.shippingAddress.fullName}</p><p className="text-xs text-muted">{o.shippingAddress.city}</p></div>],
          ['Placed', (o) => dateTime(o.createdAt), 'whitespace-nowrap text-muted'], ['Items', (o) => o.items.reduce((n, i) => n + i.quantity, 0), 'text-right tabular-nums'],
          ['Total', (o) => money(o.total, o.currency), 'whitespace-nowrap text-right font-semibold tabular-nums'],
          ['Payment', (o) => <><StatusBadge status={o.paymentStatus} labels={PAYMENT_LABELS} /><p className="mt-1 whitespace-nowrap text-xs text-muted">{METHOD_LABELS[o.paymentMethod]}</p></>],
          ['Status', (o) => <StatusBadge status={o.orderStatus} labels={ORDER_LABELS} />],
        ]}>
        {[['from', 'From'], ['to', 'To']].map(([key, label]) => <label key={key} className="flex items-center gap-2 text-sm text-muted">{label}<input type="date" value={list.filters[key]} onChange={(e) => list.setFilter(key, e.target.value)} className="field h-10 w-auto" /></label>)}
      </ListPanel>
    </>
  );
}

function StatusPanel({ order, onChange }) {
  const next = order.nextStatuses.filter((s) => s !== 'cancelled');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');
  const [failure, setFailure] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const toast = useToast();
  const update = async (path, body, message) => { onChange((await api.put(`/admin/orders/${order._id}/${path}`, body)).data); toast.success(message); setNote(''); setFailure(''); };
  const run = async (key, ...args) => { setBusy(key); try { await update(...args); } catch (e) { setFailure(e.message); } finally { setBusy(''); } };
  return (
    <Panel title="Manage order">
      <div className="space-y-5">
        <div className="flex items-center justify-between text-sm"><span className="text-muted">Order status</span><StatusBadge status={order.orderStatus} labels={ORDER_LABELS} /></div>
        {order.nextStatuses.length > 0 && <>
          <Field label="Note for the status history" placeholder="Courier and tracking number" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
          <div className="flex flex-wrap gap-2">{next.map((s, i) => <Button key={s} size="sm" variant={i ? 'secondary' : 'primary'} loading={busy === s} disabled={Boolean(busy)} onClick={() => run(s, 'status', { status: s, note }, `Order marked as ${ORDER_LABELS[s].toLowerCase()}.`)}>Mark {ORDER_LABELS[s].toLowerCase()}</Button>)}</div>
          {order.nextStatuses.includes('cancelled') && <Button size="sm" variant="ghost" className="text-danger!" onClick={() => setCancelling(true)}>Cancel order</Button>}
        </>}
        <Field label="Payment status" as="select" value={order.paymentStatus} disabled={Boolean(busy)} options={Object.entries(PAYMENT_LABELS).filter(([v]) => v !== 'refunded' || ['paid', 'refunded'].includes(order.paymentStatus))} onChange={(e) => run('payment', 'payment', { paymentStatus: e.target.value }, 'Payment status updated.')} />
        <FormError>{failure}</FormError>
      </div>
      <ConfirmDialog open={cancelling} onClose={() => setCancelling(false)} title="Cancel this order?" confirmLabel="Cancel order" action={() => update('status', { status: 'cancelled', note }, 'Order cancelled and stock returned.')}><p>The products go back into stock and the customer sees the order as cancelled. This cannot be undone.</p>{order.paymentStatus === 'paid' && <p>This order is paid. Refund the customer, then set the payment status to refunded.</p>}</ConfirmDialog>
    </Panel>
  );
}

function Notes({ order, onChange }) {
  const [text, setText] = useState('');
  const [state, setState] = useState({ busy: false, error: '' });
  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, error: '' });
    try { onChange((await api.post(`/admin/orders/${order._id}/notes`, { text })).data); setText(''); setState({ busy: false, error: '' }); } catch (error) { setState({ busy: false, error: error.message }); }
  };
  return (
    <Panel title="Internal notes">
      <p className="-mt-3 mb-4 text-xs text-muted">Customers never see these.</p>
      <ul className="mb-4 space-y-3">{order.notes.map((n) => <li key={n._id} className="rounded-lg bg-canvas px-3 py-2.5 text-sm"><p className="whitespace-pre-line break-words">{n.text}</p><p className="mt-1 text-xs text-muted">{n.author?.name}, {dateTime(n.at)}</p></li>)}</ul>
      <form onSubmit={submit} className="space-y-3"><Field label="New note" as="textarea" rows={2} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} /><FormError>{state.error}</FormError><Button type="submit" size="sm" variant="secondary" loading={state.busy} disabled={!text.trim()}>Add note</Button></form>
    </Panel>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const { data, error, reload, setData } = useFetch(`/admin/orders/${id}`);
  if (error) return <ErrorState error={error} onRetry={reload} className="card" />;
  if (!data) return <Loading className="py-40" />;
  const { order } = data;
  const a = order.shippingAddress;
  return (
    <>
      <PageHeader title={order.orderNumber} text={`Placed ${dateTime(order.createdAt)}`} back={['/admin/orders', 'Orders']} />
      <div className="grid items-start gap-6 xl:grid-cols-[1.7fr_1fr]">
        <div className="space-y-6">
          <Panel title="Products">
            <ul className="divide-y divide-line">{order.items.map((i) => <li key={i.product} className="flex items-center gap-4 py-3.5 first:pt-0"><Picture src={i.image} className="size-14 shrink-0 rounded-lg border border-line object-cover" /><div className="min-w-0 flex-1 text-sm"><Link to={`/admin/products/${i.product}`} className="font-semibold hover:text-royal">{i.name}</Link><p className="text-xs text-muted">{i.sku}</p><p className="text-muted">{i.quantity} x {money(i.unitPrice, order.currency)}</p></div><p className="text-sm font-semibold tabular-nums">{money(i.lineTotal, order.currency)}</p></li>)}</ul>
            <div className="ml-auto mt-2 max-w-xs border-t border-line pt-5"><OrderSummary totals={order} code={order.currency} /></div>
          </Panel>
          <div className="grid gap-6 sm:grid-cols-2">
            <Panel title="Customer"><div className="space-y-1 text-sm">{order.user ? <Link to={`/admin/customers/${order.user._id}`} className="font-semibold text-royal hover:underline">{order.user.name}</Link> : <p>Deleted account</p>}<p className="break-words">{order.user?.email}</p><p>{order.user?.phone}</p></div></Panel>
            <Panel title="Deliver to"><p className="break-words text-sm leading-relaxed"><strong>{a.fullName}</strong><br />{a.address}<br />{a.city} {a.postalCode}<br />{a.phone}<br />{a.email}</p>{order.customerNote && <p className="mt-3 whitespace-pre-line break-words rounded-lg bg-amber-50 px-3 py-2 text-sm">{order.customerNote}</p>}</Panel>
          </div>
          <Panel title="Status history"><ol className="space-y-4">{order.statusHistory.toReversed().map((h, i) => <li key={i} className="flex flex-wrap items-start gap-x-3 gap-y-1 text-sm"><StatusBadge status={h.status} labels={ORDER_LABELS} /><div className="min-w-0 flex-1">{h.note && <p className="break-words">{h.note}</p>}<p className="text-xs text-muted">{dateTime(h.at)}{h.changedBy && `, ${h.changedBy.name}`}</p></div></li>)}</ol></Panel>
        </div>
        <div className="space-y-6"><StatusPanel order={order} onChange={setData} /><Notes order={order} onChange={setData} /></div>
      </div>
    </>
  );
}
