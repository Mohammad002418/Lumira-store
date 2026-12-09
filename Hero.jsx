import { LuArrowRight, LuCircleCheck, LuLayers, LuShieldCheck, LuTruck } from 'react-icons/lu';
import { useStore } from '../store.jsx';
import { PRODUCTS, getProduct } from '../data/products.js';
import { formatNumber, scrollToId } from '../lib/format.js';
import HeroShowcase, { HERO_PRODUCT_ID } from './HeroShowcase.jsx';

export default function Hero() {
  const { selectCategoryAndScroll, resetFilters } = useStore();
  const product = getProduct(HERO_PRODUCT_ID);

  return (
    <section id="top" className="relative hero-midnight text-white overflow-hidden pt-32 lg:pt-36 pb-14 sm:pb-20 lg:pb-24">
      <div aria-hidden="true" className="hero-grid-pan pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="orb-a pointer-events-none absolute -top-32 -left-24 w-[520px] h-[520px] bg-lumiraBlue/20 blur-[120px] rounded-full" />
      <div aria-hidden="true" className="orb-b pointer-events-none absolute -bottom-32 right-0 w-[480px] h-[480px] bg-indigo-500/15 blur-[130px] rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-6 sm:space-y-7">
            <h1 style={{ "--d": "100ms" }} className="rise font-display text-[2.6rem] sm:text-6xl lg:text-[3.6rem] font-extrabold tracking-tight text-white leading-[1.06]">
              Smart tech, <br />
              <span className="text-shine text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(90deg, #7dd3fc, #60a5fa, #818cf8, #7dd3fc)" }}>made simple.</span>
            </h1>

            <p style={{ "--d": "250ms" }} className="rise text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
              Phones, laptops, headphones, wearables and gaming gear — all in one place with transparent USD pricing and curated quality.
            </p>

            <div style={{ "--d": "400ms" }} className="rise flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#all-products"
                onClick={(e) => { e.preventDefault(); resetFilters(); scrollToId('all-products'); }}
                className="min-h-12 px-7 py-3.5 btn-sheen rounded-full bg-lumiraBlue hover:bg-[#2563EB] text-white font-bold text-sm sm:text-base transition-all shadow-[0_12px_30px_-6px_rgba(37,99,235,0.65)] active:scale-95 flex items-center gap-2.5"
              >
                <span>Shop now</span>
                <LuArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => selectCategoryAndScroll('All')}
                className="min-h-12 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/15 text-white border border-white/15 font-semibold text-sm sm:text-base backdrop-blur-md transition-all active:scale-95 flex items-center gap-2.5"
              >
                <LuLayers className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <span>Browse All</span>
              </button>
            </div>

            <ul style={{ "--d": "550ms" }} className="rise pt-5 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm text-slate-300 border-t border-white/10">
              <li className="flex items-center gap-2"><LuCircleCheck className="w-4 h-4 text-sky-400" aria-hidden="true" /> {formatNumber(PRODUCTS.length)} Curated Devices</li>
              <li className="flex items-center gap-2"><LuShieldCheck className="w-4 h-4 text-sky-400" aria-hidden="true" /> 2-Year Warranty</li>
              <li className="flex items-center gap-2"><LuTruck className="w-4 h-4 text-sky-400" aria-hidden="true" /> Express USA Delivery</li>
            </ul>
          </div>

          <div className="lg:col-span-7">
            <HeroShowcase product={product} />
          </div>
        </div>
      </div>
    </section>
  );
}
