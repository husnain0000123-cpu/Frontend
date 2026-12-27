import { BellOff, BellRing, Share } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { alertState, sendTestAlert, turnOffAlerts, turnOnAlerts } from '../services/push';
import { cn } from '../utils/format';
import { Button } from './ui';

const TEXT = {
  customer: 'Get a message on this device when your order is placed, confirmed, shipped or rejected, even when the website is closed.',
  admin: 'Get a message on this device for every new order, cancellation and customer message, even when the website is closed.',
};

/** Lets people turn order alerts on for this device. `offerOnly` hides it where there is nothing to offer. */
export default function OrderAlerts({ offerOnly = false, className }) {
  const { user } = useAuth();
  const toast = useToast();
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    alertState(user._id).then((s) => active && setState(s)).catch(() => active && setState('unsupported'));
    return () => { active = false; };
  }, [user._id]);

  const run = (task) => async () => {
    setBusy(true);
    try { await task(); } catch (error) { toast.error(error.status ? error.message : 'Alerts could not be changed in this browser. Please try again.'); } finally { setBusy(false); }
  };
  const turnOn = run(async () => {
    const next = await turnOnAlerts(user._id);
    setState(next);
    if (next === 'on') { toast.success('Order alerts are on.'); await sendTestAlert(); }
  });
  const turnOff = run(async () => { await turnOffAlerts(user._id); setState('off'); toast.success('Order alerts are off on this device.'); });
  const test = run(async () => { if (await sendTestAlert()) toast.success('Test sent. It should appear in a few seconds.'); else toast.error('The test could not be delivered. Turn alerts off and on again.'); });

  if (!state || (offerOnly && ['on', 'unsupported'].includes(state))) return null;
  const Icon = state === 'blocked' || state === 'unsupported' ? BellOff : BellRing;
  return (
    <section aria-label="Order alerts" className={cn('flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-left sm:p-5', className)}>
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-royal"><Icon className="size-5" aria-hidden="true" /></span>
      <div className="min-w-48 flex-1">
        <p className="font-semibold">{state === 'on' ? 'Order alerts are on' : 'Order alerts'}</p>
        <p className="mt-0.5 text-sm leading-relaxed text-slate-600">
          {state === 'blocked' ? 'Alerts are blocked in this browser. Open the site settings next to the web address, allow notifications, then reload this page.'
            : state === 'unsupported' ? 'This browser cannot show alerts. Try Chrome, Edge, Firefox or Safari.'
              : state === 'install' ? <>On iPhone and iPad, tap <Share className="inline size-4 align-text-bottom" aria-hidden="true" /> Share, choose Add to Home Screen, then open the store from that icon and turn alerts on.</>
                : TEXT[user.role] ?? TEXT.customer}
        </p>
      </div>
      {state === 'off' && <Button size="sm" loading={busy} onClick={turnOn}>Turn on alerts</Button>}
      {state === 'on' && <div className="flex gap-2"><Button size="sm" variant="secondary" disabled={busy} onClick={test}>Send a test</Button><Button size="sm" variant="ghost" disabled={busy} onClick={turnOff}>Turn off</Button></div>}
    </section>
  );
}
