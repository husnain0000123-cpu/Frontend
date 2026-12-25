import { FolderTree, Pencil, Plus, Tag, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Badge, Button, Checkbox, ConfirmDialog, Field, FormError, IconButton, Modal } from '../components/ui';
import { useToast } from '../context/ToastContext';
import useFetch from '../hooks/useFetch';
import api, { uploadImages } from '../services/api';
import { GROUP_LABELS, plural } from '../utils/format';
import { applyServerErrors, required } from '../utils/forms';
import { ImagePicker, ListPanel, PageHeader, Thumb } from './components/shared';

const useSimpleList = (url) => ({ ...useFetch(url), search: '', filters: {} });

function CategoryForm({ category, nextOrder, onSaved }) {
  const [images, setImages] = useState(category?.image ? [{ url: category.image }] : []);
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ defaultValues: { name: category?.name ?? '', description: category?.description ?? '', group: category?.group ?? 'photocopiers', specTemplate: category?.specTemplate.join('\n') ?? '', displayOrder: category?.displayOrder ?? nextOrder, isActive: category?.isActive ?? true } });
  return (
    <form noValidate className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(async (v) => {
      setFailure('');
      try {
        const [image = ''] = await uploadImages(images);
        const body = { ...v, image, displayOrder: Number(v.displayOrder), specTemplate: v.specTemplate.split('\n').map((s) => s.trim()).filter(Boolean) };
        await (category ? api.put(`/categories/${category._id}`, body) : api.post('/categories', body));
        onSaved();
      } catch (e) { setFailure(applyServerErrors(e, setError)); }
    })}>
      <Field label="Name" required className="sm:col-span-2" error={errors.name} {...register('name', required('Name'))} />
      <Field label="Description" as="textarea" rows={2} className="sm:col-span-2" error={errors.description} {...register('description')} />
      <Field label="Menu section" as="select" options={Object.entries(GROUP_LABELS)} hint="Where it appears in the main navigation." error={errors.group} {...register('group')} />
      <Field label="Display order" type="number" min="0" hint="Lower numbers come first." error={errors.displayOrder} {...register('displayOrder', { min: { value: 0, message: 'Use zero or more.' } })} />
      <Field label="Image"><ImagePicker value={images} onChange={setImages} /></Field>
      <Field label="Specification fields" as="textarea" rows={7} hint="One per line. Offered when adding products." error={errors.specTemplate} {...register('specTemplate')} />
      <Checkbox label="Active" hint="Inactive categories are hidden. Their products can still be found in the shop." className="sm:col-span-2" {...register('isActive')} />
      <div className="space-y-4 sm:col-span-2"><FormError>{failure}</FormError><Button type="submit" loading={isSubmitting}>Save category</Button></div>
    </form>
  );
}

export function Categories() {
  const list = useSimpleList('/admin/categories');
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [target, setTarget] = useState('');
  const others = list.data?.items.filter((c) => c._id !== deleting?._id) ?? [];
  return (
    <>
      <PageHeader title="Categories"><Button onClick={() => setEditing({})}><Plus className="size-4" />Add category</Button></PageHeader>
      <ListPanel list={list} searchable={false} noun="category" nouns="categories" empty={{ icon: FolderTree, title: 'No categories yet', text: 'Categories organize the store and its navigation.' }} columns={[
        ['Category', (c) => <div className="flex min-w-64 items-center gap-3"><Thumb src={c.image} /><div><p className="font-semibold">{c.name}</p><p className="line-clamp-1 text-xs text-muted">{c.description}</p></div></div>],
        ['Menu section', (c) => <span className="whitespace-nowrap">{GROUP_LABELS[c.group]}</span>], ['Products', (c) => c.productCount, 'text-right tabular-nums'], ['Order', (c) => c.displayOrder, 'text-right tabular-nums'],
        ['Status', (c) => <Badge tone={c.isActive ? 'green' : 'neutral'}>{c.isActive ? 'Active' : 'Inactive'}</Badge>],
        ['', (c) => <div className="flex justify-end"><IconButton label={`Edit ${c.name}`} onClick={() => setEditing(c)}><Pencil className="size-4" /></IconButton><IconButton label={`Delete ${c.name}`} className="hover:text-danger!" onClick={() => { setTarget(''); setDeleting(c); }}><Trash2 className="size-4" /></IconButton></div>],
      ]} />
      <Modal wide open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?._id ? 'Edit category' : 'Add category'}>{editing && <CategoryForm category={editing._id ? editing : null} nextOrder={(list.data?.items.length ?? 0) + 1} onSaved={() => { setEditing(null); toast.success('Category saved.'); list.reload(); }} />}</Modal>
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title={`Delete ${deleting?.name}?`} confirmLabel="Delete category" action={async () => {
        if (deleting.productCount && !target) throw new Error('Choose where to move the products first.');
        await api.delete(`/categories/${deleting._id}`, { params: { reassignTo: target || undefined } });
        toast.success('Category deleted.');
        list.reload();
      }}>
        {deleting?.productCount > 0 ? <><p>This category contains {plural(deleting.productCount, 'product')}. Choose the category they should move to.</p><Field label="Move products to" as="select" value={target} onChange={(e) => setTarget(e.target.value)} options={[['', 'Choose a category'], ...others.map((c) => [c._id, c.name])]} /></> : <p>This cannot be undone.</p>}
      </ConfirmDialog>
    </>
  );
}

function BrandForm({ brand, onSaved }) {
  const [images, setImages] = useState(brand?.logo ? [{ url: brand.logo }] : []);
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ defaultValues: { name: brand?.name ?? '', description: brand?.description ?? '', isActive: brand?.isActive ?? true } });
  return (
    <form noValidate className="space-y-4" onSubmit={handleSubmit(async (v) => {
      setFailure('');
      try {
        const [logo = ''] = await uploadImages(images);
        await (brand ? api.put(`/brands/${brand._id}`, { ...v, logo }) : api.post('/brands', { ...v, logo }));
        onSaved();
      } catch (e) { setFailure(applyServerErrors(e, setError)); }
    })}>
      <Field label="Name" required error={errors.name} {...register('name', required('Name'))} />
      <Field label="Description" as="textarea" rows={2} error={errors.description} {...register('description')} />
      <Field label="Logo"><ImagePicker value={images} onChange={setImages} /></Field>
      <Checkbox label="Active" hint="Inactive brands are left out of the shop filters." {...register('isActive')} />
      <FormError>{failure}</FormError><Button type="submit" loading={isSubmitting}>Save brand</Button>
    </form>
  );
}

export function Brands() {
  const list = useSimpleList('/admin/brands');
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  return (
    <>
      <PageHeader title="Brands"><Button onClick={() => setEditing({})}><Plus className="size-4" />Add brand</Button></PageHeader>
      <ListPanel list={list} searchable={false} noun="brand" empty={{ icon: Tag, title: 'No brands yet', text: 'Add the manufacturers you sell.' }} columns={[
        ['Brand', (b) => <div className="flex min-w-48 items-center gap-3">{b.logo ? <Thumb src={b.logo} /> : <span className="grid size-12 place-items-center rounded-lg bg-slate-100 font-bold text-muted">{b.name[0]}</span>}<p className="font-semibold">{b.name}</p></div>],
        ['Products', (b) => b.productCount, 'text-right tabular-nums'], ['Status', (b) => <Badge tone={b.isActive ? 'green' : 'neutral'}>{b.isActive ? 'Active' : 'Inactive'}</Badge>],
        ['', (b) => <div className="flex justify-end"><IconButton label={`Edit ${b.name}`} onClick={() => setEditing(b)}><Pencil className="size-4" /></IconButton><IconButton label={`Delete ${b.name}`} className="hover:text-danger!" onClick={() => setDeleting(b)}><Trash2 className="size-4" /></IconButton></div>],
      ]} />
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?._id ? 'Edit brand' : 'Add brand'}>{editing && <BrandForm brand={editing._id ? editing : null} onSaved={() => { setEditing(null); toast.success('Brand saved.'); list.reload(); }} />}</Modal>
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title={`Delete ${deleting?.name}?`} confirmLabel="Delete brand" action={async () => { await api.delete(`/brands/${deleting._id}`); toast.success('Brand deleted.'); list.reload(); }}><p>{deleting?.productCount ? `${plural(deleting.productCount, 'product')} still use this brand, so it cannot be deleted yet.` : 'This cannot be undone.'}</p></ConfirmDialog>
    </>
  );
}
