import { MessageSquareText, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, ConfirmDialog, Field, FormError, IconButton, Modal, Stars } from '../components/ui';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { date, dateTime } from '../utils/format';
import { ListPanel, PageHeader, useList } from './components/shared';

const REVIEW = { pending: ['amber', 'To check'], approved: ['green', 'Approved'], rejected: ['red', 'Rejected'] };
export function Reviews() {
  const list = useList('/admin/reviews', ['status']);
  const toast = useToast();
  const [deleting, setDeleting] = useState(null);
  const setStatus = async (r, status) => { try { await api.patch(`/admin/reviews/${r._id}/status`, { status }); toast.success(`Review ${status}.`); list.reload(); } catch (e) { toast.error(e.message); } };
  return (
    <>
      <PageHeader title="Reviews" text="Only approved reviews appear in the store. All come from delivered orders." />
      <ListPanel list={list} searchable={false} noun="review" filters={[['status', 'Any status', Object.entries(REVIEW).map(([k, [, l]]) => [k, l])]]} empty={{ icon: Star, title: 'No reviews yet', text: 'Customers can review products after delivery.' }} columns={[
        ['Review', (r) => <div className="min-w-72 max-w-lg"><div className="flex flex-wrap items-center gap-2"><Stars value={r.rating} size="size-3.5" /><strong>{r.title}</strong></div><p className="mt-1 whitespace-pre-line break-words text-slate-600">{r.comment}</p></div>, 'align-top'],
        ['Product', (r) => <div className="min-w-36">{r.product ? <Link to={`/product/${r.product.slug}`} className="hover:text-royal">{r.product.name}</Link> : 'Deleted product'}<p className="text-xs text-muted">{r.order?.orderNumber}</p></div>, 'align-top'],
        ['Customer', (r) => <div className="whitespace-nowrap">{r.user?.name ?? 'Deleted account'}<p className="text-xs text-muted">{date(r.createdAt)}</p></div>, 'align-top'],
        ['Status', (r) => <Badge tone={REVIEW[r.status][0]}>{REVIEW[r.status][1]}</Badge>, 'align-top'],
        ['', (r) => <div className="flex justify-end gap-2">{r.status !== 'approved' && <Button size="sm" onClick={() => setStatus(r, 'approved')}>Approve</Button>}{r.status !== 'rejected' && <Button size="sm" variant="secondary" onClick={() => setStatus(r, 'rejected')}>Reject</Button>}<IconButton label="Delete review" className="hover:text-danger!" onClick={() => setDeleting(r)}><Trash2 className="size-4" /></IconButton></div>, 'align-top'],
      ]} />
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete this review?" confirmLabel="Delete review" action={async () => { await api.delete(`/admin/reviews/${deleting._id}`); toast.success('Review deleted.'); list.reload(); }}><p>The customer will be able to write a new one. This cannot be undone.</p></ConfirmDialog>
    </>
  );
}

const INQUIRY = { new: ['blue', 'New'], in_progress: ['amber', 'In progress'], closed: ['green', 'Closed'] };
function InquiryPanel({ inquiry: q, onSaved }) {
  const [form, setForm] = useState({ status: q.status, adminNote: q.adminNote });
  const [state, setState] = useState({ busy: false, error: '' });
  const save = async () => { setState({ busy: true, error: '' }); try { await api.patch(`/admin/inquiries/${q._id}`, form); onSaved(); } catch (e) { setState({ busy: false, error: e.message }); } };
  const rows = [['Email', <a key="e" className="text-royal hover:underline" href={`mailto:${q.email}`}>{q.email}</a>], ['Phone', q.phone && <a key="p" className="text-royal hover:underline" href={`tel:${q.phone}`}>{q.phone}</a>], ['Company', q.company], ['Product', q.product ? <Link key="l" className="text-royal hover:underline" to={`/product/${q.product.slug}`}>{q.product.name}</Link> : q.productName], ['Quantity', q.type === 'quote' && q.quantity], ['Received', dateTime(q.createdAt)]].filter(([, v]) => v);
  return (
    <div className="space-y-5 text-sm">
      <dl className="space-y-2">{rows.map(([k, v]) => <div key={k} className="flex gap-4"><dt className="w-24 shrink-0 text-muted">{k}</dt><dd className="min-w-0 break-words font-medium">{v}</dd></div>)}</dl>
      {q.message && <p className="whitespace-pre-line break-words rounded-lg bg-canvas p-4 leading-relaxed">{q.message}</p>}
      <Field label="Status" as="select" options={Object.entries(INQUIRY).map(([k, [, l]]) => [k, l])} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} />
      <Field label="Internal note" as="textarea" rows={3} maxLength={2000} value={form.adminNote} onChange={(e) => setForm({ ...form, adminNote: e.target.value })} />
      <FormError>{state.error}</FormError><Button loading={state.busy} onClick={save}>Save</Button>
    </div>
  );
}

export function Inquiries() {
  const list = useList('/admin/inquiries', ['type', 'status']);
  const toast = useToast();
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  return (
    <>
      <PageHeader title="Quotes & messages" />
      <ListPanel list={list} noun="message" placeholder="Search name, email, company or subject" filters={[['type', 'All types', [['quote', 'Quote requests'], ['contact', 'Messages']]], ['status', 'Any status', Object.entries(INQUIRY).map(([k, [, l]]) => [k, l])]]} empty={{ icon: MessageSquareText, title: 'No messages yet', text: 'Quotation requests and contact messages arrive here.' }} columns={[
        ['From', (q) => <div className="min-w-40"><p className="font-semibold">{q.name}</p><p className="text-xs text-muted">{q.company || q.email}</p></div>],
        ['Subject', (q) => <button type="button" className="line-clamp-2 min-w-48 text-left font-medium text-royal hover:underline" onClick={() => setViewing(q)}>{q.subject}</button>], ['Type', (q) => (q.type === 'quote' ? 'Quote' : 'Message')],
        ['Received', (q) => dateTime(q.createdAt), 'whitespace-nowrap text-muted'], ['Status', (q) => <Badge tone={INQUIRY[q.status][0]}>{INQUIRY[q.status][1]}</Badge>],
        ['', (q) => <div className="flex justify-end gap-1"><Button size="sm" variant="secondary" onClick={() => setViewing(q)}>Open</Button><IconButton label="Delete message" className="hover:text-danger!" onClick={() => setDeleting(q)}><Trash2 className="size-4" /></IconButton></div>],
      ]} />
      <Modal open={Boolean(viewing)} onClose={() => setViewing(null)} title={viewing?.subject}>{viewing && <InquiryPanel inquiry={viewing} onSaved={() => { setViewing(null); toast.success('Saved.'); list.reload(); }} />}</Modal>
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete this message?" confirmLabel="Delete message" action={async () => { await api.delete(`/admin/inquiries/${deleting._id}`); toast.success('Message deleted.'); list.reload(); }}><p>This cannot be undone.</p></ConfirmDialog>
    </>
  );
}
