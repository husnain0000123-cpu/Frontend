import { Eye, Image, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Badge, Button, Checkbox, ConfirmDialog, EmptyState, ErrorState, Field, FormError, IconButton, Loading, Modal, Picture, Switch } from '../components/ui';
import { useToast } from '../context/ToastContext';
import useFetch from '../hooks/useFetch';
import { PromoBanner } from '../pages/Home';
import api, { uploadImages } from '../services/api';
import { dateTime } from '../utils/format';
import { applyServerErrors, required } from '../utils/forms';
import { ImagePicker, PageHeader } from './components/shared';

const PLACEMENTS = { hero: 'Hero (top of homepage)', promo: 'Promotion (homepage grid)' };
const status = (b) => (!b.isActive ? ['neutral', 'Inactive'] : b.startDate && new Date(b.startDate) > new Date() ? ['blue', 'Scheduled'] : b.endDate && new Date(b.endDate) <= new Date() ? ['red', 'Expired'] : ['green', 'Live']);
/** datetime-local inputs work in local time without a zone. */
const toInput = (value) => (value ? new Date(new Date(value).getTime() - new Date(value).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');
const fromInput = (value) => (value ? new Date(value).toISOString() : null);

function BannerForm({ banner, nextOrder, onSaved }) {
  const [images, setImages] = useState(banner?.image ? [{ url: banner.image }] : []);
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, setError, getValues, watch, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { placement: 'promo', title: '', subtitle: '', description: '', buttonText: '', buttonLink: '', secondaryButtonText: '', secondaryButtonLink: '', displayOrder: nextOrder, isActive: true, ...banner, startDate: toInput(banner?.startDate), endDate: toInput(banner?.endDate) },
  });
  const link = (textField) => ({ validate: (v) => (!getValues(textField) || v ? !v || /^(\/(?![/\\])|https:\/\/)/.test(v) || 'Use a path such as /shop or an https:// address.' : 'Set where the button goes.') });
  const submit = handleSubmit(async (v) => {
    setFailure('');
    if (!images.length) { setFailure('Upload a banner image.'); return; }
    try {
      const [image] = await uploadImages(images);
      const body = { ...v, image, displayOrder: Number(v.displayOrder), startDate: fromInput(v.startDate), endDate: fromInput(v.endDate) };
      await (banner ? api.put(`/banners/${banner._id}`, body) : api.post('/banners', body));
      onSaved();
    } catch (e) { setFailure(applyServerErrors(e, setError)); }
  });
  return (
    <form noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><p className="mb-1.5 text-sm font-medium">Preview</p><PromoBanner banner={{ ...watch(), image: images[0]?.url }} large={watch('placement') === 'hero'} /></div>
      <Field label="Image" required className="sm:col-span-2" hint="A wide image with the subject on the right works best. Text sits on the left."><ImagePicker wide value={images} onChange={setImages} /></Field>
      <Field label="Title" required className="sm:col-span-2" error={errors.title} {...register('title', required('Title'))} />
      <Field label="Subtitle" hint="Short label above the title." maxLength={80} error={errors.subtitle} {...register('subtitle')} />
      <Field label="Placement" as="select" options={Object.entries(PLACEMENTS)} {...register('placement')} />
      <Field label="Description" as="textarea" rows={2} maxLength={300} className="sm:col-span-2" error={errors.description} {...register('description')} />
      <Field label="Button text" error={errors.buttonText} {...register('buttonText')} />
      <Field label="Button link" placeholder="/shop?group=printers" error={errors.buttonLink} {...register('buttonLink', link('buttonText'))} />
      {watch('placement') === 'hero' && <><Field label="Second button text" error={errors.secondaryButtonText} {...register('secondaryButtonText')} /><Field label="Second button link" error={errors.secondaryButtonLink} {...register('secondaryButtonLink', link('secondaryButtonText'))} /></>}
      <Field label="Starts" type="datetime-local" hint="Leave empty to start now." error={errors.startDate} {...register('startDate')} />
      <Field label="Expires" type="datetime-local" hint="Leave empty to keep it running." error={errors.endDate} {...register('endDate', { validate: (v) => !v || !getValues('startDate') || v > getValues('startDate') || 'Must be after the start.' })} />
      <Field label="Priority" type="number" min="0" hint="Lower numbers come first." error={errors.displayOrder} {...register('displayOrder', { min: { value: 0, message: 'Use zero or more.' } })} />
      <Checkbox label="Active" className="self-center" {...register('isActive')} />
      <div className="space-y-4 sm:col-span-2"><FormError>{failure}</FormError><Button type="submit" loading={isSubmitting}>Save banner</Button></div>
    </form>
  );
}

export default function Banners() {
  const { data, error, reload } = useFetch('/admin/banners');
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const [preview, setPreview] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const setActive = async (b, isActive) => { try { await api.patch(`/admin/banners/${b._id}/status`, { isActive }); reload(); } catch (e) { toast.error(e.message); } };
  return (
    <>
      <PageHeader title="Banners" text="Live banners appear on the homepage in priority order."><Button onClick={() => setEditing({})}><Plus className="size-4" />Add banner</Button></PageHeader>
      {error ? <ErrorState error={error} onRetry={reload} className="card" /> : !data ? <Loading /> : !data.items.length ? <EmptyState icon={Image} title="No banners yet" text="Add a hero banner to welcome visitors on the homepage." className="card" /> : (
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{data.items.map((b) => {
          const [tone, label] = status(b);
          return (
            <li key={b._id} className="card flex flex-col overflow-hidden"><Picture src={b.image} alt="" className="aspect-[16/9] w-full object-cover" />
              <div className="flex flex-1 flex-col p-4"><div className="flex flex-wrap gap-2"><Badge tone={tone}>{label}</Badge><Badge>{b.placement === 'hero' ? 'Hero' : 'Promotion'}</Badge><Badge>Priority {b.displayOrder}</Badge></div><h2 className="mt-3 font-semibold">{b.title}</h2>
                {(b.startDate || b.endDate) && <p className="mt-1 text-xs text-muted">{b.startDate && `From ${dateTime(b.startDate)} `}{b.endDate && `until ${dateTime(b.endDate)}`}</p>}
                <div className="mt-auto flex items-center pt-4"><Switch checked={b.isActive} label={b.isActive ? 'Deactivate banner' : 'Activate banner'} onChange={(v) => setActive(b, v)} /><span className="ml-2 flex-1 text-sm text-muted">{b.isActive ? 'Active' : 'Inactive'}</span><IconButton label="Preview" onClick={() => setPreview(b)}><Eye className="size-4" /></IconButton><IconButton label="Edit" onClick={() => setEditing(b)}><Pencil className="size-4" /></IconButton><IconButton label="Delete" className="hover:text-danger!" onClick={() => setDeleting(b)}><Trash2 className="size-4" /></IconButton></div></div></li>
          );
        })}</ul>)}
      <Modal wide open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?._id ? 'Edit banner' : 'Add banner'}>{editing && <BannerForm banner={editing._id ? editing : null} nextOrder={(data?.items.length ?? 0) + 1} onSaved={() => { setEditing(null); toast.success('Banner saved.'); reload(); }} />}</Modal>
      <Modal wide open={Boolean(preview)} onClose={() => setPreview(null)} title="Banner preview">{preview && <PromoBanner banner={preview} large={preview.placement === 'hero'} />}</Modal>
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete this banner?" confirmLabel="Delete banner" action={async () => { await api.delete(`/banners/${deleting._id}`); toast.success('Banner deleted.'); reload(); }}><p><strong>{deleting?.title}</strong> and its image will be removed. This cannot be undone.</p></ConfirmDialog>
    </>
  );
}
