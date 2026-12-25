import { Building2, Pencil, Phone, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import supplies from '../../assets/supplies-scene.webp';
import { AccountHeading, EmptyPanel } from '../../components/account';
import { ProductGrid, ProductGridSkeleton } from '../../components/ProductCard';
import { Badge, Button, Checkbox, ConfirmDialog, ErrorState, Field, FormError, IconButton, Modal, Skeleton } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useWishlist } from '../../context/WishlistContext';
import useFetch from '../../hooks/useFetch';
import usePageTitle from '../../hooks/usePageTitle';
import api from '../../services/api';
import { cn, plural } from '../../utils/format';
import { applyServerErrors, phoneRules, required } from '../../utils/forms';

function Suggestions() {
  const { data } = useFetch('/products', { sort: 'popular', limit: 3, availability: 'in_stock' });
  if (!data?.items.length) return null;
  return <section className="mt-12"><h2 className="mb-5 text-xl font-bold">Popular in the shop</h2><ProductGrid products={data.items} className="xl:grid-cols-3" /></section>;
}

export function Wishlist() {
  usePageTitle('Wishlist');
  const { items, loading } = useWishlist();
  return (
    <>
      <AccountHeading title="Wishlist" text={items.length ? `${plural(items.length, 'saved product')}` : 'Products you save for later.'}>{items.length > 0 && <Button to="/shop" variant="secondary" size="sm">Add more</Button>}</AccountHeading>
      {loading ? <ProductGridSkeleton count={3} className="xl:grid-cols-3" /> : items.length ? <ProductGrid products={items} className="xl:grid-cols-3" />
        : <><EmptyPanel image={supplies} imageClass="object-[100%_60%]" title="Nothing saved yet" text="Tap the heart on any product to keep it here and compare later."><Button to="/shop">Browse products</Button></EmptyPanel><Suggestions /></>}
    </>
  );
}

function AddressForm({ address, onSaved }) {
  const { user } = useAuth();
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ defaultValues: address ?? { label: 'Office', fullName: user.name, phone: user.phone ?? '', address: '', city: '', postalCode: '', isDefault: false } });
  return (
    <form noValidate className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(async (v) => {
      setFailure('');
      try { onSaved((await (address ? api.put(`/account/addresses/${address._id}`, v) : api.post('/account/addresses', v))).data); } catch (e) { setFailure(applyServerErrors(e, setError)); }
    })}>
      <Field label="Label" placeholder="Office, Warehouse" error={errors.label} {...register('label')} />
      <Field label="Recipient" required autoComplete="name" error={errors.fullName} {...register('fullName', required('Name'))} />
      <Field label="Phone number" type="tel" required autoComplete="tel" className="sm:col-span-2" error={errors.phone} {...register('phone', phoneRules)} />
      <Field label="Complete address" as="textarea" rows={2} required className="sm:col-span-2" error={errors.address} {...register('address', required('Address'))} />
      <Field label="City" required error={errors.city} {...register('city', required('City'))} />
      <Field label="Postal code" required error={errors.postalCode} {...register('postalCode', required('Postal code'))} />
      <Checkbox label="Use as my default address" className="sm:col-span-2" {...register('isDefault')} />
      <div className="space-y-4 sm:col-span-2"><FormError>{failure}</FormError><Button type="submit" loading={isSubmitting}>Save address</Button></div>
    </form>
  );
}

const TILE = 'flex min-h-56 flex-col rounded-2xl';

export function Addresses() {
  usePageTitle('Addresses');
  const toast = useToast();
  const { data, error, reload, setData } = useFetch('/account/addresses');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const makeDefault = async (address) => {
    try { setData((await api.put(`/account/addresses/${address._id}`, { ...address, isDefault: true })).data); toast.success('Default address changed.'); } catch (e) { toast.error(e.message); }
  };
  if (error) return <ErrorState error={error} onRetry={reload} className="card" />;
  return (
    <>
      <AccountHeading title="Addresses" text="Pick one at checkout instead of typing it again." />
      {!data ? <div role="status" aria-label="Loading addresses" className="grid gap-4 md:grid-cols-2"><Skeleton className="h-56 rounded-2xl" /><Skeleton className="h-56 rounded-2xl" /></div> : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.items.map((a) => (
            <li key={a._id} className={cn(TILE, 'border bg-white p-5 shadow-card sm:p-6', a.isDefault ? 'border-royal ring-1 ring-royal' : 'border-line')}>
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-royal"><Building2 className="size-5" aria-hidden="true" /></span>
                <h2 className="min-w-0 flex-1 truncate font-bold">{a.label || 'Address'}</h2>
                {a.isDefault && <Badge tone="blue">Default</Badge>}
              </div>
              <div className="mt-4 flex-1 text-sm"><p className="font-semibold">{a.fullName}</p><p className="mt-1 break-words leading-relaxed text-slate-600">{a.address}<br />{a.city} {a.postalCode}</p><p className="mt-2 flex items-center gap-2 text-slate-600"><Phone className="size-3.5" aria-hidden="true" />{a.phone}</p></div>
              <div className="mt-4 flex items-center gap-1 border-t border-line pt-3">
                {!a.isDefault && <button type="button" onClick={() => makeDefault(a)} className="rounded-lg py-2 text-sm font-semibold text-royal hover:underline">Make default</button>}
                <IconButton label={`Edit ${a.label || 'address'}`} className="ml-auto" onClick={() => setEditing(a)}><Pencil className="size-4" /></IconButton>
                <IconButton label={`Delete ${a.label || 'address'}`} className="hover:text-danger!" onClick={() => setDeleting(a)}><Trash2 className="size-4" /></IconButton>
              </div>
            </li>
          ))}
          <li className={cn(!data.items.length && 'md:col-span-2')}>
            <button type="button" onClick={() => setEditing({})} className={cn(TILE, 'size-full items-center justify-center gap-3 border-2 border-dashed border-slate-300 bg-white/60 p-6 text-center transition-colors hover:border-royal hover:bg-blue-50')}>
              <span className="grid size-12 place-items-center rounded-full bg-royal text-white"><Plus className="size-6" aria-hidden="true" /></span>
              <span className="font-bold">{data.items.length ? 'Add another address' : 'Add your first address'}</span>
              <span className="max-w-xs text-sm text-muted">Office, warehouse or any place we should deliver to.</span>
            </button>
          </li>
        </ul>
      )}
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?._id ? 'Edit address' : 'Add address'}>{editing && <AddressForm address={editing._id ? editing : null} onSaved={(d) => { setData(d); setEditing(null); toast.success('Address saved.'); }} />}</Modal>
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete this address?" action={async () => { setData((await api.delete(`/account/addresses/${deleting._id}`)).data); }}><p>{deleting?.address}, {deleting?.city}</p></ConfirmDialog>
    </>
  );
}
