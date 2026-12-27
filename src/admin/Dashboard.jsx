import { Banknote, CircleAlert, Clock, Package, ShoppingBag, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import OrderAlerts from '../components/OrderAlerts';
import { ErrorState, Loading, StatusBadge } from '../components/ui';
import useFetch from '../hooks/useFetch';
import useOrderAlertRefresh from '../hooks/useOrderAlertRefresh';
import { cn, compactMoney, date, money, number, ORDER_LABELS, plural } from '../utils/format';
import { PageHeader, Panel, Table, Thumb } from './components/shared';

const AXIS = { tick: { fontSize: 12, fill: '#64748B' }, tickLine: false, axisLine: false };
const dayLabel = (d) => date(`${d}T00:00:00`, { day: 'numeric', month: 'short' });
const monthLabel = (d) => date(`${d}-01T00:00:00`, { month: 'short', year: '2-digit' });

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return <div className="rounded-lg border border-line bg-white px-3 py-2 text-sm shadow-lift"><p className="text-xs text-muted">{label}</p><p className="font-semibold tabular-nums">{money(row.amount)}</p><p className="text-xs text-muted">{plural(row.orders, 'order')}</p></div>;
}
/** The same numbers as text, for screen readers and for reading exact values. */
const DataTable = ({ rows, label }) => (
  <details className="mt-3 text-sm"><summary className="cursor-pointer text-xs font-semibold text-muted hover:text-royal">Show as table</summary>
    <div className="mt-2 max-h-52 overflow-y-auto"><table className="w-full"><thead><tr className="text-left text-xs text-muted"><th className="py-1">Period</th><th className="py-1 text-right">Orders</th><th className="py-1 text-right">Amount</th></tr></thead><tbody>{rows.map((r) => <tr key={r.date} className="border-t border-line"><td className="py-1">{label(r.date)}</td><td className="text-right tabular-nums">{r.orders}</td><td className="text-right tabular-nums">{money(r.amount)}</td></tr>)}</tbody></table></div>
  </details>
);
const LinkAll = ({ to }) => <Link to={to} className="text-sm font-semibold text-royal hover:underline">View all</Link>;

function Stat({ icon: Icon, label, value, note, to, alert }) {
  return (
    <Link to={to} className="card flex items-start justify-between gap-3 p-5 transition-shadow hover:shadow-lift">
      <div className="min-w-0"><p className="text-sm text-muted">{label}</p><p className="mt-1.5 break-words text-2xl font-bold">{value}</p><p className="mt-1 text-xs text-muted">{note}</p></div>
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-lg', alert ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-royal')}><Icon className="size-5" /></span>
    </Link>
  );
}

function SalesCharts() {
  const [days, setDays] = useState(30);
  const { data, error, reload } = useFetch('/admin/analytics/sales', { days });
  if (error) return <Panel><ErrorState error={error} onRetry={reload} /></Panel>;
  if (!data) return <Panel><Loading /></Panel>;
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
      <Panel title="Sales" action={<div className="flex rounded-lg bg-canvas p-1">{[7, 30, 90].map((n) => <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)} className={cn('rounded-md px-3 py-1 text-xs font-semibold', days === n ? 'bg-white text-royal shadow-card' : 'text-muted')}>{n} days</button>)}</div>}>
        <p className="-mt-3 mb-4 text-xs text-muted">Value of all orders placed each day, without cancelled ones</p>
        <div className="h-64"><ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.daily.map((r) => ({ ...r, label: dayLabel(r.date) }))} margin={{ left: 0, right: 8, top: 4 }}>
            <CartesianGrid vertical={false} stroke="#E2E8F0" /><XAxis dataKey="label" {...AXIS} minTickGap={32} /><YAxis {...AXIS} width={48} tickFormatter={compactMoney} /><Tooltip content={<ChartTooltip />} cursor={{ stroke: '#64748B', strokeWidth: 1 }} />
            <Area type="linear" dataKey="amount" stroke="#1D4ED8" strokeWidth={2} fill="#1D4ED8" fillOpacity={0.1} activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={false} />
          </AreaChart></ResponsiveContainer></div>
        <DataTable rows={data.daily} label={dayLabel} />
      </Panel>
      <Panel title="Monthly revenue">
        <p className="-mt-3 mb-4 text-xs text-muted">Paid orders by the month they were placed</p>
        <div className="h-64"><ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.monthly.map((r) => ({ ...r, label: monthLabel(r.date) }))} margin={{ left: 0, right: 8, top: 4 }}>
            <CartesianGrid vertical={false} stroke="#E2E8F0" /><XAxis dataKey="label" {...AXIS} minTickGap={12} /><YAxis {...AXIS} width={48} tickFormatter={compactMoney} /><Tooltip content={<ChartTooltip />} cursor={{ fill: '#F4F6FA' }} />
            <Bar dataKey="amount" fill="#1D4ED8" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
          </BarChart></ResponsiveContainer></div>
        <DataTable rows={data.monthly} label={monthLabel} />
      </Panel>
    </div>
  );
}

export default function Dashboard() {
  const { data: o, error, reload } = useFetch('/admin/analytics/overview');
  useOrderAlertRefresh(reload);
  const products = useFetch('/admin/analytics/products').data;
  if (error) return <ErrorState error={error} onRetry={reload} className="card" />;
  if (!o) return <Loading className="py-40" />;
  const topAmount = products?.byCategory[0]?.amount || 1;
  return (
    <>
      <PageHeader title="Dashboard" text={[o.pendingReviews && `${plural(o.pendingReviews, 'review')} to check`, o.newInquiries && `${plural(o.newInquiries, 'new message')}`].filter(Boolean).join(', ') || 'Store overview'} />
      <div className="space-y-6">
        <OrderAlerts offerOnly />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Stat icon={Banknote} label="Total Revenue" value={money(o.totalRevenue)} note={`From ${plural(o.paidOrders, 'paid order')}`} to="/admin/orders?paymentStatus=paid" />
          <Stat icon={ShoppingBag} label="Total Orders" value={number(o.totalOrders)} note="All statuses" to="/admin/orders" />
          <Stat icon={Clock} label="Pending Orders" value={number(o.pendingOrders)} note="Waiting for confirmation" to="/admin/orders?status=pending" alert={o.pendingOrders > 0} />
          <Stat icon={Package} label="Total Products" value={number(o.totalProducts)} note="Active and inactive" to="/admin/products" />
          <Stat icon={Users} label="Total Customers" value={number(o.totalCustomers)} note="Registered accounts" to="/admin/customers" />
          <Stat icon={CircleAlert} label="Low Stock Products" value={number(o.lowStock)} note={`${number(o.outOfStock)} out of stock`} to="/admin/inventory?status=low_stock" alert={o.lowStock > 0} />
        </div>
        <SalesCharts />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
          <section className="card overflow-hidden"><div className="flex items-center justify-between p-5"><h2 className="font-semibold">Recent orders</h2><LinkAll to="/admin/orders" /></div>
            {o.recentOrders.length ? <Table rows={o.recentOrders} columns={[['Order', (r) => <Link to={`/admin/orders/${r._id}`} className="whitespace-nowrap font-semibold text-royal hover:underline">{r.orderNumber}</Link>], ['Customer', (r) => <span className="whitespace-nowrap">{r.shippingAddress.fullName}</span>], ['Date', (r) => <span className="whitespace-nowrap text-muted">{date(r.createdAt)}</span>], ['Total', (r) => money(r.total), 'whitespace-nowrap text-right tabular-nums'], ['Status', (r) => <StatusBadge status={r.orderStatus} labels={ORDER_LABELS} />]]} /> : <p className="px-5 pb-6 text-sm text-muted">No orders yet.</p>}
          </section>
          <Panel title="Best-selling products">
            <ol className="space-y-3">{products?.bestSellers.map((p) => <li key={p._id} className="flex items-center gap-3 text-sm"><Thumb src={p.image} /><p className="min-w-0 flex-1 truncate font-medium">{p.name}</p><div className="text-right"><p className="whitespace-nowrap font-semibold">{number(p.units)} sold</p><p className="whitespace-nowrap text-xs tabular-nums text-muted">{money(p.amount)}</p></div></li>)}</ol>
            {products?.bestSellers.length === 0 && <p className="text-sm text-muted">No sales yet.</p>}
          </Panel>
          <Panel title="Sales by category">
            <ul className="space-y-3.5">{products?.byCategory.map((c) => <li key={c._id} title={`${plural(c.units, 'unit')} sold`} className="text-sm"><div className="mb-1 flex justify-between gap-4"><span>{c._id}</span><span className="whitespace-nowrap font-semibold tabular-nums">{money(c.amount)}</span></div><div className="h-2"><div className="h-full min-w-0.5 rounded-r bg-royal" style={{ width: `${(c.amount / topAmount) * 100}%` }} /></div></li>)}</ul>
            {products?.byCategory.length === 0 && <p className="text-sm text-muted">No sales yet.</p>}
          </Panel>
          <div className="space-y-6">
            <Panel title="Inventory alerts" action={<LinkAll to="/admin/inventory?status=low_stock" />}>
              {o.inventoryAlerts.length ? <ul className="space-y-3">{o.inventoryAlerts.map((p) => <li key={p._id} className="flex items-center gap-3 text-sm"><Thumb src={p.images[0]?.url} /><div className="min-w-0 flex-1"><p className="truncate font-medium">{p.name}</p><p className="text-xs text-muted">{p.sku}</p></div><span className={cn('whitespace-nowrap font-semibold', p.stock ? 'text-amber-700' : 'text-danger')}>{p.stock ? `${p.stock} left` : 'Out of stock'}</span></li>)}</ul> : <p className="text-sm text-muted">Every product has enough stock.</p>}
            </Panel>
            <Panel title="New customers" action={<LinkAll to="/admin/customers" />}>
              {o.recentCustomers.length ? <ul className="space-y-3">{o.recentCustomers.map((c) => <li key={c._id} className="flex items-center justify-between gap-3 text-sm"><Link to={`/admin/customers/${c._id}`} className="min-w-0 hover:text-royal"><p className="truncate font-medium">{c.name}</p><p className="truncate text-xs text-muted">{c.email}</p></Link><span className="whitespace-nowrap text-xs text-muted">{date(c.createdAt)}</span></li>)}</ul> : <p className="text-sm text-muted">No registrations yet.</p>}
            </Panel>
          </div>
        </div>
      </div>
    </>
  );
}
