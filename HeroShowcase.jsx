import { LuShoppingBag, LuSparkles } from 'react-icons/lu';
import { useStore } from '../store.jsx';
import { formatUsd } from '../lib/format.js';
import { useTilt } from '../lib/useTilt.js';

const HERO_PRODUCT_ID = 'technology-starter-bundle';

export default function HeroShowcase({ product }) {
  const { addToBasket, openOverlay } = useStore();
  const { ref, handlers, style, spot } = useTilt({ max: 5, perspective: 1200 });

  return (
    <div
      ref={ref}
      {...handlers}
      style={style}
      data-testid="hero-card"
      className="card-in relative rounded-[2rem] bg-white/[0.04] backdrop-blur-2xl border border-white/15 p-5 sm:p-7 shadow-[0_32px_80px_-16px_rgba(0,0,0,0.65)] overflow-hidden"
    >
      {/* cursor-following glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.on ? 1 : 0.45,
          background: `radial-gradient(520px circle at ${spot.on ? spot.x : 260}px ${spot.on ? spot.y : 180}px, rgba(56,189,248,0.22), rgba(99,102,241,0.12) 45%, transparent 70%)`,
        }}
      />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-5">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-[11px] font-bold uppercase tracking-widest">
          <LuSparkles className="w-3.5 h-3.5" aria-hidden="true" />
          Featured Flagship Bundle
        </span>
        <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
          In Stock • Ready to Ship
        </span>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* visual with hotspots */}
        <div className="md:col-span-12 relative rounded-2xl overflow-hidden border border-white/10 hero-visual-panel flex items-center justify-center p-3 sm:p-5">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_65%_at_50%_52%,rgba(186,215,255,0.55),rgba(96,165,250,0.18)_55%,transparent_75%)] pointer-events-none" />
          <div className="relative w-full float">
            <img
              src="img/hero-bundle.png"
              alt={product.name}
              width="2110"
              height="803"
              className="relative z-10 w-full h-auto object-contain drop-shadow-[0_18px_28px_rgba(2,6,23,0.55)] transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>
        </div>

        {/* details */}
        <div className="md:col-span-12 min-w-0 space-y-4 md:space-y-0 md:flex md:flex-wrap md:items-end md:justify-between md:gap-x-6 md:gap-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">{product.category}</span>
            <h2 className="font-display text-2xl sm:text-[1.7rem] font-extrabold text-white mt-1 leading-tight">{product.name}</h2>
            <p className="text-sm text-slate-300/90 mt-2 leading-relaxed">{product.specs}</p>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">Bundle Price</span>
              {product.discountPercent && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold uppercase tracking-widest">
                  {product.discountPercent}% OFF
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span data-testid="hero-price" className="font-display text-3xl font-extrabold text-white">{formatUsd(product.price)}</span>
              <span className="text-xs font-bold text-cyan-400">USD</span>
              {product.originalPrice && (
                <span className="text-sm font-medium text-slate-400 line-through decoration-slate-500">{formatUsd(product.originalPrice)}</span>
              )}
            </div>
            {product.savings && (
              <div className="mt-1 text-xs font-semibold text-emerald-300">You save {formatUsd(product.savings)} USD</div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => addToBasket(product.id)}
              className="flex-1 min-w-[150px] min-h-11 inline-flex items-center justify-center gap-2 px-4 py-3 whitespace-nowrap rounded-full btn-sheen bg-lumiraBlue hover:bg-[#2563EB] text-white text-sm font-bold shadow-[0_10px_25px_-5px_rgba(37,99,235,0.6)] transition-all active:scale-95"
            >
              <LuShoppingBag className="w-4 h-4" aria-hidden="true" />
              Add to Basket
            </button>
            <button
              type="button"
              onClick={() => openOverlay('quickView', product.id)}
              className="min-h-11 px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-semibold transition-all active:scale-95"
            >
              Specs
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export { HERO_PRODUCT_ID };
