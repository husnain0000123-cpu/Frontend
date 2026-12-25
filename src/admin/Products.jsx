import { Package, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, ConfirmDialog, IconButton, Switch } from '../components/ui';
import { useToast } from '../context/ToastContext';
import useFetch from '../hooks/useFetch';
import api from '../services/api';
import { CONDITION_LABELS, money } from '../utils/format';
import { ListPanel, PageHeader, Thumb, useList } from './components/shared';

export default function Products() {
  const list = useList('/admin/products', ['category', 'brand', 'status']);
  const categories = useFetch('/admin/categories').data?.items ?? [];
  const brands = useFetch('/admin/brands').data?.items ?? [];
  const toast = useToast();
  const [deleting, setDeleting] = useState(null);
  const setActive = async (product, isActive) => {
    try { await api.patch(`/admin/products/${product._id}/status`, { isActive }); toast.success(isActive ? 'Product is visible in the store.' : 'Product is hidden from the store.'); list.reload(); } catch (e) { toast.error(e.message); }
  };
  const options = (items) => items.map((i) => [i._id, i.name]);
  return (
    <>
      <PageHeader title="Products"><Button to="/admin/products/new"><Plus className="size-4" />Add product</Button></PageHeader>
      <ListPanel list={list} noun="product" placeholder="Search name, model or SKU" empty={{ icon: Package, title: 'No products yet', text: 'Add your first product to open the store.' }}
        filters={[['category', 'All categories', options(categories)], ['brand', 'All brands', options(brands)], ['status', 'Any status', [['active', 'Active'], ['inactive', 'Inactive'], ['featured', 'Featured'], ['low_stock', 'Low stock'], ['out_of_stock', 'Out of stock']]]]}
        columns={[
          ['Product', (p) => <div className="flex min-w-64 items-center gap-3"><Thumb src={p.images[0]?.url} /><div className="min-w-0"><Link to={`/admin/products/${p._id}`} className="line-clamp-2 font-semibold hover:text-royal">{p.name}{p.isFeatured && <Star className="ml-1.5 inline size-3.5 fill-gold text-gold" aria-label="Featured" />}</Link><p className="text-xs text-muted">{p.sku}</p></div></div>],
          ['Category', (p) => <div className="min-w-32"><p>{p.category?.name}</p><p className="text-xs text-muted">{p.brand?.name}</p></div>],
          ['Condition', (p) => <Badge tone={p.condition === 'new' ? 'blue' : 'neutral'}>{CONDITION_LABELS[p.condition]}</Badge>],
          ['Price', (p) => <><p className="font-semibold">{money(p.effectivePrice)}</p>{p.discountPrice && <s className="text-xs text-muted">{money(p.price)}</s>}</>, 'whitespace-nowrap text-right tabular-nums'],
          ['Stock', (p) => <Badge tone={p.stock === 0 ? 'red' : p.stock <= p.lowStockThreshold ? 'amber' : 'green'}>{p.stock}</Badge>, 'text-right'],
          ['Active', (p) => <Switch checked={p.isActive} label={`${p.isActive ? 'Hide' : 'Show'} ${p.name}`} onChange={(v) => setActive(p, v)} />],
          ['', (p) => <div className="flex justify-end"><Link to={`/admin/products/${p._id}`} aria-label={`Edit ${p.name}`} title="Edit" className="grid size-9 place-items-center rounded-lg text-muted hover:bg-slate-100 hover:text-royal!"><Pencil className="size-4" /></Link><IconButton label={`Delete ${p.name}`} className="hover:text-danger!" onClick={() => setDeleting(p)}><Trash2 className="size-4" /></IconButton></div>],
        ]} />
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete this product?" confirmLabel="Delete product" action={async () => { await api.delete(`/products/${deleting._id}`); toast.success('Product deleted.'); list.reload(); }}>
        <p><strong>{deleting?.name}</strong> will be removed from the store together with its reviews. This cannot be undone. Past orders keep their details.</p><p>To take it off sale for a while, switch it to inactive instead.</p>
      </ConfirmDialog>
    </>
  );
}
