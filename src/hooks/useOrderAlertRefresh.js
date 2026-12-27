import { useEffect } from 'react';

/** Reloads the data on screen when an order alert arrives. */
export default function useOrderAlertRefresh(reload) {
  useEffect(() => {
    const worker = navigator.serviceWorker;
    if (!worker) return undefined;
    const onMessage = (event) => { if (event.data?.type === 'order-alert') reload(); };
    worker.addEventListener('message', onMessage);
    return () => worker.removeEventListener('message', onMessage);
  }, [reload]);
}
