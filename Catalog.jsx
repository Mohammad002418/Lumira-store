import { useMemo } from 'react';
import { LuChevronDown, LuSearchX } from 'react-icons/lu';
import { useStore } from '../store.jsx';
import { CATEGORY_NAMES, PRODUCTS } from '../data/products.js';
import ProductCard from './ProductCard.jsx';
import Reveal from './Reveal.jsx';
import { matchesQuery } from '../lib/search.js';

const SORTS = [
  { value: 'featured', label: 'Sort: Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

export function filterProducts({ category, query, inStockOnly, sort }) {
  const list = PRODUCTS.filter((p) => {
    const matchCat = category === 'All' || p.category === category;
    const matchQuery = matchesQuery(p, query);
    const matchStock = !inStockOnly || !p.comingSoon;
    return matchCat && matchQuery && matchStock;
  });
  if (sort === 'price-asc') list.sort((a, b) => (a.price ?? 999999) - (b.price ?? 999999));
  else if (sort === 'price-desc') list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  return list;
}

export default function Catalog() {
  const { category, setCategory, query, inStockOnly, setInStockOnly, sort, setSort, resetFilters } = useStore();
  const list = useMemo(() => filterProducts({ category, query, inStockOnly, sort }), [category, query, inStockOnly, sort]);
  const hasFilters = category !== 'All' || query.trim() !== '' || inStockOnly;

  return (
    <main id="all-products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div className="flex items-baseline gap-3">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">All products</h2>
          <span data-testid="catalog-count" aria-live="polite" className="text-sm font-medium text-slate-500">{list.length} {list.length === 1 ? 'item' : 'items'}</span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setInStockOnly(!inStockOnly)}
            aria-pressed={inStockOnly}
            className={inStockOnly
              ? 'px-3.5 py-2.5 min-h-10 rounded-full bg-emerald-50 border border-emerald-300 text-xs font-semibold text-emerald-800 transition-all flex items-center gap-1.5'
              : 'px-3.5 py-2.5 min-h-10 rounded-full bg-white border border-slate-200 hover:border-lumiraBlue/50 text-xs font-semibold text-slate-600 transition-all flex items-center gap-1.5'}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Available Now</span>
          </button>

          <div className="relative">
            <label htmlFor="sort-select" className="sr-only">Sort products</label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="appearance-none bg-white border border-slate-200 hover:border-slate-300 rounded-full pl-4 pr-9 py-2.5 min-h-10 text-xs font-semibold text-slate-700 focus:outline-none focus:border-lumiraBlue"
            >
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <LuChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      <div role="group" aria-label="Filter by category" className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6">
        {['All', ...CATEGORY_NAMES].map((tab) => {
          const active = category === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setCategory(tab)}
              aria-pressed={active}
              className={`px-4 py-2.5 min-h-10 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${active ? 'bg-lumiraBlue text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'}`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {hasFilters && list.length > 0 && (
        <div data-testid="filter-notice" className="mb-6 px-4 py-3 rounded-2xl bg-blue-50/80 border border-blue-200/80 flex items-center justify-between gap-3 text-xs">
          <span className="font-medium text-slate-700">
            Showing {list.length} product{list.length === 1 ? '' : 's'} in {category}
            {query.trim() ? ` matching "${query.trim()}"` : ''}
            {inStockOnly ? ' (Available Now)' : ''}
          </span>
          <button type="button" onClick={resetFilters} className="font-semibold text-lumiraBlue hover:underline shrink-0">Clear filters</button>
        </div>
      )}

      {list.length > 0 ? (
        <div data-testid="products-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 70} className="h-full [&>article]:h-full">
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div data-testid="empty-state" className="py-20 px-6 text-center bg-white rounded-3xl border border-slate-200/80 shadow-studio-card space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <LuSearchX className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900">{query.trim() ? `No results for “${query.trim()}”` : 'No matching products found'}</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">Try a shorter word like “iphone”, “laptop” or “watch”, or reset the filters to see all {PRODUCTS.length} products.</p>
          <button type="button" onClick={resetFilters} className="px-5 py-2.5 rounded-full bg-lumiraBlue text-white text-xs font-semibold">Reset Filters</button>
        </div>
      )}
    </main>
  );
}
