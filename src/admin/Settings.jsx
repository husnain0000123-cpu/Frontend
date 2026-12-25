import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, ErrorState, Field, FormError, Loading } from '../components/ui';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import useFetch from '../hooks/useFetch';
import api, { uploadImages } from '../services/api';
import { POLICY_LABELS, toMajor, toMinor } from '../utils/format';
import { applyServerErrors, phonePattern, required } from '../utils/forms';
import { ImagePicker, PageHeader, Panel } from './components/shared';

const SOCIAL = { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', youtube: 'YouTube', x: 'X' };
const TEXT = ['storeName', 'ownerName', 'tagline', 'contactEmail', 'phone', 'whatsapp', 'address', 'businessHours', 'footerText', 'aboutText', 'currency', 'bankDetails'];

function Form({ settings }) {
  const toast = useToast();
  const { reload } = useSettings();
  const [logo, setLogo] = useState(settings.logo ? [{ url: settings.logo }] : []);
  const [favicon, setFavicon] = useState(settings.favicon ? [{ url: settings.favicon }] : []);
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { ...Object.fromEntries(TEXT.map((k) => [k, settings[k] ?? ''])), shippingFlatRate: toMajor(settings.shippingFlatRate), freeShippingThreshold: toMajor(settings.freeShippingThreshold), socialLinks: Object.fromEntries(Object.keys(SOCIAL).map((k) => [k, settings.socialLinks?.[k] ?? ''])), policies: Object.fromEntries(Object.keys(POLICY_LABELS).map((k) => [k, settings.policies?.[k] ?? ''])) },
  });
  const save = handleSubmit(async (v) => {
    setFailure('');
    try {
      const [[logoUrl = ''], [faviconUrl = '']] = [await uploadImages(logo), await uploadImages(favicon)];
      await api.put('/admin/settings', { ...v, shippingFlatRate: toMinor(v.shippingFlatRate) ?? 0, freeShippingThreshold: toMinor(v.freeShippingThreshold) ?? 0, logo: logoUrl, favicon: faviconUrl });
      setLogo(logoUrl ? [{ url: logoUrl }] : []);
      setFavicon(faviconUrl ? [{ url: faviconUrl }] : []);
      await reload();
      toast.success('Settings saved.');
    } catch (e) { setFailure(applyServerErrors(e, setError)); }
  }, () => setFailure('Some fields need your attention.'));
  const field = (name, label, props = {}, rules) => <Field label={label} error={errors[name]} {...props} {...register(name, rules)} />;
  const button = <Button type="submit" loading={isSubmitting}>Save settings</Button>;
  return (
    <form noValidate onSubmit={save}>
      <PageHeader title="Settings">{button}</PageHeader>
      <div className="mb-6 empty:hidden"><FormError>{failure}</FormError></div>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Panel title="Store identity"><div className="grid gap-4">{field('storeName', 'Website name', { required: true }, required('Website name'))}{field('ownerName', 'Contact person', { hint: 'Shown on the contact and about pages and in the footer. Leave empty to hide it.' })}{field('tagline', 'Tagline')}<div className="grid grid-cols-2 gap-4"><Field label="Logo"><ImagePicker value={logo} onChange={setLogo} /></Field><Field label="Favicon"><ImagePicker value={favicon} onChange={setFavicon} /></Field></div></div></Panel>
        <Panel title="Contact"><div className="grid gap-4 sm:grid-cols-2">{field('contactEmail', 'Contact email', { type: 'email' })}{field('phone', 'Phone number', { type: 'tel' }, { pattern: phonePattern })}{field('whatsapp', 'WhatsApp number', { type: 'tel', placeholder: '+923001234567', hint: 'Shows a chat button. Leave empty to hide it.' })}{field('businessHours', 'Business hours')}{field('address', 'Business address', { as: 'textarea', rows: 2, className: 'sm:col-span-2' })}</div></Panel>
        <Panel title="Orders and delivery"><div className="grid gap-4 sm:grid-cols-2">{field('currency', 'Currency code', { maxLength: 3, hint: 'Changes the label only. Prices are not converted.', className: 'sm:col-span-2' }, required('Currency'))}{field('shippingFlatRate', 'Delivery charge', { type: 'number', min: 0, step: '0.01' }, { min: { value: 0, message: 'Use zero or more.' } })}{field('freeShippingThreshold', 'Free delivery from', { type: 'number', min: 0, step: '0.01', hint: '0 turns free delivery off.' }, { min: { value: 0, message: 'Use zero or more.' } })}{field('bankDetails', 'Bank transfer details', { as: 'textarea', rows: 4, className: 'sm:col-span-2', hint: 'Shown only to customers who choose bank transfer.' })}</div></Panel>
        <Panel title="Social media"><div className="grid gap-4">{Object.entries(SOCIAL).map(([key, label]) => <Field key={key} label={label} type="url" placeholder="https://" error={errors.socialLinks?.[key]} {...register(`socialLinks.${key}`)} />)}</div></Panel>
        <Panel title="Website content" className="xl:col-span-2"><div className="grid gap-4">{field('footerText', 'Footer text', { as: 'textarea', rows: 2 })}{field('aboutText', 'About us page', { as: 'textarea', rows: 7, hint: 'Leave an empty line between paragraphs.' })}</div></Panel>
        <Panel title="Store policies" className="xl:col-span-2"><p className="-mt-3 mb-4 text-sm text-muted">Policies without text are left out of the website.</p><div className="grid gap-4 lg:grid-cols-2">{Object.entries(POLICY_LABELS).map(([key, label]) => <Field key={key} label={label} as="textarea" rows={6} error={errors.policies?.[key]} {...register(`policies.${key}`)} />)}</div></Panel>
      </div>
      <div className="mt-6 flex justify-end">{button}</div>
    </form>
  );
}

export default function Settings() {
  const { data, error, reload } = useFetch('/admin/settings');
  if (error) return <ErrorState error={error} onRetry={reload} className="card" />;
  if (!data) return <Loading className="py-40" />;
  return <Form settings={data.settings} />;
}
