import { BadgeCheck, ChevronRight, Heart, PackageX, ShieldCheck, Truck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Price, ProductGrid, StockLabel, useAddToCart } from '../components/ProductCard';
import QuoteForm from '../components/QuoteForm';
import { Badge, Button, EmptyState, ErrorState, Field, FormError, Modal, Pagination, Picture, QuantityInput, Skeleton, Stars } from '../components/ui';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import useFetch from '../hooks/useFetch';
import usePageTitle from '../hooks/usePageTitle';
import api from '../services/api';
import { cn, CONDITION_LABELS, date, discountPercent, money, plural } from '../utils/format';
import { applyServerErrors, required } from '../utils/forms';

function Gallery({ images, name }) {
  const [index, setIndex] = useState(0);
  return (
    <div>
      <div className="card aspect-square overflow-hidden"><Picture src={images[index]?.url} alt={images[index]?.alt || name} eager className="size-full object-contain" /></div>
      {images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-3">
          {images.map((image, i) => <button key={image.url} type="button" aria-label={`Show image ${i + 1}`} aria-pressed={i === index} onClick={() => setIndex(i)} className={cn('size-20 overflow-hidden rounded-lg border-2 bg-white transition-colors', i === index ? 'border-royal' : 'border-line hover:border-slate-400')}><Picture src={image.url} className="size-full object-cover" /></button>)}
        </div>
      )}
    </div>
  );
}

function ReviewForm({ productId, onDone }) {
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ defaultValues: { rating: '5', title: '', comment: '' } });
  return (
    <form noValidate className="mt-6 grid gap-4 rounded-xl bg-canvas p-5 sm:grid-cols-[10rem_1fr]" onSubmit={handleSubmit(async (v) => {
      try { onDone((await api.post(`/products/${productId}/reviews`, { ...v, rating: Number(v.rating) })).data.message); } catch (e) { setFailure(applyServerErrors(e, setError)); }
    })}>
      <h3 className="font-semibold sm:col-span-2">Review your purchase</h3>
      <Field label="Rating" as="select" options={[['5', '5 - Excellent'], ['4', '4 - Good'], ['3', '3 - Average'], ['2', '2 - Poor'], ['1', '1 - Bad']]} error={errors.rating} {...register('rating')} />
      <Field label="Title" maxLength={120} error={errors.title} {...register('title')} />
      <Field label="Review" as="textarea" rows={4} required maxLength={2000} className="sm:col-span-2" error={errors.comment} {...register('comment', required('Review'))} />
      <div className="space-y-3 sm:col-span-2"><FormError>{failure}</FormError><Button type="submit" loading={isSubmitting}>Submit review</Button></div>
    </form>
  );
}

function Reviews({ product }) {
  const [page, setPage] = useState(1);
  const toast = useToast();
  const { data, error, reload } = useFetch(`/products/${product._id}/reviews`, { page, limit: 5 });
  return (
    <section id="reviews" className="card scroll-mt-32 p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-4"><h2 className="text-xl font-bold">Customer reviews</h2>{product.ratingCount > 0 && <span className="flex items-center gap-2 text-sm text-muted"><Stars value={product.ratingAverage} />{product.ratingAverage} out of 5 from {plural(product.ratingCount, 'review')}</span>}</div>
      {error && <p className="mt-4 text-sm text-danger">{error.message}</p>}
      {data?.canReview && <ReviewForm productId={product._id} onDone={(message) => { toast.success(message); reload(); }} />}
      {data?.myReview?.status === 'pending' && <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">Your review is waiting to be checked.</p>}
      {data && !data.items.length && <p className="mt-4 text-sm text-muted">No reviews yet. Customers can review a product after it has been delivered to them.</p>}
      <ul className="divide-y divide-line">
        {data?.items.map((r) => (
          <li key={r._id} className="py-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><Stars value={r.rating} /><strong className="text-sm">{r.title}</strong></div>
            <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-slate-600">{r.comment}</p>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">{r.author}, {date(r.createdAt)}<span className="flex items-center gap-1 font-medium text-green-700"><BadgeCheck className="size-3.5" />Verified purchase</span></p>
          </li>
        ))}
      </ul>
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </section>
  );
}

function Details({ product }) {
  const { has, toggle } = useWishlist();
  const { addToCart, busy } = useAddToCart();
  const { shippingFlatRate, freeShippingThreshold } = useSettings();
  const navigate = useNavigate();
  const toast = useToast();
  const [quantity, setQuantity] = useState(1);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const related = useFetch(`/products/${product._id}/related`).data?.items;
  const saved = has(product._id);
  const outOfStock = product.stock === 0;
  const percent = discountPercent(product);
  const buyNow = async () => { if (await addToCart(product, quantity)) navigate('/checkout'); };
  const deliveryCost = freeShippingThreshold > 0 ? `Delivery is ${money(shippingFlatRate)}, or free on orders of ${money(freeShippingThreshold)} and above.` : shippingFlatRate ? `Delivery is ${money(shippingFlatRate)} per order.` : 'Delivery is free.';
  return (
    <div className="container-page py-6 sm:py-8">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link to="/" className="hover:text-royal">Home</Link><ChevronRight className="size-3.5" /><Link to="/shop" className="hover:text-royal">Shop</Link>
        {product.category && <><ChevronRight className="size-3.5" /><Link to={`/shop?category=${product.category.slug}`} className="hover:text-royal">{product.category.name}</Link></>}
      </nav>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <Gallery images={product.images} name={product.name} />
        <div>
          <div className="flex flex-wrap items-center gap-2"><Badge tone={product.condition === 'new' ? 'blue' : 'navy'}>{CONDITION_LABELS[product.condition]}</Badge>{percent > 0 && <Badge tone="gold">{percent}% off</Badge>}</div>
          <h1 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">{product.name}</h1>
          <p className="mt-2 text-sm text-muted"><Link to={`/shop?brand=${product.brand?.slug}`} className="font-semibold text-royal hover:underline">{product.brand?.name}</Link>{product.modelNumber && <>, model {product.modelNumber}</>}, SKU {product.sku}</p>
          {product.ratingCount > 0 && <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-muted hover:text-royal"><Stars value={product.ratingAverage} />{product.ratingAverage} ({plural(product.ratingCount, 'review')})</a>}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2"><Price product={product} large /><StockLabel product={product} /></div>
          {product.shortDescription && <p className="mt-4 leading-relaxed text-slate-600">{product.shortDescription}</p>}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <QuantityInput value={quantity} max={product.stock} disabled={outOfStock} onChange={setQuantity} />
            <Button className="flex-1 sm:flex-none sm:px-8" disabled={outOfStock} loading={busy} onClick={() => addToCart(product, quantity)}>Add to Cart</Button>
            <Button variant="gold" className="flex-1 sm:flex-none sm:px-8" disabled={outOfStock || busy} onClick={buyNow}>Buy Now</Button>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setQuoteOpen(true)}>Request a Quote</Button>
            <Button variant="ghost" aria-pressed={saved} onClick={() => toggle(product._id)}><Heart className={cn('size-4', saved && 'fill-danger text-danger')} />{saved ? 'Saved' : 'Save to wishlist'}</Button>
          </div>
          <dl className="card mt-8 divide-y divide-line text-sm">
            {product.warranty && <div className="flex gap-4 p-4"><ShieldCheck className="size-5 shrink-0 text-royal" /><div><dt className="font-semibold">Warranty</dt><dd className="mt-0.5 text-muted">{product.warranty}</dd></div></div>}
            <div className="flex gap-4 p-4"><Truck className="size-5 shrink-0 text-royal" /><div><dt className="font-semibold">Delivery</dt><dd className="mt-0.5 text-muted">{product.deliveryInfo} {deliveryCost}</dd></div></div>
          </dl>
        </div>
      </div>
      <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
        <section className="card p-6 sm:p-8"><h2 className="text-xl font-bold">Description</h2><p className="mt-4 whitespace-pre-line break-words leading-relaxed text-slate-600">{product.description || product.shortDescription}</p></section>
        {product.specifications.length > 0 && (
          <section className="card overflow-hidden"><h2 className="px-6 pt-6 text-xl font-bold sm:px-8 sm:pt-8">Technical specifications</h2>
            <table className="mt-4 w-full text-sm"><tbody>{product.specifications.map((s, i) => <tr key={i} className="border-t border-line align-top"><th scope="row" className="w-2/5 py-3 pl-6 pr-4 text-left font-medium text-muted sm:pl-8">{s.label}</th><td className="break-words py-3 pr-6 font-medium">{s.value}</td></tr>)}</tbody></table>
          </section>
        )}
      </div>
      <div className="mt-6"><Reviews product={product} /></div>
      {related?.length > 0 && <section className="mt-14"><h2 className="mb-6 text-2xl font-bold">Related products</h2><ProductGrid products={related} /></section>}
      <Modal open={quoteOpen} onClose={() => setQuoteOpen(false)} title="Request a quote" wide><QuoteForm product={product} onSent={(message) => { setQuoteOpen(false); toast.success(message); }} /></Modal>
    </div>
  );
}

export default function Product() {
  const { slug } = useParams();
  const { data, error, loading, reload } = useFetch(`/products/${slug}`);
  usePageTitle(data?.product.name ?? 'Product');
  if (error?.status === 404) return <EmptyState icon={PackageX} title="Product not found" text="It may have been removed or renamed." className="py-28"><Button to="/shop">Browse products</Button></EmptyState>;
  if (error) return <ErrorState error={error} onRetry={reload} className="py-28" />;
  if (!data || loading) return <div className="container-page grid gap-10 py-14 lg:grid-cols-2"><Skeleton className="aspect-square" /><div className="space-y-5"><Skeleton className="h-9 w-4/5" /><Skeleton className="h-5 w-1/2" /><Skeleton className="h-10 w-2/5" /><Skeleton className="h-28" /><Skeleton className="h-12" /></div></div>;
  return <Details key={data.product._id} product={data.product} />;
}
