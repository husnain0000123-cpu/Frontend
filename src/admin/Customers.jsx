import { Users } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge, Button, ConfirmDialog, ErrorState, Loading, StatusBadge } from '../components/ui';
import { useToast } from '../context/ToastContext';
import useFetch from '../hooks/useFetch';
import api from '../services/api';
import { date, dateTime, money, number, ORDER_LABELS, PAYMENT_LABELS } from '../utils/format';
import { ListPanel, PageHeader, Panel, Table, useList } from './components/shared';

const AccountBadge = ({ active }) => <Badge tone={active ? 'green' : 'red'}>{active ? 'Active' : 'Deactivated'}</Badge>;

export function Customers() {
  const list = useList('/admin/customers', ['status']);
  return (
    <>
      <PageHeader title="Customers" />
      <ListPanel list={list} noun="customer" placeholder="Search name, email or phone" filters={[['status', 'Any status', [['active', 'Active'], ['inactive', 'Deactivated']]]]} empty={{ icon: Users, title: 'No customers yet', text: 'Registered customers will appear here.' }} columns={[
        ['Customer', (c) => <div className="min-w-48"><Link to={`/admin/customers/${c._id}`} className="font-semibold text-royal hover:underline">{c.name}</Link><p className="text-xs text-muted">{c.email}</p></div>],
        ['Phone', (c) => c.phone || 'Not given', 'whitespace-nowrap text-muted'], ['Joined', (c) => date(c.createdAt), 'whitespace-nowrap text-muted'], ['Orders', (c) => number(c.orderCount), 'text-right tabular-nums'],
        ['Paid in total', (c) => money(c.totalSpent), 'whitespace-nowrap text-right font-semibold tabular-nums'], ['Account', (c) => <AccountBadge active={c.isActive} />],
      ]} />
    </>
  );
}

export function CustomerDetail() {
  const { id } = useParams();
  const { data, error, reload } = useFetch(`/admin/customers/${id}`);
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  if (error) return <ErrorState error={error} onRetry={reload} className="card" />;
  if (!data) return <Loading className="py-40" />;
  const { customer: c, orders, addresses } = data;
  return (
    <>
      <PageHeader title={c.name} text={`Customer since ${date(c.createdAt)}`} back={['/admin/customers', 'Customers']}><Button variant={c.isActive ? 'secondary' : 'primary'} onClick={() => setConfirming(true)}>{c.isActive ? 'Deactivate account' : 'Activate account'}</Button></PageHeader>
      <div className="grid items-start gap-6 xl:grid-cols-[1.7fr_1fr]">
        <section className="card overflow-hidden"><h2 className="p-5 font-semibold">Order history</h2>
          {orders.length ? <Table rows={orders} columns={[['Order', (o) => <Link to={`/admin/orders/${o._id}`} className="whitespace-nowrap font-semibold text-royal hover:underline">{o.orderNumber}</Link>], ['Placed', (o) => dateTime(o.createdAt), 'whitespace-nowrap text-muted'], ['Total', (o) => money(o.total), 'whitespace-nowrap text-right tabular-nums'], ['Payment', (o) => <StatusBadge status={o.paymentStatus} labels={PAYMENT_LABELS} />], ['Status', (o) => <StatusBadge status={o.orderStatus} labels={ORDER_LABELS} />]]} /> : <p className="px-5 pb-6 text-sm text-muted">This customer has not ordered yet.</p>}
        </section>
        <div className="space-y-6">
          <Panel title="Contact"><dl className="space-y-3 text-sm">{[['Email', c.email], ['Phone', c.phone || 'Not given'], ['Last sign-in', c.lastLoginAt ? dateTime(c.lastLoginAt) : 'Never'], ['Orders', number(c.orderCount)], ['Paid in total', money(c.totalSpent)]].map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className="min-w-0 break-words text-right font-medium">{v}</dd></div>)}<div className="flex justify-between"><dt className="text-muted">Account</dt><dd><AccountBadge active={c.isActive} /></dd></div></dl></Panel>
          <Panel title="Saved addresses">{addresses.length ? <ul className="space-y-4 text-sm">{addresses.map((a) => <li key={a._id}><p className="font-semibold">{a.label}</p><p className="break-words text-slate-600">{a.fullName}, {a.address}, {a.city} {a.postalCode}, {a.phone}</p></li>)}</ul> : <p className="text-sm text-muted">None saved.</p>}</Panel>
        </div>
      </div>
      <ConfirmDialog open={confirming} onClose={() => setConfirming(false)} variant={c.isActive ? 'danger' : 'primary'} title={c.isActive ? 'Deactivate this account?' : 'Activate this account?'} confirmLabel={c.isActive ? 'Deactivate' : 'Activate'} action={async () => { await api.patch(`/admin/customers/${id}/status`, { isActive: !c.isActive }); toast.success(c.isActive ? 'Account deactivated.' : 'Account activated.'); reload(); }}><p>{c.isActive ? `${c.name} will be signed out at once and cannot sign in or order. Existing orders are not affected.` : `${c.name} will be able to sign in and order again.`}</p></ConfirmDialog>
    </>
  );
}
