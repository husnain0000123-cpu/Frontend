import { ArrowRight, CircleCheck, Clock, FileText, Mail, MapPin, MessageSquareText, PackageSearch, Phone, RotateCcw, ShieldCheck, Truck, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import scene from '../assets/contact-scene.webp';
import QuoteForm from '../components/QuoteForm';
import SocialLinks from '../components/SocialLinks';
import Reveal from '../components/Reveal';
import { Button, Field, FormError } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import usePageTitle from '../hooks/usePageTitle';
import api from '../services/api';
import { cn } from '../utils/format';
import { applyServerErrors, emailRules, phonePattern, required } from '../utils/forms';

function ContactForm({ onSent }) {
  const { user } = useAuth();
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ defaultValues: { name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '', subject: '', message: '' } });
  return (
    <form noValidate className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(async (v) => {
      setFailure('');
      try { onSent((await api.post('/inquiries/contact', v)).data.message); } catch (e) { setFailure(applyServerErrors(e, setError)); }
    })}>
      <Field label="Name" required autoComplete="name" error={errors.name} {...register('name', required('Name'))} />
      <Field label="Email" type="email" required autoComplete="email" error={errors.email} {...register('email', emailRules)} />
      <Field label="Phone number" type="tel" autoComplete="tel" error={errors.phone} {...register('phone', { pattern: phonePattern })} />
      <Field label="Subject" required placeholder="Order, product or service" error={errors.subject} {...register('subject', required('Subject'))} />
      <Field label="Message" as="textarea" rows={6} required className="sm:col-span-2" error={errors.message} {...register('message', required('Message'))} />
      <div className="space-y-4 sm:col-span-2"><FormError>{failure}</FormError><Button type="submit" size="lg" loading={isSubmitting} className="max-sm:w-full">Send message</Button></div>
    </form>
  );
}

const MODES = [[false, 'Send a message', MessageSquareText], [true, 'Request a quote', FileText]];
const HELP = [
  [PackageSearch, 'Track an order', 'See the status of your order.', '/account/orders'],
  [Truck, 'Delivery', 'How we send and set up orders.', '/policies/shipping', 'shipping'],
  [RotateCcw, 'Returns', 'What to do if something is wrong.', '/policies/returns', 'returns'],
  [ShieldCheck, 'Warranty', 'What is covered, and for how long.', '/policies/warranty', 'warranty'],
];

export default function Contact() {
  usePageTitle('Contact us');
  const s = useSettings();
  const [params, setParams] = useSearchParams();
  const [sent, setSent] = useState('');
  const isQuote = params.get('type') === 'quote';
  const details = [
    [UserRound, 'Contact person', s.ownerName],
    [Phone, 'Phone', s.phone, `tel:${s.phone?.replace(/[^+\d]/g, '')}`],
    [Mail, 'Email', s.contactEmail, `mailto:${s.contactEmail}`],
    [MessageSquareText, 'WhatsApp', s.whatsapp, `https://wa.me/${s.whatsapp?.replace(/\D/g, '')}`],
    [MapPin, 'Address', s.address, `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address ?? '')}`],
    [Clock, 'Opening hours', s.businessHours],
  ].filter(([, , value]) => value);
  const help = HELP.filter(([, , , , policy]) => !policy || s.policies?.[policy]);
  return (
    <>
      <section className="on-dark relative isolate overflow-hidden bg-navy text-white">
        <img src={scene} alt="" className="absolute inset-0 -z-20 size-full object-cover object-[100%_55%] max-md:opacity-40" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy via-navy/75 via-45% to-transparent" />
        <div className="container-page animate-enter pb-36 pt-14 lg:pb-44 lg:pt-20">
          <h1 className="text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-[3.4rem]">Contact us</h1>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-slate-200">Ask about a product, an order or a service, or request a price for your office.{s.ownerName && ` ${s.ownerName} and the team will get back to you.`}</p>
        </div>
      </section>

      <div className="container-page relative -mt-24 lg:-mt-28">
        <div className="grid overflow-hidden rounded-3xl bg-white shadow-lift lg:grid-cols-[22rem_1fr]">
          <aside className="on-dark relative isolate flex flex-col overflow-hidden bg-royal-dark p-6 text-white sm:p-9 max-lg:order-2">
            <div aria-hidden="true" className="absolute -bottom-32 -right-24 -z-10 size-80 rounded-full bg-blue-400/30 blur-3xl" />
            <h2 className="text-2xl font-bold">Talk to us directly</h2>
            <dl className="mt-7 space-y-6">
              {details.map(([Icon, label, value, href]) => (
                <div key={label} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/12"><Icon className="size-5" aria-hidden="true" /></span>
                  <div className="min-w-0"><dt className="text-sm text-blue-100">{label}</dt><dd className="mt-0.5 break-words font-semibold">{href ? <a href={href} {...(href.startsWith('https') && { target: '_blank', rel: 'noreferrer' })} className="hover:underline">{value}</a> : value}</dd></div>
                </div>
              ))}
            </dl>
            <SocialLinks className="mt-auto pt-8" />
          </aside>
          <section className="p-6 sm:p-9" aria-label={isQuote ? 'Request a quote' : 'Send a message'}>
            <div className="mb-7 grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1 sm:inline-grid" role="group" aria-label="What would you like to do?">
              {MODES.map(([value, label, Icon]) => (
                <button key={label} type="button" aria-pressed={isQuote === value} onClick={() => { setSent(''); setParams(value ? { type: 'quote' } : {}, { replace: true }); }}
                  className={cn('inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors sm:px-5', isQuote === value ? 'bg-white text-royal shadow-card' : 'text-muted hover:text-ink')}><Icon className="size-4 max-sm:hidden" />{label}</button>
              ))}
            </div>
            {sent ? (
              <div role="status" className="flex flex-col items-center px-4 py-16 text-center"><CircleCheck className="size-14 animate-pop text-success" /><p className="mt-5 max-w-sm text-lg font-semibold">{sent}</p><Button variant="secondary" className="mt-6" onClick={() => setSent('')}>Send another</Button></div>
            ) : isQuote ? <QuoteForm onSent={setSent} /> : <ContactForm onSent={setSent} />}
          </section>
        </div>

        <section className="mt-16">
          <h2 className="text-2xl font-bold sm:text-3xl">Looking for a quick answer?</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {help.map(([Icon, title, text, to], i) => (
              <Reveal key={title} delay={i * 70} className="grid"><Link to={to} className="card group flex items-start gap-4 p-5 lift">
                <Icon className="mt-0.5 size-6 shrink-0 text-royal" aria-hidden="true" />
                <span className="flex-1"><span className="font-semibold group-hover:text-royal">{title}</span><span className="mt-1 block text-sm text-muted">{text}</span></span>
                <ArrowRight className="mt-1 size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-royal" aria-hidden="true" />
              </Link></Reveal>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
