import { Boxes, History } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { Badge, Button, Field, FormError, Modal } from '../components/ui';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { cn, dateTime, number, plural } from '../utils/format';
import { applyServerErrors, required } from '../utils/forms';
import { ListPanel, PageHeader, Thumb, useList } from './components/shared';

const TYPES = { initial: 'Opening stock', sale: 'Sale', cancellation: 'Order cancelled', adjustment: 'Adjustment' };

function AdjustForm({ product, onSaved }) {
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, setError, watch, formState: { errors, isSubmitting } } = useForm({ defaultValues: { mode: 'adjust', quantity: '', reason: '' } });
  const [mode, quantity] = watch(['mode', 'quantity']);
  const result = quantity === '' ? null : mode === 'set' ? Number(quantity) : product.stock + Number(quantity);
  return (
    <form noValidate className="space-y-4" onSubmit={handleSubmit(async (v) => {
      setFailure('');
      try { await api.put(`/admin/inventory/${product._id}`, { ...v, quantity: Number(v.quantity) }); onSaved(); } catch (e) { setFailure(applyServerErrors(e, setError)); }
    })}>
      <p className="text-sm"><strong>{product.name}</strong><br /><span className="text-muted">Current stock: {product.stock}</span></p>
      <Field label="Change" as="select" options={[['adjust', 'Add or remove units'], ['set', 'Set the counted total']]} {...register('mode')} />
      <Field label={mode === 'adjust' ? 'Units (use a minus sign to remove)' : 'Counted total'} type="number" required hint={result !== null && Number.isFinite(result) ? `New stock: ${result}` : undefined} error={errors.quantity} {...register('quantity', { ...required('Quantity'), validate: (v) => !Number.isInteger(Number(v)) ? 'Enter a whole number.' : (mode === 'set' ? Number(v) : product.stock + Number(v)) >= 0 || 'Stock cannot go below zero.' })} />
      <Field label="Reason" required placeholder="New delivery, damaged unit, stock count" error={errors.reason} {...register('reason', required('Reason'))} />
      <FormError>{failure}</FormError><Button type="submit" loading={isSubmitting}>Update stock</Button>
    </form>
  );
}

function Stock() {
  const list = useList('/admin/inventory', ['status']);
  const toast = useToast();
  const [adjusting, setAdjusting] = useState(null);
  return (
    <>
      {list.data && <p className="mb-4 text-sm text-muted">{plural(list.data.lowStock, 'product')} low on stock, {number(list.data.outOfStock)} out of stock.</p>}
      <ListPanel list={list} noun="product" placeholder="Search name, model or SKU" filters={[['status', 'All stock levels', [['in_stock', 'In stock'], ['low_stock', 'Low stock'], ['out_of_stock', 'Out of stock']]]]} empty={{ icon: Boxes, title: 'No products yet', text: 'Stock levels appear once you add products.' }} columns={[
        ['Product', (p) => <div className="flex min-w-60 items-center gap-3"><Thumb src={p.images[0]?.url} /><div><Link to={`/admin/products/${p._id}`} className="line-clamp-2 font-semibold hover:text-royal">{p.name}</Link><p className="text-xs text-muted">{p.sku}</p></div></div>],
        ['In stock', (p) => <span className="text-base font-bold">{number(p.stock)}</span>, 'text-right tabular-nums'], ['Alert at', (p) => number(p.lowStockThreshold), 'text-right tabular-nums text-muted'], ['Sold', (p) => number(p.soldCount), 'text-right tabular-nums text-muted'],
        ['Level', (p) => p.stock === 0 ? <Badge tone="red">Out of stock</Badge> : p.stock <= p.lowStockThreshold ? <Badge tone="amber">Low</Badge> : <Badge tone="green">Good</Badge>],
        ['', (p) => <div className="flex justify-end gap-2"><Button size="sm" variant="ghost" to={`/admin/inventory?view=history&product=${p._id}`}>History</Button><Button size="sm" variant="secondary" onClick={() => setAdjusting(p)}>Adjust</Button></div>],
      ]} />
      <Modal open={Boolean(adjusting)} onClose={() => setAdjusting(null)} title="Adjust stock">{adjusting && <AdjustForm product={adjusting} onSaved={() => { setAdjusting(null); toast.success('Stock updated.'); list.reload(); }} />}</Modal>
    </>
  );
}

function Movements() {
  const list = useList('/admin/inventory/logs', ['type', 'product']);
  return (
    <ListPanel list={list} searchable={false} noun="movement" filters={[['type', 'All movements', Object.entries(TYPES)]]} empty={{ icon: History, title: 'No stock movements yet', text: 'Sales, cancellations and adjustments are recorded here.' }} columns={[
      ['Date', (l) => dateTime(l.createdAt), 'whitespace-nowrap text-muted'], ['Product', (l) => <span className="block min-w-52 font-medium">{l.productName}</span>], ['Type', (l) => <Badge tone={{ sale: 'blue', cancellation: 'amber' }[l.type]}>{TYPES[l.type]}</Badge>],
      ['Change', (l) => <span className={cn('font-bold', l.change > 0 ? 'text-green-700' : 'text-danger')}>{l.change > 0 ? '+' : '−'}{Math.abs(l.change)}</span>, 'text-right tabular-nums'], ['Stock', (l) => `${l.previousStock} → ${l.newStock}`, 'whitespace-nowrap tabular-nums text-muted'],
      ['Details', (l) => <div className="min-w-44">{l.order ? <Link to={`/admin/orders/${l.order._id}`} className="text-royal hover:underline">{l.reason}</Link> : l.reason}{l.user && <p className="text-xs text-muted">{l.user.name}</p>}</div>],
    ]}>
      {list.filters.product && <Button size="sm" variant="secondary" onClick={() => list.setFilter('product', '')}>Show all products</Button>}
    </ListPanel>
  );
}

export default function Inventory() {
  const [params] = useSearchParams();
  const history = params.get('view') === 'history';
  return (
    <>
      <PageHeader title="Inventory" />
      <div className="mb-5 inline-flex rounded-lg border border-line bg-white p-1">{[[false, 'Stock levels', '/admin/inventory'], [true, 'History', '/admin/inventory?view=history']].map(([value, label, to]) => <Link key={label} to={to} aria-current={history === value ? 'page' : undefined} className={cn('rounded-md px-4 py-2 text-sm font-semibold', history === value ? 'bg-royal text-white' : 'text-muted hover:text-ink')}>{label}</Link>)}</div>
      {history ? <Movements /> : <Stock />}
    </>
  );
}
