import api from './api';

/** Order alerts of this browser. They arrive through public/sw.js, also while the website is closed. */
const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const wish = (userId) => `order-alerts-${userId}`;
const remember = (userId, on) => { try { if (on) localStorage.setItem(wish(userId), '1'); else localStorage.removeItem(wish(userId)); } catch { /* Private browsing. */ } };
const wanted = (userId) => { try { return localStorage.getItem(wish(userId)) === '1'; } catch { return false; } };

const currentSubscription = async () => (await navigator.serviceWorker.getRegistration('/'))?.pushManager.getSubscription() ?? null;
const toBase64Url = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function subscribe() {
  const { key } = (await api.get('/push/key')).data;
  await navigator.serviceWorker.register('/sw.js');
  const { pushManager } = await navigator.serviceWorker.ready;
  let subscription = await pushManager.getSubscription();
  if (subscription && toBase64Url(subscription.options.applicationServerKey) !== key) {
    await subscription.unsubscribe();
    subscription = null;
  }
  subscription ??= await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  const { endpoint, keys } = subscription.toJSON();
  await api.post('/push/subscribe', { endpoint, keys });
}

/** 'on', 'off', 'blocked' in the browser, 'install' (iPhone, needs the home screen first) or 'unsupported'. */
export async function alertState(userId) {
  if (!supported) return isApple ? 'install' : 'unsupported';
  if (Notification.permission === 'denied') return 'blocked';
  return Notification.permission === 'granted' && wanted(userId) && await currentSubscription() ? 'on' : 'off';
}

/** Call it from a click: browsers only show their question then. */
export async function turnOnAlerts(userId) {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return permission === 'denied' ? 'blocked' : 'off';
  await subscribe();
  remember(userId, true);
  return 'on';
}

/** `keepWish` is for signing out: the alerts come back when the same person signs in again. */
export async function turnOffAlerts(userId, { keepWish = false } = {}) {
  if (!keepWish) remember(userId, false);
  if (!supported) return;
  const subscription = await currentSubscription();
  if (!subscription) return;
  await api.post('/push/unsubscribe', { endpoint: subscription.endpoint }).catch(() => {});
  await subscription.unsubscribe();
}

/** Repairs the subscription after signing in, or when the browser or the server changed its key. */
export async function restoreAlerts(userId) {
  if (supported && Notification.permission === 'granted' && wanted(userId)) await subscribe();
}
export const sendTestAlert = async () => (await api.post('/push/test')).data.devices;
