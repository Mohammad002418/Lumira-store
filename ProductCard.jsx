import { LuBell, LuBellRing, LuEye, LuShoppingBag } from 'react-icons/lu';
import { useStore } from '../store.jsx';
import { formatUsd } from '../lib/format.js';
import { useTilt } from '../lib/useTilt.js';
import ProductImage from './ProductImage.jsx';

export default function ProductCard({ product }) {
  const { addToBasket, openOverlay, notified, toggleNotify } = useStore();
  const isNotified = notified.includes(product.id);
  const open = () => openOverlay('quickView', product.id);
  const { ref, handlers, style, spot } = useTilt({ max: 6, perspective: 1000, lift: 6 });

  return (
    <article ref={ref} {...handlers} style={style} data-testid="product-card" data-product-id={product.id} className="product-card relative bg-white rounded-3xl border border-slate-200/80 shadow-studio-card overflow-hidden flex flex-col justify-between group">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{ opacity: spot.on ? 1 : 0, background: `radial-gradient(450px circle at ${spot.x}px ${spot.y}px, rgba(37, 99, 235, 0.14), transparent 60%)` }}
      />
      <div>
        {/* light studio bay behind the photo */}
        <div className="relative aspect-4/3 studio-bay-surface border-b border-slate-100">
          {product.comingSoon && (
            <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold uppercase tracking-wider">
              Coming Soon
            </span>
          )}
          <button
            type="button"
            onClick={open}
            title="Quick specs"
            aria-label={`Quick specs for ${product.name}`}
            className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 px-3.5 min-h-9 rounded-full bg-slate-900/85 backdrop-blur-md text-white text-xs font-medium hover:bg-lumiraBlue sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 transition-all duration-300"
          >
            <LuEye className="w-3.5 h-3.5" aria-hidden="true" />
            Quick Specs
          </button>
          <button type="button" onClick={open} aria-label={`View ${product.name}`} className="w-full h-full p-5 flex items-center justify-center overflow-hidden">
            <ProductImage
              product={product}
              imgClassName="w-4/5 h-4/5 object-contain mix-blend-multiply group-hover:scale-105 group-hover:-translate-y-2 transition-transform duration-500 ease-out"
              artClassName="w-28 h-28"
            />
          </button>
        </div>

        <div className="p-5 pb-3">
          <span className="inline-block px-2.5 py-0.5 rounded-md bg-blue-50 text-lumiraBlue text-[11px] font-semibold">{product.category}</span>
          <h3 className="font-display font-bold text-base text-slate-900 group-hover:text-lumiraBlue transition-colors mt-2 line-clamp-1">
            <button type="button" onClick={open} className="text-left w-full line-clamp-1">{product.name}</button>
          </h3>
          <p className="text-xs text-slate-500 mt-1 line-clamp-1">{product.specs}</p>
          <div className="mt-3">
            {product.comingSoon ? (
              <span className="text-sm font-medium text-slate-400">Price coming soon</span>
            ) : (
              <div className="font-display text-lg font-extrabold text-lumiraBlue">
                {formatUsd(product.price)}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 pt-2">
        {product.comingSoon ? (
          <button
            type="button"
            onClick={() => toggleNotify(product.id)}
            aria-pressed={isNotified}
            className={`w-full py-2.5 px-4 rounded-full text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${isNotified ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600 hover:border-lumiraBlue hover:text-lumiraBlue'}`}
          >
            {isNotified ? <LuBellRing className="w-3.5 h-3.5" /> : <LuBell className="w-3.5 h-3.5" />}
            <span>{isNotified ? 'Alert Set • Coming Soon' : 'Notify Me'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => addToBasket(product.id)}
            className="w-full py-2.5 px-4 rounded-full bg-slate-900 group-hover:bg-[#2563EB] text-white text-xs font-semibold transition-all duration-300 shadow-sm group-hover:shadow-[0_8px_20px_-4px_rgba(37,99,235,0.5)] active:scale-95 flex items-center justify-center gap-1.5"
          >
            <LuShoppingBag className="w-3.5 h-3.5" />
            <span>Add to Basket</span>
          </button>
        )}
      </div>
    </article>
  );
}
