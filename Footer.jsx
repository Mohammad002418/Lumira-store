import { LuMail, LuMapPin } from 'react-icons/lu';
import { useStore } from '../store.jsx';
import { scrollToId } from '../lib/format.js';

const LINK = 'hover:text-white transition-colors text-left';
export const STORE_EMAIL = 'mohamedtarigosman@gmail.com';
export const STORE_LOCATION = 'USA, Los Angeles';

export default function Footer() {
  const { openOverlay, selectCategoryAndScroll, resetFilters } = useStore();
  return (
    <footer id="footer-contact" className="bg-lumiraNavy text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <img src="img/mark-light.png" alt="" width="31" height="36" className="h-9 w-auto" />
              <img src="img/wordmark-light.png" alt="Lumira" width="100" height="20" className="h-5 w-auto" />
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Curated flagship hardware, and transparent USD pricing — phones, laptops, tablets, headphones, wearables, gaming gear and cameras.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-display font-bold text-xs text-white uppercase tracking-widest">Store Navigation</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><a href="#all-products" onClick={(e) => { e.preventDefault(); resetFilters(); scrollToId('all-products'); }} className={LINK}>Shop All Hardware</a></li>
              <li><button type="button" onClick={() => openOverlay('orders')} className={LINK}>My Orders &amp; Tracking</button></li>
              <li><button type="button" onClick={() => openOverlay('basket')} className={LINK}>View Shopping Basket</button></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="font-display font-bold text-xs text-white uppercase tracking-widest">Contact &amp; Location</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5 text-slate-300">
                <LuMapPin className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
                <span data-testid="store-location">{STORE_LOCATION}</span>
              </li>
              <li className="flex items-center gap-2.5 text-slate-300 break-all">
                <LuMail className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
                <a data-testid="store-email" href={`mailto:${STORE_EMAIL}`} className="hover:text-white transition-colors">{STORE_EMAIL}</a>
              </li>
              <li>
                <button type="button" onClick={() => openOverlay('contact')} className="mt-1 px-4 min-h-10 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition-colors">Contact us</button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Lumira Tech Store. All rights reserved.</p>
          <p>All prices listed in USD ($)</p>
        </div>
      </div>
    </footer>
  );
}
