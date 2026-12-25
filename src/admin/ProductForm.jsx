import { ListPlus, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Checkbox, ErrorState, Field, FormError, IconButton, Loading } from '../components/ui';
import { useToast } from '../context/ToastContext';
import useFetch from '../hooks/useFetch';
import api, { uploadImages } from '../services/api';
import { CONDITION_LABELS, getCurrency, toMajor, toMinor } from '../utils/format';
import { applyServerErrors, required } from '../utils/forms';
import { ImagePicker, PageHeader, Panel } from './components/shared';

const EMPTY = { name: '', shortDescription: '', description: '', sku: '', modelNumber: '', brand: '', category: '', price: '', discountPrice: '', stock: 0, lowStockThreshold: 5, condition: 'new', warranty: '', deliveryInfo: '', specifications: [], isFeatured: false, isActive: true };

function Form({ product, categories, brands }) {
  const toast = useToast();
  const navigate = useNavigate();
  const [images, setImages] = useState(product?.images ?? []);
  const [imageError, setImageError] = useState('');
  const [failure, setFailure] = useState('');
  const { register, control, handleSubmit, setError, getValues, watch, formState: { errors, isSubmitting, dirtyFields } } = useForm({
    defaultValues: product ? { ...EMPTY, ...product, price: toMajor(product.price), discountPrice: toMajor(product.discountPrice) } : EMPTY,
  });
  const specs = useFieldArray({ control, name: 'specifications' });
  const template = categories.find((c) => c._id === watch('category'))?.specTemplate ?? [];
  const missing = template.filter((label) => !watch('specifications').some((s) => s.label === label));
  const currency = getCurrency();

  const save = async (v) => {
    setFailure('');
    if (!images.length) { setImageError('Add at least one image.'); return; }
    try {
      const urls = await uploadImages(images);
      const stored = urls.map((url, i) => ({ url, alt: images[i].alt ?? v.name }));
      setImages(stored);
      const body = {
        ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, v[k]])), images: stored, price: toMinor(v.price), discountPrice: toMinor(v.discountPrice),
        lowStockThreshold: Number(v.lowStockThreshold), stock: !product || dirtyFields.stock ? Number(v.stock) : undefined,
        specifications: v.specifications.filter((s) => s.label.trim() && s.value.trim()).map(({ label, value }) => ({ label, value })),
      };
      await (product ? api.put(`/products/${product._id}`, body) : api.post('/products', body));
      toast.success(product ? 'Product saved.' : 'Product added.');
      navigate('/admin/products');
    } catch (e) { setFailure(applyServerErrors(e, setError)); }
  };
  const whole = (label) => ({ ...required(label), min: { value: 0, message: `${label} cannot be negative.` }, validate: (n) => Number.isInteger(Number(n)) || 'Enter a whole number.' });
  const actions = <><Button variant="secondary" to="/admin/products">Cancel</Button><Button type="submit" loading={isSubmitting}>{product ? 'Save changes' : 'Add product'}</Button></>;
  return (
    <form noValidate onSubmit={handleSubmit(save, () => { if (!images.length) setImageError('Add at least one image.'); setFailure('Some fields need your attention.'); })}>
      <PageHeader title={product ? 'Edit product' : 'Add product'} back={['/admin/products', 'Products']}>{actions}</PageHeader>
      <div className="mb-6 empty:hidden"><FormError>{failure}</FormError></div>
      <div className="grid items-start gap-6 xl:grid-cols-[1.7fr_1fr]">
        <div className="space-y-6">
          <Panel title="Details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Product name" required className="sm:col-span-2" error={errors.name} {...register('name', required('Product name'))} />
              <Field label="Model number" error={errors.modelNumber} {...register('modelNumber')} />
              <Field label="SKU" required hint="Your own unique code for this product." error={errors.sku} {...register('sku', required('SKU'))} />
              <Field label="Short description" as="textarea" rows={2} maxLength={300} className="sm:col-span-2" error={errors.shortDescription} {...register('shortDescription')} />
              <Field label="Description" as="textarea" rows={7} className="sm:col-span-2" error={errors.description} {...register('description')} />
            </div>
          </Panel>
          <Panel title="Images"><ImagePicker multiple max={8} value={images} onChange={(v) => { setImages(v); setImageError(''); }} error={imageError} /></Panel>
          <Panel title="Technical specifications" action={missing.length > 0 && <Button size="sm" variant="secondary" onClick={() => specs.append(missing.map((label) => ({ label, value: '' })), { shouldFocus: false })}><ListPlus className="size-4" />Add category fields</Button>}>
            <div className="space-y-2.5">
              {specs.fields.map((f, i) => <div key={f.id} className="flex items-start gap-2"><input aria-label={`Specification ${i + 1} name`} placeholder="Name" className="field w-2/5" {...register(`specifications.${i}.label`)} /><input aria-label={`Specification ${i + 1} value`} placeholder="Value" className="field flex-1" {...register(`specifications.${i}.value`)} /><IconButton label="Remove specification" className="mt-0.5 hover:text-danger!" onClick={() => specs.remove(i)}><Trash2 className="size-4" /></IconButton></div>)}
              {!specs.fields.length && <p className="text-sm text-muted">Add printing speed, paper size, connectivity and other facts buyers compare. Rows without a value are not saved.</p>}
              <Button size="sm" variant="ghost" className="text-royal!" onClick={() => specs.append({ label: '', value: '' })}><Plus className="size-4" />Add row</Button>
            </div>
          </Panel>
          <Panel title="Warranty and delivery"><div className="grid gap-4"><Field label="Warranty" placeholder="1 year or 100,000 pages" error={errors.warranty} {...register('warranty')} /><Field label="Delivery information" as="textarea" rows={2} error={errors.deliveryInfo} {...register('deliveryInfo')} /></div></Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Visibility"><div className="space-y-3"><Checkbox label="Active" hint="Customers can see and buy it." {...register('isActive')} /><Checkbox label="Featured" hint="Shown under Featured Products on the homepage." {...register('isFeatured')} /></div></Panel>
          <Panel title="Organization"><div className="grid gap-4">
            <Field label="Category" as="select" required options={[['', 'Choose a category'], ...categories.map((c) => [c._id, c.name])]} error={errors.category} {...register('category', { required: 'Choose a category.' })} />
            <Field label="Brand" as="select" required options={[['', 'Choose a brand'], ...brands.map((b) => [b._id, b.name])]} error={errors.brand} {...register('brand', { required: 'Choose a brand.' })} />
            <Field label="Condition" as="select" required options={Object.entries(CONDITION_LABELS)} error={errors.condition} {...register('condition')} />
          </div></Panel>
          <Panel title="Pricing"><div className="grid gap-4">
            <Field label={`Price (${currency})`} type="number" step="0.01" min="0" required error={errors.price} {...register('price', { ...required('Price'), validate: (v) => Number(v) > 0 || 'Enter a price above zero.' })} />
            <Field label={`Discounted price (${currency})`} type="number" step="0.01" min="0" hint="Leave empty for no discount." error={errors.discountPrice} {...register('discountPrice', { validate: (v) => v === '' || v === null || (Number(v) > 0 && Number(v) < Number(getValues('price'))) || 'Must be lower than the price.' })} />
          </div></Panel>
          <Panel title="Inventory"><div className="grid gap-4">
            <Field label="Stock quantity" type="number" min="0" required hint={product && 'Changes are recorded in the inventory history.'} error={errors.stock} {...register('stock', whole('Stock'))} />
            <Field label="Low stock alert at" type="number" min="0" required error={errors.lowStockThreshold} {...register('lowStockThreshold', whole('Alert level'))} />
          </div></Panel>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3">{actions}</div>
    </form>
  );
}

export default function ProductForm() {
  const { id } = useParams();
  const product = useFetch(id ? `/admin/products/${id}` : null);
  const categories = useFetch('/admin/categories');
  const brands = useFetch('/admin/brands');
  const error = product.error ?? categories.error ?? brands.error;
  if (error) return <ErrorState error={error} className="card" />;
  if ((id && !product.data) || !categories.data || !brands.data) return <Loading className="py-40" />;
  return <Form key={id ?? 'new'} product={product.data?.product} categories={categories.data.items} brands={brands.data.items} />;
}
