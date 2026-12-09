import { LuArrowRight, LuMinus, LuPlus, LuShoppingBag, LuTrash2, LuX } from 'react-icons/lu';
import { useStore } from '../store.jsx';
import { formatUsd } from '../lib/format.js';
import { TAX_RATE } from '../store.jsx';
import Modal from './Modal.jsx';
import ProductImage from './ProductImage.jsx';

export default function BasketDrawer() {
  const { overlay, closeOverlay, openOverlay, basketLines, basketCount, basketSubtotal, basketTax, basketTotal, changeQty, removeFromBasket } = useStore();
  const open = overlay.name === 'basket';

  return (
    <Modal open={open} onClose={closeOverlay} labelledBy="basket-title" variant="drawer">
      <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <LuShoppingBag className="w-5 h-5 text-lumiraBlue" />
          <h3 id="basket-title" className="font-display text-lg font-extrabold text-slate-900">Your Basket</h3>
          <span data-testid="drawer-count" className="px-2 py-0.5 rounded-full bg-blue-50 text-lumiraBlue text-xs font-bold">{basketCount}</span>
        </div>
        <button type="button" onClick={closeOverlay} aria-label="Close basket" className="p-2 rounded-full hover:bg-slate-100 text-slate-500">
          <LuX className="w-5 h-5" />
        </button>
      </div>

      {basketLines.length === 0 ? (
        <div data-testid="basket-empty" className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
            <LuShoppingBag className="w-6 h-6" />
          </div>
          <h4 className="font-display font-bold text-base text-slate-900">Your basket is empty</h4>
          <p className="text-xs text-slate-500 max-w-xs">Browse our curated phones, laptops, headphones, and gaming hardware.</p>
          <button type="button" onClick={closeOverlay} className="px-5 py-2.5 rounded-full bg-lumiraBlue text-white text-xs font-semibold">Start Shopping</button>
        </div>
      ) : (
        <>
          <ul className="flex-1 overflow-y-auto p-6 space-y-4">
            {basketLines.map(({ product, qty }) => (
              <li key={product.id} data-testid="basket-line" data-product-id={product.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-xl studio-bay-surface p-2 flex items-center justify-center shrink-0 overflow-hidden">
                  <ProductImage product={product} imgClassName="w-full h-full object-contain mix-blend-multiply" artClassName="w-10 h-10" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-display font-bold text-sm text-slate-900 truncate">{product.name}</h4>
                  <p className="text-[11px] text-slate-500">{product.category} • {formatUsd(product.price)} each</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-display font-extrabold text-sm text-lumiraBlue">{formatUsd(product.price * qty)}</span>
                    <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-full px-2 py-0.5">
                      <button type="button" onClick={() => changeQty(product.id, -1)} aria-label={`Decrease quantity of ${product.name}`} className="text-slate-500 hover:text-slate-900 p-0.5"><LuMinus className="w-3 h-3" /></button>
                      <span data-testid="line-qty" className="text-xs font-bold w-4 text-center">{qty}</span>
                      <button type="button" onClick={() => changeQty(product.id, 1)} aria-label={`Increase quantity of ${product.name}`} className="text-slate-500 hover:text-slate-900 p-0.5"><LuPlus className="w-3 h-3" /></button>
                    </div>
                  </div>
                </div>
                <button type="button" onClick={() => removeFromBasket(product.id)} aria-label={`Remove ${product.name}`} className="text-slate-400 hover:text-rose-500 p-1">
                  <LuTrash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>

          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-4">
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span data-testid="basket-subtotal" className="font-semibold text-slate-800">{formatUsd(basketSubtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Est. tax (Los Angeles, {(TAX_RATE * 100).toFixed(1)}%)</span>
                <span data-testid="basket-tax" className="font-semibold text-slate-800">{formatUsd(basketTax)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Delivery (USA Express)</span>
                <span className="font-semibold text-emerald-600">FREE</span>
              </div>
              <div className="flex justify-between text-base font-display font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total (USD)</span>
                <span data-testid="basket-total" className="text-lumiraBlue">{formatUsd(basketTotal)}</span>
              </div>
              <p className="text-[11px] text-slate-400">Clear pricing in USD • Estimated sales tax included in total</p>
            </div>
            <button type="button" onClick={() => openOverlay('checkout')} className="w-full py-3.5 rounded-full bg-lumiraBlue hover:bg-lumiraBlueHover text-white font-semibold text-sm transition-all shadow-blue-glow flex items-center justify-center gap-2">
              <span>Proceed to Checkout</span>
              <LuArrowRight className="w-4 h-4" />
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
