let currency = 'PKR';
export const setCurrency = (code) => { if (code) currency = code; };
export const getCurrency = () => currency;

/** Formats integer minor units, e.g. 44900000 -> "PKR 449,000". */
export function money(minor, code = currency) {
  const amount = (minor ?? 0) / 100;
  return new Intl.NumberFormat('en', { style: 'currency', currency: code, minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 }).format(amount).replace(/\u00a0/g, ' ');
}
export const compactMoney = (minor) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format((minor ?? 0) / 100);
export const toMinor = (value) => (value === '' || value === null || value === undefined ? null : Math.round(Number(value) * 100));
export const toMajor = (minor) => (minor === null || minor === undefined ? '' : minor / 100);
export const number = (value) => new Intl.NumberFormat('en').format(value ?? 0);
export const date = (value, options = { dateStyle: 'medium' }) => (value ? new Intl.DateTimeFormat('en-GB', options).format(new Date(value)) : '');
export const dateTime = (value) => date(value, { dateStyle: 'medium', timeStyle: 'short' });
export const plural = (n, one, many = `${one}s`) => `${number(n)} ${n === 1 ? one : many}`;
export const discountPercent = (p) => (p.discountPrice ? Math.round((1 - p.discountPrice / p.price) * 100) : 0);
export const cn = (...parts) => parts.filter(Boolean).join(' ');

/** Only paths on this site are valid places to return to after signing in. */
export const safeNext = (next, fallback) => (next && /^\/(?![/\\])/.test(next) ? next : fallback);

export const CONDITION_LABELS = { new: 'New', used: 'Used', refurbished: 'Refurbished' };
export const GROUP_LABELS = { photocopiers: 'Photocopier Machines', printers: 'Printers', computers: 'Laptops & Computers', scanners: 'Scanners', supplies: 'Toners & Cartridges', accessories: 'Spare Parts & Accessories' };
export const ORDER_LABELS = { pending: 'Pending', confirmed: 'Confirmed', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };
export const PAYMENT_LABELS = { pending: 'Unpaid', paid: 'Paid', failed: 'Failed', refunded: 'Refunded' };
export const METHOD_LABELS = { cod: 'Cash on delivery', bank_transfer: 'Bank transfer' };
export const POLICY_LABELS = { shipping: 'Shipping & Delivery', returns: 'Returns & Refunds', warranty: 'Warranty', privacy: 'Privacy Policy', terms: 'Terms & Conditions' };
/** Splits text from the admin settings at its blank lines. */
export const paragraphs = (text) => (text ?? '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
