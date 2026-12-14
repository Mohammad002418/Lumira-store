import { useEffect } from 'react';
import { LuPackage } from 'react-icons/lu';
import { useStore } from '../store.jsx';
import { formatDate, formatUsd } from '../lib/format.js';
import Modal, { CloseButton } from './Modal.jsx';

export default function OrdersModal() {
  const { overlay, closeOverlay, orders, refreshOrders } = useStore();
  const open = overlay.name === 'orders';

  // When Supabase is configured, pull the latest status of this browser's orders each time the list opens.
  useEffect(() => { if (open) refreshOrders(); }, [open, refreshOrders]);

  return (
    <Modal open={open} onClose={closeOverlay} labelledBy="orders-title" panelClassName="max-w-xl max-h-[85vh] overflow-y-auto">
      <CloseButton onClick={closeOverlay} />
      <div className="p-6 sm:p-8">
        <div className="flex items-center gap-2 text-lumiraBlue text-xs font-semibold uppercase tracking-wider">
          <LuPackage className="w-4 h-4" />
          <span>Order History</span>
        </div>
        <h3 id="orders-title" className="font-display text-2xl font-extrabold text-slate-900 mt-1 mb-5">My Orders</h3>

        {orders.length === 0 ? (
          <div data-testid="orders-empty" className="py-10 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto"><LuPackage className="w-6 h-6" /></div>
            <h4 className="font-display font-bold text-base text-slate-900">No orders yet</h4>
            <p className="text-xs text-slate-500">Orders you place will appear here.</p>
            <button type="button" data-autofocus onClick={closeOverlay} className="mt-2 px-5 py-2.5 rounded-full bg-lumiraBlue text-white text-xs font-semibold">Start Shopping</button>
          </div>
        ) : (
          <ul className="space-y-4">
            {orders.map((o) => (
              <li key={o.id} data-testid="order-card" className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display font-extrabold text-sm text-slate-900">#{o.id}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${o.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-lumiraBlue'}`}>{o.status}</span>
                </div>
                <p className="text-xs text-slate-600">{o.items.map((i) => `${i.name} (x${i.qty})`).join(' • ')}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-xs">
                  <span className="text-slate-400">{formatDate(o.createdAt)}</span>
                  <span className="font-display font-extrabold text-slate-900">{formatUsd(o.total)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
