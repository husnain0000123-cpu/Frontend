import { ArrowLeft, ArrowRight, ImagePlus, Search, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, ErrorState, Loading, Pagination, Picture } from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import useDebounced from '../../hooks/useDebounced';
import useFetch from '../../hooks/useFetch';
import usePageTitle from '../../hooks/usePageTitle';
import { cn, plural } from '../../utils/format';

export function PageHeader({ title, text, back, children }) {
  usePageTitle(title);
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">{back && <Link to={back[0]} className="mb-1 inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline"><ArrowLeft className="size-3.5" />{back[1]}</Link>}<h1 className="break-words text-2xl font-bold">{title}</h1>{text && <p className="mt-1 text-sm text-muted">{text}</p>}</div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}
export const Panel = ({ title, action, className, children }) => (
  <section className={cn('card p-5 sm:p-6', className)}>{title && <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-semibold">{title}</h2>{action}</div>}{children}</section>
);

/** Table that scrolls sideways on small screens. Columns: [heading, render(row), className]. */
export function Table({ columns, rows, className }) {
  return (
    <div className={cn('relative overflow-x-auto', className)}>
      <table className="w-full text-left text-sm">
        <thead><tr className="border-b border-line bg-slate-50 text-xs text-muted">{columns.map(([heading, , cls]) => <th key={heading} scope="col" className={cn('whitespace-nowrap px-4 py-3 font-semibold', cls)}>{heading || <span className="sr-only">Actions</span>}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">{rows.map((row) => <tr key={row._id} className="transition-colors hover:bg-slate-50/70">{columns.map(([heading, render, cls]) => <td key={heading} className={cn('px-4 py-3 align-middle', cls)}>{render(row)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** Search, filters and page of a list, kept in the URL so that "back" returns to the same view. */
export function useList(url, filterNames = []) {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('search') ?? '');
  const settled = useDebounced(search.trim());
  const update = (changes) => setParams((current) => {
    const next = new URLSearchParams(current);
    Object.entries({ page: '', ...changes }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    return next;
  }, { replace: true });
  useEffect(() => { if (settled !== (params.get('search') ?? '')) update({ search: settled }); }, [settled]); // eslint-disable-line react-hooks/exhaustive-deps
  const filters = Object.fromEntries(filterNames.map((n) => [n, params.get(n) ?? '']));
  const request = useFetch(url, { page: Number(params.get('page')) || 1, search: params.get('search') || undefined, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) });
  return { ...request, search, setSearch, filters, setFilter: (name, value) => update({ [name]: value }), setPage: (n) => update({ page: n > 1 ? String(n) : '' }) };
}

export const FilterSelect = ({ label, options, value, onChange }) => <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="field h-10 w-auto min-w-36 py-0"><option value="">{label}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;

/** A complete list screen: search, filters, table, paging and every loading, empty and error state. */
export function ListPanel({ list, columns, noun, nouns, searchable = true, placeholder, filters, empty, children }) {
  const { data, error, loading, reload } = list;
  const filtered = Boolean(list.search || Object.values(list.filters).some(Boolean));
  return (
    <section className="card overflow-hidden">
      {(searchable || filters || children) && (
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          {searchable && <div className="relative min-w-52 flex-1 sm:max-w-sm"><Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted" /><input type="search" aria-label={placeholder} placeholder={placeholder} value={list.search} onChange={(e) => list.setSearch(e.target.value)} className="field h-10 pl-9" /></div>}
          {filters?.map(([name, label, options]) => <FilterSelect key={name} label={label} options={options} value={list.filters[name]} onChange={(v) => list.setFilter(name, v)} />)}
          {children}
          {data && <p className="ml-auto text-sm text-muted">{plural(data.total ?? data.items.length, noun, nouns)}</p>}
        </div>
      )}
      {error ? <ErrorState error={error} onRetry={reload} /> : !data ? <Loading /> : data.items.length
        ? <Table columns={columns} rows={data.items} className={cn('transition-opacity', loading && 'opacity-60')} />
        : <EmptyState {...(filtered ? { icon: Search, title: 'Nothing matches', text: 'Try a different search or filter.' } : empty)} />}
      {data?.pages > 1 && <div className="border-t border-line p-4"><Pagination page={data.page} pages={data.pages} onChange={list.setPage} /></div>}
    </section>
  );
}

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_MB = 5;
/**
 * Picks images and previews them before anything is uploaded. `value` is a list of { url } for stored
 * images and { file, url } for new ones; `uploadImages` in services/api.js uploads the new ones on save.
 */
export function ImagePicker({ value, onChange, multiple, max = 8, error, wide }) {
  const input = useRef(null);
  const toast = useToast();
  const [over, setOver] = useState(false);
  const addFiles = (files) => {
    const good = [...files].filter((file) => {
      const problem = !TYPES.includes(file.type) ? 'is not a JPG, PNG, WebP or AVIF image' : file.size > MAX_MB * 1024 * 1024 ? `is larger than ${MAX_MB} MB` : '';
      if (problem) toast.error(`${file.name} ${problem}.`);
      return !problem;
    }).map((file) => ({ file, url: URL.createObjectURL(file) }));
    if (good.length) onChange(multiple ? [...value, ...good].slice(0, max) : [good[0]]);
  };
  const move = (i, by) => { const next = [...value]; [next[i], next[i + by]] = [next[i + by], next[i]]; onChange(next); };
  const tool = 'grid size-7 place-items-center rounded-md bg-white/95 text-ink shadow hover:text-royal disabled:opacity-40';
  return (
    <div>
      <div className={cn('grid gap-3', multiple ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-1')}>
        {value.map((image, i) => (
          <div key={image.url} className={cn('group relative overflow-hidden rounded-xl border border-line bg-slate-50', wide ? 'aspect-[16/9]' : 'aspect-square', !multiple && !wide && 'max-w-40')}>
            <Picture src={image.url} alt={`Image ${i + 1}`} className="size-full object-contain" />
            {multiple && i === 0 && <span className="absolute bottom-2 left-2 rounded-md bg-navy px-2 py-0.5 text-xs font-semibold text-white">Main</span>}
            <div className="absolute right-2 top-2 flex gap-1">
              {multiple && <><button type="button" className={tool} aria-label="Move earlier" disabled={i === 0} onClick={() => move(i, -1)}><ArrowLeft className="size-3.5" /></button><button type="button" className={tool} aria-label="Move later" disabled={i === value.length - 1} onClick={() => move(i, 1)}><ArrowRight className="size-3.5" /></button></>}
              <button type="button" className={cn(tool, 'hover:text-danger')} aria-label="Remove image" onClick={() => onChange(value.filter((_, n) => n !== i))}><Trash2 className="size-3.5" /></button>
            </div>
          </div>
        ))}
        {(multiple ? value.length < max : !value.length) && (
          <button type="button" onClick={() => input.current.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); addFiles(e.dataTransfer.files); }}
            className={cn('flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed p-4 text-center text-sm transition-colors', wide ? 'aspect-[16/9] max-h-44 w-full' : 'aspect-square', !multiple && !wide && 'max-w-40', over ? 'border-royal bg-blue-50' : 'border-slate-300 hover:border-royal hover:bg-blue-50/50')}>
            <ImagePlus className="size-6 text-royal" /><span className="font-semibold">Add image{multiple && 's'}</span><span className="text-xs text-muted">JPG, PNG, WebP, up to {MAX_MB} MB</span>
          </button>
        )}
      </div>
      {!multiple && value.length > 0 && <button type="button" className="mt-2 text-sm font-semibold text-royal hover:underline" onClick={() => input.current.click()}>Replace image</button>}
      <input ref={input} type="file" accept={TYPES.join(',')} multiple={multiple} hidden aria-label="Choose image" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
      {error && <p className="mt-2 text-xs text-danger">{error}</p>}
    </div>
  );
}
export const Thumb = ({ src, alt = '' }) => <Picture src={src} alt={alt} className="size-12 shrink-0 rounded-lg border border-line object-cover" />;
