import { LuChevronRight } from 'react-icons/lu';
import { useStore } from '../store.jsx';
import { CATEGORIES, PRODUCTS } from '../data/products.js';
import Reveal from './Reveal.jsx';
import CategoryArt from './CategoryArt.jsx';

// One real product photo represents each department.
const COVER = {
  Phones: 'iphone-16-pro',
  Laptops: 'macbook-air-15-midnight',
  Tablets: 'premium-tablet-ipad-pro',
  Headphones: 'noise-cancelling-headphone-sony',
  Wearables: 'garmin-venu-smartwatch',
  Gaming: 'wireless-gaming-controller',
  Cameras: 'dslr-camera-sony-alpha',
  Computers: 'gaming-monitor-asus',
};

export default function CategoryBento() {
  const { category, selectCategoryAndScroll } = useStore();

  return (
    <section aria-labelledby="shop-by-category" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-6">
      <Reveal className="flex items-end justify-between mb-6">
        <div>
          <h2 id="shop-by-category" className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Shop by category</h2>
          <p className="text-sm text-slate-500 mt-1">Explore {CATEGORIES.length} curated hardware departments</p>
        </div>
        <button type="button" onClick={() => selectCategoryAndScroll('All')} className="text-xs font-semibold text-lumiraBlue hover:text-lumiraBlueHover flex items-center gap-1 min-h-11 pl-3 -mr-1">
          <span>View all {PRODUCTS.length} items</span>
          <LuChevronRight className="w-4 h-4" />
        </button>
      </Reveal>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-3 sm:gap-3.5">
        {CATEGORIES.map((cat, i) => {
          const active = category === cat.name;
          return (
            <Reveal key={cat.name} delay={i * 55} className="h-full">
            <button
              type="button"
              onClick={() => selectCategoryAndScroll(cat.name)}
              aria-pressed={active}
              className={`group w-full h-full hover:-translate-y-1 text-left p-2.5 sm:p-3 rounded-2xl bg-white border ${active ? 'border-lumiraBlue ring-2 ring-lumiraBlue/15 shadow-studio-hover' : 'border-slate-200/80 hover:border-lumiraBlue/40 shadow-studio-card'} transition-all flex flex-col items-center text-center`}
            >
              <div className="w-full aspect-square rounded-xl studio-bay-surface p-2 mb-3 flex items-center justify-center overflow-hidden">
                {COVER[cat.name] ? (
                  <img src={`img/products/${COVER[cat.name]}.jpg`} alt="" loading="lazy" width="200" height="200" className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-300" />
                ) : (
                  <CategoryArt category={cat.name} />
                )}
              </div>
              <span className="font-display font-bold text-xs text-slate-900 group-hover:text-lumiraBlue transition-colors">{cat.name}</span>
              <span className="text-[11px] text-slate-400 mt-0.5">{cat.count} {cat.count === 1 ? 'item' : 'items'}</span>
            </button>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
