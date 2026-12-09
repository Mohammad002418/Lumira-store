import { useState } from 'react';
import { useStore } from '../store.jsx';
import { validateEmail, validateMessage } from '../lib/format.js';
import Modal, { CloseButton } from './Modal.jsx';

const FIELD = 'w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-lumiraBlue';

function ContactBody() {
  const { closeOverlay, sendMessage, toast } = useStore();
  const [values, setValues] = useState({ email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: '' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const next = { email: validateEmail(values.email), message: validateMessage(values.message) };
    setErrors(next);
    if (next.email || next.message) {
      document.getElementById(next.email ? 'ct-email' : 'ct-message')?.focus();
      return;
    }
    setSending(true);
    await sendMessage({ email: values.email.trim(), message: values.message.trim() });
    setSending(false);
    closeOverlay();
    toast('Message sent! Lumira support will reply shortly.');
  };

  return (
    <div className="p-6 sm:p-8">
      <span className="text-xs font-semibold text-lumiraBlue uppercase tracking-wider">Customer Service</span>
      <h3 id="contact-title" className="font-display text-2xl font-extrabold text-slate-900 mt-1 mb-2">Contact Lumira</h3>
      <p className="text-sm text-slate-500 mb-5">Need help choosing hardware or checking a return? Message our Los Angeles support team.</p>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div>
          <label htmlFor="ct-email" className="block text-xs font-semibold text-slate-700 mb-1">Your Email</label>
          <input id="ct-email" type="email" maxLength={200} autoComplete="email" data-autofocus value={values.email} onChange={set('email')} placeholder="you@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'ct-email-error' : undefined} className={`${FIELD} ${errors.email ? 'border-rose-400' : 'border-slate-200'}`} />
          {errors.email && <p id="ct-email-error" role="alert" className="mt-1 text-[11px] font-medium text-rose-600">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="ct-message" className="block text-xs font-semibold text-slate-700 mb-1">How can we help?</label>
          <textarea id="ct-message" rows={3} maxLength={2000} value={values.message} onChange={set('message')} placeholder="Ask about product specs, warranty, or delivery..." aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'ct-message-error' : undefined} className={`${FIELD} ${errors.message ? 'border-rose-400' : 'border-slate-200'}`} />
          {errors.message && <p id="ct-message-error" role="alert" className="mt-1 text-[11px] font-medium text-rose-600">{errors.message}</p>}
        </div>
        <button type="submit" disabled={sending} className="w-full py-3 rounded-full bg-lumiraBlue hover:bg-lumiraBlueHover disabled:opacity-60 text-white font-semibold text-sm transition-all">
          {sending ? 'Sending…' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}

export default function ContactModal() {
  const { overlay, closeOverlay } = useStore();
  return (
    <Modal open={overlay.name === 'contact'} onClose={closeOverlay} labelledBy="contact-title" panelClassName="max-w-md max-h-[92vh] overflow-y-auto">
      <CloseButton onClick={closeOverlay} />
      <ContactBody />
    </Modal>
  );
}
