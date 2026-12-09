import { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { LuArrowRight, LuSearch, LuSearchX, LuTrendingUp, LuX } from 'react-icons/lu';
import { PRODUCTS } from '../data/products.js';
import { matchesQuery } from '../lib/search.js';
import { formatUsd, scrollToId } from '../lib/format.js';
import { useStore } from '../store.jsx';

const POPULAR = ['iPhone', 'Laptop', 'Headphones', 'Watch', 'Camera', 'Gaming'];
const MAX_ROWS = 5;

// Phone / tablet search: opens from the magnifier in the navbar as a focused panel with
// popular searches, instant suggestions (photo, name, price) and a "view all results" action.
export default function SearchPanel({ open, onClose }) {
  const { query, setQuery, openOverlay } = useStore();
  const inputRef = useRef(null);

  // focus the field, lock page scroll behind the panel, close with Escape
  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => (query.trim() ? PRODUCTS.filter((p) => matchesQuery(p, query)) : []), [query]);
  if (!open) return null;

  const showAll = () => {
    onClose();
    setTimeout(() => scrollToId('all-products'), 60);
  };
  const submit = (e) => { e.preventDefault(); if (query.trim()) showAll(); };
  const openProduct = (id) => { onClose(); openOverlay('quickView', id); };
  const hasQuery = query.trim().length > 0;

  return createPortal(
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Search">
      <button type="button" aria-label="Close search" onClick={onClose} className="absolute inset-0 w-full h-full bg-slate-950/70 backdrop-blur-sm cursor-default" />
      <div className="relative mx-3 sm:mx-5 mt-3 rounded-3xl border border-white/15 bg-[#0c2254] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] anim-fade-up overflow-hidden max-h-[calc(100dvh-1.5rem)] flex flex-col">
        <form role="search" onSubmit={submit} className="flex items-center gap-2 p-3 sm:p-4 border-b border-white/10 shrink-0">
          <div className="relative flex-1 min-w-0">
            <LuSearch className="w-4 h-4 text-sky-300 absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              ref={inputRef}
              autoFocus
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              aria-label="Search products (mobile)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full h-12 rounded-2xl bg-white/[0.09] border border-white/15 focus:border-sky-400 focus:ring-4 focus:ring-sky-400/15 pl-11 pr-11 text-base text-white placeholder-slate-400 focus:outline-none transition-all"
            />
            {hasQuery && (
              <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); inputRef.current?.focus(); }} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center">
                <LuX className="w-4 h-4" />
              </button>
            )}
          </div>
          <button type="button" onClick={onClose} className="shrink-0 h-12 px-3 rounded-2xl text-sm font-semibold text-sky-300 hover:text-white hover:bg-white/10 transition-colors">
            Cancel
          </button>
        </form>

        <div className="overflow-y-auto overscroll-contain p-3 sm:p-4" data-testid="search-panel-body">
          {!hasQuery && (
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-3">
                <LuTrendingUp className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" /> Popular searches
              </div>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map((term) => (
                  <button key={term} type="button" onClick={() => setQuery(term)} className="px-4 min-h-10 rounded-full bg-white/[0.08] hover:bg-lumiraBlue border border-white/15 hover:border-lumiraBlue text-sm font-medium text-white transition-colors">
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {hasQuery && results.length > 0 && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2" data-testid="search-count">
                {results.length} {results.length === 1 ? 'result' : 'results'}
              </div>
              <ul className="space-y-1.5">
                {results.slice(0, MAX_ROWS).map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => openProduct(p.id)} data-testid="search-result" className="w-full flex items-center gap-3 p-2 rounded-2xl hover:bg-white/10 focus-visible:bg-white/10 text-left transition-colors">
                      <span className="w-14 h-14 shrink-0 rounded-xl bg-white overflow-hidden flex items-center justify-center">
                        {p.image ? <img src={p.image} alt="" width="56" height="56" loading="lazy" className="w-full h-full object-contain" /> : <LuSearch className="w-5 h-5 text-slate-400" aria-hidden="true" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-white truncate">{p.name}</span>
                        <span className="block text-xs text-slate-300/80 truncate">{p.category}</span>
                      </span>
                      <span className="shrink-0 text-sm font-bold text-sky-300">{p.comingSoon ? 'Soon' : formatUsd(p.price)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={showAll} data-testid="search-view-all" className="mt-3 w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-full bg-lumiraBlue hover:bg-[#2563EB] text-white text-sm font-bold shadow-[0_10px_25px_-5px_rgba(37,99,235,0.6)] transition-all active:scale-95">
                View all {results.length} {results.length === 1 ? 'result' : 'results'} <LuArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {hasQuery && results.length === 0 && (
            <div className="text-center py-6" data-testid="search-empty">
              <span className="mx-auto mb-3 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center"><LuSearchX className="w-6 h-6 text-sky-300" aria-hidden="true" /></span>
              <p className="text-sm font-semibold text-white">No results for “{query.trim()}”</p>
              <p className="text-xs text-slate-300/80 mt-1 mb-4">Check the spelling or try one of these:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {POPULAR.slice(0, 4).map((term) => (
                  <button key={term} type="button" onClick={() => setQuery(term)} className="px-4 min-h-10 rounded-full bg-white/[0.08] hover:bg-lumiraBlue border border-white/15 text-sm font-medium text-white transition-colors">{term}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
