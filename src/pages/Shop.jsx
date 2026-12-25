import { SearchX, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductGrid, ProductGridSkeleton } from '../components/ProductCard';
import { Button, Checkbox, EmptyState, ErrorState, Modal, Pagination } from '../components/ui';
import useFetch from '../hooks/useFetch';
import usePageTitle from '../hooks/usePageTitle';
import { cn, CONDITION_LABELS, getCurrency, GROUP_LABELS, number, plural, toMinor } from '../utils/format';

const SORTS = [['newest', 'Newest first'], ['popular', 'Most popular'], ['price_asc', 'Price: low to high'], ['price_desc', 'Price: high to low']];
const list = (value) => value?.split(',').filter(Boolean) ?? [];
const priceParam = (value) => (value && Number(value) >= 0 ? toMinor(value) : undefined);

function PriceFilter({ min, max, onApply }) {
  const [values, setValues] = useState({ min, max });
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (values.min && values.max && Number(values.min) > Number(values.max)) return setError('The minimum is higher than the maximum.');
    setError('');
    return onApply(values);
  };
  return (
    <form onSubmit={submit}>
      <div className="grid grid-cols-2 gap-2">
        {['min', 'max'].map((key) => <input key={key} type="number" min="0" inputMode="numeric" aria-label={key === 'min' ? 'Minimum price' : 'Maximum price'} placeholder={key === 'min' ? 'Min' : 'Max'} value={values[key]} onChange={(e) => setValues({ ...values, [key]: e.target.value })} className="field min-w-0 px-2.5 py-2" />)}
        <Button type="submit" size="sm" variant="secondary" className="col-span-2">Apply price</Button>
      </div>
      {error && <p className="mt-2 text-xs text-danger">{error}</p>}
    </form>
  );
}

const Group = ({ title, children }) => <fieldset className="border-b border-line py-5 first:pt-0 last:border-0 last:pb-0"><legend className="float-left mb-3 w-full text-sm font-semibold">{title}</legend><div className="clear-both space-y-2.5">{children}</div></fieldset>;

function Filters({ params, update, categories, brands }) {
  const toggle = (key, value) => {
    const values = list(params.get(key));
    update({ [key]: (values.includes(value) ? values.filter((v) => v !== value) : [...values, value]).join(',') });
  };
  const group = params.get('group');
  const Option = ({ name, value, label, count }) => <Checkbox checked={list(params.get(name)).includes(value)} onChange={() => toggle(name, value)} label={<>{label}{count !== undefined && <span className="ml-1.5 text-xs text-muted">{count}</span>}</>} />;
  return (
    <div>
      <Group title="Category">{categories.filter((c) => !group || c.group === group).map((c) => <Option key={c._id} name="category" value={c.slug} label={c.name} count={c.productCount} />)}</Group>
      <Group title={`Price (${getCurrency()})`}><PriceFilter key={`${params.get('min')}-${params.get('max')}`} min={params.get('min') ?? ''} max={params.get('max') ?? ''} onApply={update} /></Group>
      <Group title="Brand">{brands.filter((b) => b.productCount > 0).map((b) => <Option key={b._id} name="brand" value={b.slug} label={b.name} count={b.productCount} />)}</Group>
      <Group title="Condition">{Object.entries(CONDITION_LABELS).map(([value, label]) => <Option key={value} name="condition" value={value} label={label} />)}</Group>
      <Group title="Availability">
        <Checkbox checked={params.get('availability') === 'in_stock'} onChange={(e) => update({ availability: e.target.checked ? 'in_stock' : '' })} label="In stock" />
        <Checkbox checked={params.get('availability') === 'out_of_stock'} onChange={(e) => update({ availability: e.target.checked ? 'out_of_stock' : '' })} label="Out of stock" />
      </Group>
      <Group title="Offers">
        <Checkbox checked={params.get('onSale') === 'true'} onChange={(e) => update({ onSale: e.target.checked ? 'true' : '' })} label="Discounted products" />
        <Checkbox checked={params.get('featured') === 'true'} onChange={(e) => update({ featured: e.target.checked ? 'true' : '' })} label="Featured products" />
      </Group>
    </div>
  );
}

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [drawer, setDrawer] = useState(false);
  const categories = useFetch('/categories').data?.items ?? [];
  const brands = useFetch('/brands').data?.items ?? [];
  const page = Math.max(1, Number(params.get('page')) || 1);
  const sort = SORTS.some(([v]) => v === params.get('sort')) ? params.get('sort') : 'newest';
  const { data, loading, error, reload } = useFetch('/products', {
    page, sort, limit: 12, ...Object.fromEntries(['search', 'category', 'group', 'brand', 'condition', 'availability', 'onSale', 'featured'].map((k) => [k, params.get(k) || undefined])),
    minPrice: priceParam(params.get('min')), maxPrice: priceParam(params.get('max')),
  });

  /** Every filter lives in the URL, so a filtered page can be shared or bookmarked. */
  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries({ page: '', ...changes }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next);
  };
  useEffect(() => { window.scrollTo({ top: 0 }); }, [page]);

  const group = params.get('group');
  const chosen = list(params.get('category'));
  const search = params.get('search');
  const title = search ? `Results for "${search}"` : (chosen.length === 1 && categories.find((c) => c.slug === chosen[0])?.name) || GROUP_LABELS[group] || 'All Products';
  usePageTitle(title);

  const chips = [
    ...(search ? [['Search: ' + search, { search: '' }]] : []),
    ...(group && GROUP_LABELS[group] ? [[GROUP_LABELS[group], { group: '' }]] : []),
    ...[['category', categories], ['brand', brands]].flatMap(([key, options]) => list(params.get(key)).map((v) => [options.find((o) => o.slug === v)?.name ?? v, { [key]: list(params.get(key)).filter((x) => x !== v).join(',') }])),
    ...list(params.get('condition')).map((v) => [CONDITION_LABELS[v] ?? v, { condition: list(params.get('condition')).filter((x) => x !== v).join(',') }]),
    ...(params.get('min') || params.get('max') ? [[`${getCurrency()} ${number(params.get('min') || 0)} to ${params.get('max') ? number(params.get('max')) : 'any'}`, { min: '', max: '' }]] : []),
    ...(params.get('availability') ? [[params.get('availability') === 'in_stock' ? 'In stock' : 'Out of stock', { availability: '' }]] : []),
    ...(params.get('onSale') ? [['Discounted', { onSale: '' }]] : []), ...(params.get('featured') ? [['Featured', { featured: '' }]] : []),
  ];
  const filters = <Filters params={params} update={update} categories={categories} brands={brands} />;

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0"><h1 className="break-words text-2xl font-bold sm:text-3xl">{title}</h1><p className="mt-1 text-sm text-muted" aria-live="polite">{data ? plural(data.total, 'product') : 'Loading products'}</p></div>
        <div className="flex w-full gap-3 sm:w-auto">
          <Button variant="secondary" className="flex-1 lg:hidden" onClick={() => setDrawer(true)}><SlidersHorizontal className="size-4" />Filters</Button>
          <select aria-label="Sort products" value={sort} onChange={(e) => update({ sort: e.target.value })} className="field h-11 flex-1 font-medium sm:w-52">{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </div>
      </div>
      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map(([label, change]) => <button key={label} type="button" onClick={() => update(change)} aria-label={`Remove filter ${label}`} className="flex max-w-full items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-royal-dark hover:bg-blue-100"><span className="truncate">{label}</span><X className="size-3.5 shrink-0" /></button>)}
          <button type="button" onClick={() => setParams(sort === 'newest' ? {} : { sort })} className="px-2 text-xs font-semibold text-muted underline-offset-2 hover:text-ink hover:underline">Clear all</button>
        </div>
      )}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[16rem_1fr]">
        <aside aria-label="Filters" className="card hidden p-5 lg:block">{filters}</aside>
        <div className={cn('transition-opacity', loading && data && 'opacity-60')}>
          {error ? <div className="card"><ErrorState error={error} onRetry={reload} /></div>
            : !data ? <ProductGridSkeleton count={9} className="xl:grid-cols-3" />
              : data.items.length ? <ProductGrid products={data.items} className="xl:grid-cols-3" />
                : <div className="card"><EmptyState icon={SearchX} title="No products match" text="Try removing a filter or searching for a shorter model name."><Button variant="secondary" onClick={() => setParams({})}>Clear all filters</Button></EmptyState></div>}
          {data && <div className="mt-8"><Pagination page={data.page} pages={data.pages} onChange={(n) => update({ page: n > 1 ? String(n) : '' })} /></div>}
        </div>
      </div>
      <Modal open={drawer} onClose={() => setDrawer(false)} title="Filters" footer={<Button className="w-full" onClick={() => setDrawer(false)}>Show {data ? plural(data.total, 'product') : 'products'}</Button>}>{filters}</Modal>
    </div>
  );
}
