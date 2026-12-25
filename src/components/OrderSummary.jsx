import { money } from '../utils/format';

export default function OrderSummary({ totals, code }) {
  const format = (n) => money(n, code);
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between gap-4"><dt className="text-muted">Subtotal</dt><dd className="font-medium tabular-nums">{format(totals.subtotal)}</dd></div>
      {totals.discount > 0 && <div className="flex justify-between gap-4 text-green-700"><dt>Discount</dt><dd className="font-medium tabular-nums">−{format(totals.discount)}</dd></div>}
      <div className="flex justify-between gap-4"><dt className="text-muted">Delivery</dt><dd className="font-medium tabular-nums">{totals.shippingCost ? format(totals.shippingCost) : 'Free'}</dd></div>
      <div className="flex justify-between gap-4 border-t border-line pt-3 text-base font-bold"><dt>Total</dt><dd className="tabular-nums">{format(totals.total)}</dd></div>
    </dl>
  );
}
