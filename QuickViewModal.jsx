import { LuBell, LuBellRing, LuCheck } from 'react-icons/lu';
import { useStore } from '../store.jsx';
import { getProduct } from '../data/products.js';
import { formatUsd } from '../lib/format.js';
import Modal, { CloseButton } from './Modal.jsx';
import ProductImage from './ProductImage.jsx';

export default function QuickViewModal() {
  const { overlay, closeOverlay, addToBasket, notified, toggleNotify } = useStore();
  const open = overlay.name === 'quickView';
  const product = open ? getProduct(overlay.productId) : null;

  return (
    <Modal open={open && Boolean(product)} onClose={closeOverlay} labelledBy="quickview-title" panelClassName="max-w-3xl max-h-[90vh] overflow-y-auto">
      {product && (
        <>
          <CloseButton onClick={closeOverlay} />
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-6 studio-bay-surface p-8 flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-100 rounded-t-3xl md:rounded-tr-none md:rounded-l-3xl">
              <ProductImage
                product={product}
                lazy={false}
                imgClassName="w-56 h-56 object-contain mix-blend-multiply"
                artClassName="w-40 h-40"
              />
            </div>
            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-md bg-blue-50 text-lumiraBlue text-xs font-semibold">{product.category}</span>
                <h3 id="quickview-title" className="font-display text-2xl font-extrabold text-slate-900 mt-2">{product.name}</h3>
                <div className="mt-2">
                  {product.comingSoon ? (
                    <span className="text-sm font-semibold text-amber-600">Price coming soon</span>
                  ) : (
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="font-display text-2xl font-extrabold text-lumiraBlue">{formatUsd(product.price)}</span>
                      {product.originalPrice && (
                        <span className="text-sm font-medium text-slate-400 line-through">{formatUsd(product.originalPrice)}</span>
                      )}
                      {product.discountPercent && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold uppercase tracking-wider">{product.discountPercent}% OFF</span>
                      )}
                    </div>
                  )}
                  {product.savings && !product.comingSoon && (
                    <div className="mt-1 text-xs font-semibold text-emerald-600">You save {formatUsd(product.savings)} USD</div>
                  )}
                </div>
                {product.tagline && <p className="mt-3 text-sm text-slate-600">{product.tagline}</p>}
                <div className="mt-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Key Specifications</div>
                  {product.highlights ? (
                    <ul className="space-y-2">
                      {product.highlights.map((h) => (
                        <li key={h.title} className="text-sm text-slate-700">
                          <span aria-hidden="true">{h.icon}</span> <span className="font-semibold">{h.title}</span>
                          <span className="block text-xs text-slate-500 ml-6">{h.text}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-700 font-medium">{product.specs}</p>
                  )}
                </div>
                {product.closing && <p className="mt-3 text-xs font-semibold text-slate-600">{product.closing}</p>}
                <ul className="mt-4 space-y-2 text-xs text-slate-500">
                  <li className="flex items-center gap-2"><LuCheck className="w-4 h-4 text-lumiraBlue shrink-0" /> Official 24-Month Manufacturer Warranty</li>
                  <li className="flex items-center gap-2"><LuCheck className="w-4 h-4 text-lumiraBlue shrink-0" /> Clear USD pricing • estimated sales tax shown in basket</li>
                </ul>
              </div>

              <div className="pt-2">
                {product.comingSoon ? (
                  <button
                    type="button"
                    data-autofocus
                    onClick={() => toggleNotify(product.id)}
                    className="w-full py-3 rounded-full border border-slate-300 text-slate-800 font-semibold text-xs hover:border-lumiraBlue flex items-center justify-center gap-1.5"
                  >
                    {notified.includes(product.id) ? <LuBellRing className="w-3.5 h-3.5" /> : <LuBell className="w-3.5 h-3.5" />}
                    {notified.includes(product.id) ? 'Restock Alert Active' : 'Notify Me When Available'}
                  </button>
                ) : (
                  <button
                    type="button"
                    data-autofocus
                    onClick={() => { addToBasket(product.id); closeOverlay(); }}
                    className="w-full py-3.5 rounded-full bg-lumiraBlue hover:bg-lumiraBlueHover text-white font-semibold text-sm shadow-blue-glow"
                  >
                    Add to Basket — {formatUsd(product.price)}
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
