import { useState } from 'react';
import { LuCheck } from 'react-icons/lu';
import { useStore } from '../store.jsx';
import { formatUsd, validateAddress, validateName } from '../lib/format.js';
import Modal, { CloseButton } from './Modal.jsx';

const FIELD = 'w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-lumiraBlue';

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-[11px] font-medium text-rose-600">{error}</p>}
    </div>
  );
}

// Mounted only while the modal is open, so the form always starts clean.
function CheckoutBody() {
  const { closeOverlay, openOverlay, basketLines, basketTotal, placeOrder } = useStore();
  const [values, setValues] = useState({ name: '', address: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: '' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const next = { name: validateName(values.name), address: validateAddress(values.address) };
    setErrors(next);
    if (Object.values(next).some(Boolean)) {
      const firstBad = ['name', 'address'].find((k) => next[k]);
      document.getElementById(`co-${firstBad}`)?.focus();
      return;
    }
    setSubmitting(true);
    const order = await placeOrder({ name: values.name.trim(), address: values.address.trim() });
    setSubmitting(false);
    if (order) setConfirmed(order);
  };

  if (confirmed) {
    return (
      <div className="p-6 sm:p-8 text-center py-10 space-y-4" data-testid="checkout-success">
        <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
          <LuCheck className="w-7 h-7" />
        </div>
        <h3 id="checkout-title" className="font-display text-2xl font-extrabold text-slate-900">Order Confirmed!</h3>
        <p className="text-sm text-slate-500">
          Order <span data-testid="confirmed-order-id" className="font-bold text-slate-900">#{confirmed.id}</span> has been scheduled for delivery. Track it anytime in <strong>My Orders</strong>.
        </p>
        <div className="pt-2 flex gap-2.5 justify-center">
          <button type="button" data-autofocus onClick={() => openOverlay('orders')} className="px-5 py-2.5 rounded-full bg-lumiraBlue text-white text-xs font-semibold">View My Orders</button>
          <button type="button" onClick={closeOverlay} className="px-5 py-2.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">Continue Shopping</button>
        </div>
      </div>
    );
  }

  if (!basketLines.length) {
    return (
      <div className="p-6 sm:p-8 text-center space-y-3">
        <h3 id="checkout-title" className="font-display text-xl font-extrabold text-slate-900">Your basket is empty</h3>
        <p className="text-sm text-slate-500">Add a product before checking out.</p>
        <button type="button" data-autofocus onClick={closeOverlay} className="px-5 py-2.5 rounded-full bg-lumiraBlue text-white text-xs font-semibold">Start Shopping</button>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8">
      <span className="text-xs font-semibold text-lumiraBlue uppercase tracking-wider">Simple Checkout</span>
      <h3 id="checkout-title" className="font-display text-2xl font-extrabold text-slate-900 mt-1 mb-5">Confirm Delivery Details</h3>

      <form onSubmit={submit} noValidate className="space-y-4">
        <Field id="co-name" label="Full Name" error={errors.name}>
          <input id="co-name" type="text" maxLength={120} autoComplete="name" data-autofocus value={values.name} onChange={set('name')} placeholder="e.g. John Carter" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'co-name-error' : undefined} className={`${FIELD} ${errors.name ? 'border-rose-400' : 'border-slate-200'}`} />
        </Field>
        <Field id="co-address" label="City & Address" error={errors.address}>
          <input id="co-address" type="text" maxLength={300} autoComplete="street-address" value={values.address} onChange={set('address')} placeholder="e.g. 123 Sunset Blvd, Los Angeles, CA" aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? 'co-address-error' : undefined} className={`${FIELD} ${errors.address ? 'border-rose-400' : 'border-slate-200'}`} />
        </Field>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600">Total Payable</span>
          <span data-testid="checkout-total" className="font-display text-xl font-extrabold text-lumiraBlue">{formatUsd(basketTotal)}</span>
        </div>

        <button type="submit" disabled={submitting} className="w-full py-3.5 rounded-full bg-lumiraBlue hover:bg-lumiraBlueHover disabled:opacity-60 text-white font-semibold text-sm transition-all shadow-blue-glow">
          {submitting ? 'Placing order…' : 'Confirm Order'}
        </button>
      </form>
    </div>
  );
}

export default function CheckoutModal() {
  const { overlay, closeOverlay } = useStore();
  const open = overlay.name === 'checkout';
  return (
    <Modal open={open} onClose={closeOverlay} labelledBy="checkout-title" panelClassName="max-w-md max-h-[92vh] overflow-y-auto">
      <CloseButton onClick={closeOverlay} />
      <CheckoutBody />
    </Modal>
  );
}
