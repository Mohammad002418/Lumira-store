import { StoreProvider } from './store.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import CategoryBento from './components/CategoryBento.jsx';
import Catalog from './components/Catalog.jsx';
import ValueStrip from './components/ValueStrip.jsx';
import Footer from './components/Footer.jsx';
import QuickViewModal from './components/QuickViewModal.jsx';
import BasketDrawer from './components/BasketDrawer.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import OrdersModal from './components/OrdersModal.jsx';
import ContactModal from './components/ContactModal.jsx';
import Toasts from './components/Toasts.jsx';

export default function App() {
  return (
    <StoreProvider>
      <div id="top" className="min-h-screen bg-studioCanvas text-slate-900 font-sans antialiased">
        <a href="#all-products" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-full focus:bg-lumiraBlue focus:text-white focus:text-sm focus:font-semibold">
          Skip to products
        </a>
        <Header />
        <Hero />
        <CategoryBento />
        <Catalog />
        <ValueStrip />
        <Footer />
      </div>
      <QuickViewModal />
      <BasketDrawer />
      <CheckoutModal />
      <OrdersModal />
      <ContactModal />
      <Toasts />
    </StoreProvider>
  );
}
