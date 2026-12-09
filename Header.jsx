import { useCallback, useEffect, useRef, useState } from 'react';
import SearchPanel from './SearchPanel.jsx';
import { LuBell, LuMenu, LuSearch, LuShoppingBag } from 'react-icons/lu';
import { useStore } from '../store.jsx';
import { scrollToId } from '../lib/format.js';

export default function Header() {
  const { query, setQuery, basketCount, notified, showAlertsSummary, openOverlay, resetFilters, menuOpen, setMenuOpen } = useStore();

  const [searchOpen, setSearchOpen] = useState(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const typingTimer = useRef(null);

  // Professional bar behaviour: compact + shadow after the page starts scrolling, plus a thin reading-progress line
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled((prev) => (prev === y > 8 ? prev : y > 8));
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  // while typing, bring the results into view (needed on phones where the grid is far below the search box)
  const onSearchInput = (value) => {
    setQuery(value);
    clearTimeout(typingTimer.current);
    if (!value.trim()) return;
    typingTimer.current = setTimeout(() => {
      const el = document.getElementById('all-products');
      if (!el) return;
      const target = 104;
      if (Math.abs(el.getBoundingClientRect().top - target) > 60) scrollToId('all-products');
    }, 350);
  };
  const goHome = (e) => {
    e.preventDefault();
    resetFilters();
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const goShop = (e) => {
    e.preventDefault();
    resetFilters();
    setMenuOpen(false);
    scrollToId('all-products');
  };
  const goContact = (e) => {
    e?.preventDefault?.();
    setMenuOpen(false);
    scrollToId('footer-contact');
  };
  const submitSearch = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollToId('all-products');
  };

  const NAV = 'px-3.5 py-2 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors';
  return (
    <header
      data-scrolled={scrolled ? 'true' : 'false'}
      className={`header-drop fixed top-0 inset-x-0 z-40 glass-header border-b border-white/10 transition-shadow duration-300 ${scrolled ? 'shadow-[0_10px_30px_-12px_rgba(2,10,40,0.65)]' : 'shadow-none'}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`flex items-center justify-between gap-2 sm:gap-4 transition-[height] duration-300 ${scrolled ? 'h-14 lg:h-16' : 'h-16 lg:h-[72px]'}`}>
          {/* Left: brand + primary navigation */}
          <div className="flex items-center gap-6 shrink-0">
            <a href="#top" onClick={goHome} aria-label="Lumira — home" className="flex items-center gap-2 sm:gap-2.5 group shrink-0">
              <img src="img/mark-light.png" alt="" width="31" height="36" className="h-8 sm:h-9 w-auto shrink-0 group-hover:scale-105 transition-transform" />
              <img src="img/wordmark-light.png" alt="Lumira" width="100" height="20" className="h-[18px] sm:h-5 w-auto shrink-0" />
            </a>
            <nav aria-label="Main" className="hidden md:flex items-center gap-1">
              <a href="#all-products" onClick={goShop} className="px-3.5 py-2 rounded-full text-sm font-semibold text-sky-300 bg-white/10 transition-colors">Shop</a>
              <button type="button" onClick={() => openOverlay('orders')} className={NAV}>My Orders</button>
              <button type="button" onClick={goContact} className={NAV}>Contact</button>
            </nav>
          </div>

          {/* Center: pill search (tablet and up) */}
          <form role="search" onSubmit={submitSearch} className="flex-1 max-w-md hidden lg:block">
            <div className="relative">
              <input
                type="text"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                aria-label="Search products"
                value={query}
                onChange={(e) => onSearchInput(e.target.value)}
                placeholder="Search phones, laptops, audio, gaming..."
                className="w-full bg-white/[0.07] hover:bg-white/10 focus:bg-white/[0.12] border border-white/10 focus:border-sky-400 rounded-full pl-4 pr-11 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-sky-400/15 transition-all"
              />
              <button type="submit" aria-label="Search" className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-lumiraBlue hover:bg-[#2563EB] text-white flex items-center justify-center transition-colors">
                <LuSearch className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

          {/* Right: currency, menu (mobile), restock alerts, basket */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <span className="hidden sm:inline-flex whitespace-nowrap items-center px-3 py-1.5 rounded-full bg-white/10 border border-white/10 text-xs font-bold text-slate-200" aria-label="Currency: US dollars">USD $</span>
            <button
              type="button"
              onClick={() => { setMenuOpen(false); setSearchOpen(true); }}
              aria-label="Open search"
              aria-haspopup="dialog"
              className="lg:hidden relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full bg-white/10 border border-white/15 text-white hover:bg-white/20 transition-colors"
            >
              <LuSearch className="w-4 h-4" />
              {query.trim() && <span data-testid="search-active-dot" className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-sky-400 border-2 border-[#0c2254]" />}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label="Menu"
              className="md:hidden w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full bg-white/10 text-slate-200 hover:bg-white/20"
            >
              <LuMenu className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={showAlertsSummary}
              title="Restock notifications"
              aria-label={`Restock notifications (${notified.length})`}
              className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full border border-white/15 bg-white/5 hover:bg-white/15 text-slate-200 transition-colors"
            >
              <LuBell className="w-4 h-4" />
              {notified.length > 0 && (
                <span data-testid="notify-badge" className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {notified.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => openOverlay('basket')}
              aria-label={`Basket, ${basketCount} ${basketCount === 1 ? 'item' : 'items'}`}
              className="relative flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 h-9 sm:h-10 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 hover:border-sky-300/60 text-white text-sm font-semibold transition-all"
            >
              <LuShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Basket</span>
              <span key={basketCount} data-testid="basket-count" className="pop px-1.5 py-0.5 min-w-[20px] rounded-full bg-lumiraBlue text-white text-[11px] font-bold text-center">{basketCount}</span>
            </button>
          </div>
        </div>

        {/* Mobile links */}
        {menuOpen && (
          <div id="mobile-menu" className="md:hidden pb-3 pt-1 border-t border-white/10 flex items-center gap-2">
            <a href="#all-products" onClick={goShop} className="flex-1 text-center min-h-11 flex items-center justify-center rounded-xl bg-white/10 text-sky-300 text-xs font-semibold">Shop</a>
            <button type="button" onClick={() => { setMenuOpen(false); openOverlay('orders'); }} className="flex-1 min-h-11 rounded-xl bg-white/5 text-slate-200 text-xs font-semibold">My Orders</button>
            <button type="button" onClick={goContact} className="flex-1 min-h-11 rounded-xl bg-white/5 text-slate-200 text-xs font-semibold">Contact</button>
          </div>
        )}
      </div>
      <div aria-hidden="true" className="absolute left-0 right-0 -bottom-px h-[2px] bg-white/5">
        <div ref={progressRef} className="h-full origin-left bg-linear-to-r from-lumiraBlue via-sky-400 to-cyan-400" style={{ transform: 'scaleX(0)', transition: 'transform 120ms linear' }} />
      </div>
      <SearchPanel open={searchOpen} onClose={closeSearch} />
    </header>
  );
}
