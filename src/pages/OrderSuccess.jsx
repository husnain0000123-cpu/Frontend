import { CircleCheck } from 'lucide-react';
import { useParams } from 'react-router-dom';
import OrderAlerts from '../components/OrderAlerts';
import OrderSummary from '../components/OrderSummary';
import { Button, ErrorState, Loading } from '../components/ui';
import useFetch from '../hooks/useFetch';
import usePageTitle from '../hooks/usePageTitle';
import { METHOD_LABELS } from '../utils/format';

export function BankDetails({ text, orderNumber }) {
  if (!text) return null;
  return <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-left text-sm"><h2 className="font-semibold">Pay by bank transfer</h2><p className="mt-2 whitespace-pre-line leading-relaxed">{text}</p><p className="mt-2">Use <strong>{orderNumber}</strong> as the payment reference.</p></div>;
}

export default function OrderSuccess() {
  usePageTitle('Order placed');
  const { id } = useParams();
  const { data, error, reload } = useFetch(`/orders/${id}`);
  if (error) return <ErrorState error={error} onRetry={reload} className="py-28" />;
  if (!data) return <Loading className="py-32" />;
  const { order, bankDetails } = data;
  return (
    <div className="container-page max-w-2xl py-14">
      <div className="card space-y-7 p-6 text-center sm:p-10">
        <div><CircleCheck className="mx-auto size-14 animate-pop text-success" /><h1 className="mt-4 text-2xl font-bold sm:text-3xl">Thank you, your order is placed</h1><p className="mt-2 text-muted">We will contact you on {order.shippingAddress.phone} to confirm delivery.</p></div>
        <div className="rounded-xl bg-canvas p-5"><p className="text-sm text-muted">Order number</p><p className="mt-1 text-xl font-bold tracking-wide">{order.orderNumber}</p><p className="mt-1 text-sm text-muted">{METHOD_LABELS[order.paymentMethod]}</p></div>
        <OrderAlerts offerOnly />
        <BankDetails text={bankDetails} orderNumber={order.orderNumber} />
        <div className="text-left"><OrderSummary totals={order} code={order.currency} /></div>
        <div className="flex flex-wrap justify-center gap-3"><Button to={`/account/orders/${order._id}`}>Track order</Button><Button to="/shop" variant="secondary">Continue shopping</Button></div>
      </div>
    </div>
  );
}
