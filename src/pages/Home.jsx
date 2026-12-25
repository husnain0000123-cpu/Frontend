import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductGrid, ProductGridSkeleton } from '../components/ProductCard';
import { Button, Picture, Skeleton } from '../components/ui';
import useFetch from '../hooks/useFetch';
import usePageTitle from '../hooks/usePageTitle';
import { cn, plural } from '../utils/format';

function Hero({ banners }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;
  const banner = banners[index % count];
  useEffect(() => {
    if (count < 2 || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 7000);
    return () => clearInterval(timer);
  }, [count, paused]);
  return (
    <section aria-label="Featured" className="on-dark relative isolate overflow-hidden bg-navy text-white" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <Picture key={banner.image} src={banner.image} eager fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover object-[78%_60%] max-md:opacity-90 md:object-right" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-navy via-navy/75 to-navy/20 md:bg-linear-to-r md:from-navy md:via-navy/70 md:via-40% md:to-transparent md:to-75%" />
      <div className="container-page flex min-h-[35rem] flex-col justify-end py-12 md:min-h-[33rem] md:justify-center lg:min-h-[37rem]">
        <div className="max-w-xl">
          {banner.subtitle && <p className="mb-5 inline-block rounded-md bg-gold px-3 py-1 text-sm font-semibold text-navy">{banner.subtitle}</p>}
          <h1 className="text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-[3.4rem]">{banner.title}</h1>
          {banner.description && <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-200 sm:text-lg">{banner.description}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            {banner.buttonText && <Button to={banner.buttonLink} variant="gold" size="lg">{banner.buttonText}</Button>}
            {banner.secondaryButtonText && <Button to={banner.secondaryButtonLink} variant="outlineLight" size="lg">{banner.secondaryButtonText}</Button>}
          </div>
        </div>
        {count > 1 && (
          <div className="mt-8 flex items-center gap-2">
            <button type="button" aria-label="Previous banner" onClick={() => setIndex((index - 1 + count) % count)} className="grid size-9 place-items-center rounded-lg bg-white/10 hover:bg-white/20"><ChevronLeft className="size-5" /></button>
            <span className="px-1 text-sm tabular-nums">{index + 1} / {count}</span>
            <button type="button" aria-label="Next banner" onClick={() => setIndex((index + 1) % count)} className="grid size-9 place-items-center rounded-lg bg-white/10 hover:bg-white/20"><ChevronRight className="size-5" /></button>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Also used as the live preview in the admin banner form. `tall` puts the text above the picture's
 * subject, for the big tile of the homepage grid.
 */
export function PromoBanner({ banner, large, tall }) {
  return (
    <article className={cn('on-dark group relative isolate flex overflow-hidden rounded-2xl bg-navy text-white', tall ? 'min-h-[31rem]' : 'min-h-64')}>
      <Picture src={banner.image} className={cn('absolute inset-0 -z-20 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]', tall ? 'object-bottom' : 'object-right')} />
      <div className={cn('absolute inset-0 -z-10', tall ? 'bg-linear-to-b from-navy/85 via-navy/35 via-45% to-transparent to-70%' : 'bg-linear-to-r from-navy/90 via-navy/50 to-transparent to-75%')} />
      <div className={cn('flex flex-col p-6 sm:p-8', !tall && 'justify-center', large ? 'max-w-md' : 'max-w-[19rem]')}>
        {banner.subtitle && <p className="text-sm font-semibold text-gold">{banner.subtitle}</p>}
        <h3 className={cn('mt-1.5 font-bold leading-tight', large ? 'text-3xl lg:text-4xl' : 'text-2xl')}>{banner.title || 'Banner title'}</h3>
        {banner.description && <p className="mt-2.5 text-sm leading-relaxed text-slate-200">{banner.description}</p>}
        {banner.buttonText && <Button to={banner.buttonLink || '/'} variant="gold" size="sm" className="mt-5 self-start">{banner.buttonText}</Button>}
      </div>
    </article>
  );
}

const Section = ({ title, text, to, linkLabel = 'View all', children }) => (
  <section className="container-page mt-16 sm:mt-20">
    <div className="mb-6 flex items-end justify-between gap-4">
      <div><h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>{text && <p className="mt-1.5 text-muted">{text}</p>}</div>
      {to && <Link to={to} className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-royal hover:text-royal-dark">{linkLabel}<ArrowRight className="size-4" /></Link>}
    </div>
    {children}
  </section>
);
/** Hides itself when no product qualifies. */
function ProductSection({ params, ...section }) {
  const { data, loading } = useFetch('/products', { limit: 4, ...params });
  if (!loading && !data?.items.length) return null;
  return <Section {...section}>{data ? <ProductGrid products={data.items} /> : <ProductGridSkeleton />}</Section>;
}

export default function Home() {
  usePageTitle('');
  const banners = useFetch('/banners');
  const categories = useFetch('/categories');
  const hero = banners.data?.items.filter((b) => b.placement === 'hero') ?? [];
  const promos = banners.data?.items.filter((b) => b.placement === 'promo') ?? [];
  return (
    <>
      {banners.loading ? <div className="min-h-[35rem] bg-navy lg:min-h-[37rem]" /> : hero.length > 0 && <Hero banners={hero} />}
      <Section title="Shop by category" to="/shop" linkLabel="All products">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
          {categories.data?.items.map((c) => (
            <Link key={c._id} to={`/shop?category=${c.slug}`} className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-lift">
              <div className="aspect-[4/3] overflow-hidden bg-[#f7f8fa]"><Picture src={c.image} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" /></div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-semibold leading-snug">{c.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{c.description}</p>
                <p className="mt-auto flex flex-wrap items-center justify-between gap-x-2 pt-3 text-xs"><span className="text-muted">{plural(c.productCount, 'product')}</span><span className="font-semibold text-royal">View Products</span></p>
              </div>
            </Link>
          )) ?? Array.from({ length: 10 }, (_, i) => <Skeleton key={i} className="h-60" />)}
        </div>
      </Section>
      <ProductSection title="Featured Products" to="/shop?featured=true" params={{ featured: 'true', limit: 8, sort: 'popular' }} />
      {promos.length > 0 && (
        <section aria-label="Promotions" className="container-page mt-16 sm:mt-20">
          <div className="grid gap-4 lg:grid-cols-2">
            {promos.map((b, i) => <div key={b._id} className={cn('grid', i === 0 && promos.length % 2 === 1 && (promos.length === 1 ? 'lg:col-span-2' : 'lg:row-span-2'))}><PromoBanner banner={b} large={i === 0 && promos.length % 2 === 1} tall={i === 0 && promos.length % 2 === 1 && promos.length > 1} /></div>)}
          </div>
        </section>
      )}
      <ProductSection title="Special Offers" text="Reduced prices on selected machines and supplies." to="/shop?onSale=true" params={{ onSale: 'true' }} />
      <ProductSection title="Best Sellers" to="/shop?sort=popular" params={{ sort: 'popular' }} />
      <ProductSection title="New Arrivals" to="/shop?sort=newest" params={{ sort: 'newest' }} />
      <section className="container-page mt-16 sm:mt-20">
        <div className="on-dark flex flex-col gap-6 rounded-2xl bg-navy-soft px-6 py-10 text-white sm:px-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl"><h2 className="text-2xl font-bold">Not sure which machine fits your office?</h2><p className="mt-2 text-slate-300">Tell us how many people print and how many pages you need each month. We will reply with a recommendation and a price.</p></div>
          <Button to="/contact?type=quote" variant="gold" size="lg">Request a Quote</Button>
        </div>
      </section>
    </>
  );
}
