import { Heart, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { cn, CONDITION_LABELS, discountPercent, money } from '../utils/format';
import Reveal from './Reveal';
import { Badge, Button, Picture, Skeleton, Stars } from './ui';

export function Price({ product, large }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className={cn('font-bold tabular-nums', large ? 'text-3xl' : 'text-lg')}>{money(product.effectivePrice)}</span>
      {product.discountPrice && <s className={cn('tabular-nums text-muted', large ? 'text-lg' : 'text-sm')}>{money(product.price)}</s>}
    </p>
  );
}
export function StockLabel({ product }) {
  const [tone, text] = product.stock === 0 ? ['text-danger', 'Out of stock'] : product.stock <= product.lowStockThreshold ? ['text-amber-700', `Only ${product.stock} left`] : ['text-green-700', 'In stock'];
  return <span className={cn('inline-flex items-center gap-1.5 text-xs font-semibold', tone)}><span className="size-1.5 rounded-full bg-current" />{text}</span>;
}

/** Adds to the cart and reports the result; shared by cards and the wishlist. */
export function useAddToCart() {
  const { add } = useCart();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const addToCart = async (product, quantity = 1) => {
    setBusy(true);
    try { await add(product._id, quantity); toast.success(`${product.name} is in your cart.`); return true; } catch (error) { toast.error(error.message); return false; } finally { setBusy(false); }
  };
  return { addToCart, busy };
}

export default function ProductCard({ product }) {
  const { has, toggle } = useWishlist();
  const { addToCart, busy } = useAddToCart();
  const url = `/product/${product.slug}`;
  const percent = discountPercent(product);
  const saved = has(product._id);
  return (
    <article className="card group @container relative flex h-full flex-col overflow-hidden lift">
      <Link to={url} className="relative block aspect-square overflow-hidden bg-[#f7f8fa]" tabIndex={-1} aria-hidden="true">
        <Picture src={product.images[0]?.url} alt="" className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.04]" />
      </Link>
      <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
        {percent > 0 && <Badge tone="gold">{percent}% off</Badge>}
        {product.condition !== 'new' && <Badge tone="navy">{CONDITION_LABELS[product.condition]}</Badge>}
      </div>
      <button type="button" onClick={() => toggle(product._id)} aria-pressed={saved} aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white shadow-card transition-colors hover:text-danger">
        <Heart className={cn('size-4.5 transition-transform duration-200', saved && 'scale-110 fill-danger text-danger')} />
      </button>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-muted">{product.brand?.name}</p>
        <h3 className="mt-1 text-[15px] font-semibold leading-snug"><Link to={url} className="line-clamp-2 hover:text-royal">{product.name}</Link></h3>
        <p className="mt-1 truncate text-xs text-muted">Model {product.modelNumber}</p>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <StockLabel product={product} />
          {product.ratingCount > 0 && <span className="flex items-center gap-1 text-xs text-muted"><Stars value={product.ratingAverage} size="size-3.5" />({product.ratingCount})</span>}
        </div>
        <div className="mt-auto pt-3"><Price product={product} /></div>
        <div className="mt-3 flex gap-2">
          <Button size="sm" className="flex-1 px-2" loading={busy} disabled={product.stock === 0} onClick={() => addToCart(product)}>{!busy && <ShoppingCart className="size-4 @max-[10rem]:hidden" />}<span className="@max-[17.5rem]:hidden">Add to Cart</span><span className="@min-[17.5rem]:hidden">Add</span></Button>
          <Button size="sm" variant="secondary" to={url} className="px-2.5 max-sm:px-2" aria-label={`View details of ${product.name}`}><span className="@max-[17.5rem]:hidden">View Details</span><span className="@min-[17.5rem]:hidden">View</span></Button>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, className = 'lg:grid-cols-4' }) {
  return <div className={cn('grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3', className)}>{products.map((p, i) => <Reveal key={p._id} delay={(i % 4) * 70}><ProductCard product={p} /></Reveal>)}</div>;
}
export function ProductGridSkeleton({ count = 4, className = 'lg:grid-cols-4' }) {
  return <div role="status" aria-label="Loading products" className={cn('grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3', className)}>{Array.from({ length: count }, (_, i) => <div key={i} className="card overflow-hidden"><Skeleton className="aspect-square rounded-none" /><div className="space-y-3 p-4"><Skeleton className="h-4 w-4/5" /><Skeleton className="h-3 w-1/2" /><Skeleton className="h-6 w-2/5" /><Skeleton className="h-9" /></div></div>)}</div>;
}
