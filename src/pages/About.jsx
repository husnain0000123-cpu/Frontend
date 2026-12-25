import { ArrowRight, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import machines from '../assets/about-machines.webp';
import supplies from '../assets/supplies-scene.webp';
import Reveal from '../components/Reveal';
import { Button, Picture, Skeleton } from '../components/ui';
import { useSettings } from '../context/SettingsContext';
import useFetch from '../hooks/useFetch';
import usePageTitle from '../hooks/usePageTitle';
import { cn, GROUP_LABELS, paragraphs } from '../utils/format';

const STEPS = [
  ['Choose or ask', 'Pick a product in the shop, or tell us your monthly pages and we suggest a machine.'],
  ['We confirm', 'We check your order with you by phone or email before anything is sent.'],
  ['We deliver', 'Photocopiers are brought by our team, placed and switched on. Small items go by courier.'],
  ['We stay in reach', 'Your order number is all we need to look up your warranty, toner and parts.'],
];

/** One product group with links to its categories. */
function GroupTile({ group, categories, className, delay }) {
  return (
    <Reveal as="article" delay={delay} className={cn('card group relative flex min-h-52 overflow-hidden transition-shadow hover:shadow-lift', className)}>
      <div className="relative z-10 flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="text-lg font-bold leading-snug"><Link to={`/shop?group=${group}`} className="hover:text-royal">{GROUP_LABELS[group]}</Link></h3>
        <ul className="mt-3 space-y-1.5 text-sm">{categories.filter((c) => c.name !== GROUP_LABELS[group]).map((c) => <li key={c._id}><Link to={`/shop?category=${c.slug}`} className="text-slate-600 hover:text-royal hover:underline">{c.name}</Link></li>)}</ul>
        <Link to={`/shop?group=${group}`} aria-label={`Shop ${GROUP_LABELS[group]}`} className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-royal">Shop now<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
      </div>
      <div className="w-[46%] shrink-0 overflow-hidden bg-[#f3f4f6]"><Picture src={categories[0].image} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" /></div>
    </Reveal>
  );
}

export default function About() {
  usePageTitle('About us');
  const { storeName, ownerName, tagline, aboutText } = useSettings();
  const categories = useFetch('/categories').data?.items;
  const brands = useFetch('/brands').data?.items ?? [];
  const [lead, ...story] = paragraphs(aboutText);
  const groups = Object.keys(GROUP_LABELS).map((group) => ({ group, items: categories?.filter((c) => c.group === group) ?? [] })).filter((g) => g.items.length);
  return (
    <>
      <section className="on-dark relative isolate bg-navy text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden"><div className="absolute -right-24 -top-40 size-[38rem] rounded-full bg-royal/45 blur-[120px]" /></div>
        <div className="container-page grid gap-10 pt-14 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pt-20">
          <div className="animate-enter lg:pb-24">
            <h1 className="text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-[3.4rem]">About {storeName}</h1>
            {tagline && <p className="mt-4 text-xl font-semibold text-gold">{tagline}</p>}
            {lead && <p className="mt-5 max-w-xl whitespace-pre-line text-lg leading-relaxed text-slate-200">{lead}</p>}
            {ownerName && (
              <p className="mt-6 flex items-center gap-3"><span className="grid size-12 shrink-0 place-items-center rounded-full bg-white/12"><UserRound className="size-6 text-gold" aria-hidden="true" /></span><span><span className="block text-lg font-semibold leading-tight">{ownerName}</span><span className="text-sm text-slate-300">{storeName}</span></span></p>
            )}
            <div className="mt-8 flex flex-wrap gap-3"><Button to="/shop" variant="gold" size="lg">Browse products</Button><Button to="/contact?type=quote" variant="outlineLight" size="lg">Request a Quote</Button></div>
          </div>
          <img src={machines} alt="Two office photocopiers side by side" className="animate-enter -mb-16 aspect-[4/3] w-full rounded-3xl object-cover object-[50%_80%] shadow-lift lg:-mb-24 lg:aspect-auto lg:h-[30rem]" />
        </div>
      </section>

      <div className="pt-28 lg:pt-36">
        {story.length > 0 && (
          <section className="container-page grid gap-6 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className="text-3xl font-bold leading-tight sm:text-4xl">The right machine for the work you do</h2>
            <Reveal className="space-y-5">{story.map((p, i) => <p key={i} className={cn('whitespace-pre-line leading-relaxed', i === 0 ? 'text-lg text-ink' : 'text-slate-600')}>{p}</p>)}</Reveal>
          </section>
        )}

        <section className="container-page mt-20">
          <h2 className="text-2xl font-bold sm:text-3xl">What we supply</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            {categories ? groups.map(({ group, items }, i) => <GroupTile key={group} delay={(i % 3) * 80} group={group} categories={items} className={groups.length % 3 && i < 2 ? 'lg:col-span-3 lg:min-h-64' : 'lg:col-span-2'} />)
              : Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-56 lg:col-span-2" />)}
          </div>
        </section>

        {brands.length > 1 && (
          <section className="container-page mt-20">
            <h2 className="text-2xl font-bold sm:text-3xl">Brands in our shop</h2>
            <Reveal as="ul" className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
              {brands.map((b) => <li key={b._id} className="bg-white"><Link to={`/shop?brand=${b.slug}`} className="grid h-24 place-items-center px-4 text-center text-lg font-bold tracking-tight text-slate-500 transition-colors hover:bg-blue-50 hover:text-royal">{b.logo ? <Picture src={b.logo} alt={b.name} className="max-h-12 max-w-32 object-contain" /> : b.name}</Link></li>)}
            </Reveal>
          </section>
        )}

        <section className="container-page mt-20">
          <h2 className="text-2xl font-bold sm:text-3xl">How we work with you</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
            {STEPS.map(([title, text], i) => (
              <Reveal as="li" key={title} delay={i * 120} className="relative lg:pr-8">
                {i < STEPS.length - 1 && <span aria-hidden="true" className="absolute left-11 right-0 top-[1.375rem] hidden h-0.5 bg-blue-200 lg:block" />}
                <span className="relative grid size-11 place-items-center rounded-full bg-royal font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{text}</p>
              </Reveal>
            ))}
          </ol>
        </section>

        <section className="container-page mt-20">
          <Reveal className="on-dark relative isolate overflow-hidden rounded-3xl bg-navy-soft px-6 py-12 text-white sm:px-12 sm:py-16">
            <img src={supplies} alt="" loading="lazy" className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-[100%_60%] md:w-3/5" />
            <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy from-40% via-navy/60 via-60% to-transparent max-md:bg-navy/75" />
            <div className="max-w-lg"><h2 className="text-3xl font-bold leading-tight">Not sure what your office needs?</h2><p className="mt-3 leading-relaxed text-slate-200">Tell us how many people print and roughly how many pages a month. We will reply with a recommendation and a price.</p>
              <div className="mt-7 flex flex-wrap gap-3"><Button to="/contact?type=quote" variant="gold" size="lg">Request a Quote</Button><Button to="/contact" variant="outlineLight" size="lg">Contact us</Button></div></div>
          </Reveal>
        </section>
      </div>
    </>
  );
}
