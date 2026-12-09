import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { PRODUCTS, getProduct } from './data/products.js';
import { load, save, getDeviceId } from './lib/storage.js';
import { formatNumber, makeOrderId, scrollToId } from './lib/format.js';

export const TAX_RATE = 0.095; // estimated Los Angeles sales tax
import { fetchMyOrders, insertMessage, insertNotify, insertOrder, supabaseEnabled } from './lib/supabase.js';

const StoreContext = createContext(null);
export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
};

const MAX_QTY = 99;

// Read saved data defensively: unknown products, bad quantities or corrupted values are dropped.
const loadBasket = () => {
  const raw = load('basket', []);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((l) => l && typeof l.id === 'string')
    .map((l) => ({ id: l.id, qty: Math.min(MAX_QTY, Math.max(1, parseInt(l.qty, 10) || 1)) }))
    .filter((l) => {
      const p = getProduct(l.id);
      return p && !p.comingSoon;
    });
};
const loadNotified = () => {
  const raw = load('notified', []);
  return Array.isArray(raw) ? raw.filter((id) => getProduct(id)?.comingSoon) : [];
};
const loadOrders = () => {
  const raw = load('orders', []);
  return Array.isArray(raw) ? raw.filter((o) => o && typeof o.id === 'string' && Array.isArray(o.items)) : [];
};

const mergeOrders = (local, remote) => {
  const map = new Map(local.map((o) => [o.id, o]));
  for (const r of remote) {
    const existing = map.get(r.id);
    map.set(r.id, existing ? { ...existing, status: r.status, synced: true } : r);
  }
  return [...map.values()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

export function StoreProvider({ children }) {
  // ---- catalogue filters ----
  const [category, setCategory] = useState('All');
  const [query, setQueryRaw] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('featured');

  // ---- saved data ----
  const [basket, setBasket] = useState(loadBasket);
  const [notified, setNotified] = useState(loadNotified);
  const [orders, setOrders] = useState(loadOrders);

  // ---- overlays (only one open at a time) ----
  const [overlay, setOverlay] = useState({ name: null, productId: null });
  const [menuOpen, setMenuOpen] = useState(false);

  // ---- toasts ----
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  useEffect(() => { save('basket', basket); }, [basket]);
  useEffect(() => { save('notified', notified); }, [notified]);
  useEffect(() => { save('orders', orders); }, [orders]);

  const toast = useCallback((message) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-3), { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  // Orders that could not reach Supabase earlier are sent again when the store opens (if Supabase is configured).
  useEffect(() => {
    if (!supabaseEnabled) return;
    const pending = loadOrders().filter((o) => o.synced === false);
    pending.forEach(async (o) => {
      const res = await insertOrder({ ...o, deviceId: o.deviceId || getDeviceId() });
      if (res.ok) setOrders((list) => list.map((x) => (x.id === o.id ? { ...x, synced: true } : x)));
    });
  }, []);

  // ---- filters ----
  // searching always looks through the whole catalogue: it clears any category / availability filter that would hide results
  const setQuery = useCallback((value) => {
    setQueryRaw(value);
    if (value.trim()) { setCategory('All'); setInStockOnly(false); }
  }, []);
  const resetFilters = useCallback(() => {
    setCategory('All');
    setQueryRaw('');
    setInStockOnly(false);
    setSort('featured');
  }, []);
  const selectCategoryAndScroll = useCallback((name) => {
    setCategory(name);
    setOverlay({ name: null, productId: null });
    setMenuOpen(false);
    requestAnimationFrame(() => scrollToId('all-products'));
  }, []);

  // ---- overlays ----
  const openOverlay = useCallback((name, productId = null) => {
    setMenuOpen(false);
    setOverlay({ name, productId });
  }, []);
  const closeOverlay = useCallback(() => setOverlay({ name: null, productId: null }), []);

  // ---- basket ----
  const addToBasket = useCallback((id, qty = 1) => {
    const p = getProduct(id);
    if (!p || p.comingSoon) return;
    setBasket((list) => {
      const existing = list.find((l) => l.id === id);
      if (existing) return list.map((l) => (l.id === id ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l));
      return [...list, { id, qty: Math.min(MAX_QTY, qty) }];
    });
    toast(`Added ${p.name} to basket`);
  }, [toast]);
  const changeQty = useCallback((id, delta) => {
    setBasket((list) => list
      .map((l) => (l.id === id ? { ...l, qty: Math.min(MAX_QTY, l.qty + delta) } : l))
      .filter((l) => l.qty > 0));
  }, []);
  const removeFromBasket = useCallback((id) => setBasket((list) => list.filter((l) => l.id !== id)), []);

  const basketLines = useMemo(
    () => basket.map((l) => ({ ...l, product: getProduct(l.id) })).filter((l) => l.product),
    [basket],
  );
  const basketCount = basketLines.reduce((n, l) => n + l.qty, 0);
  const basketSubtotal = basketLines.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const basketTax = Math.round(basketSubtotal * TAX_RATE); // estimated Los Angeles sales tax
  const basketTotal = basketSubtotal + basketTax;

  // ---- notify me ----
  const toggleNotify = useCallback((id) => {
    const p = getProduct(id);
    if (!p) return;
    const isOn = notified.includes(id);
    setNotified((list) => (isOn ? list.filter((x) => x !== id) : [...list, id]));
    toast(isOn ? `Removed alert for ${p.name}` : `We'll notify you when ${p.name} arrives`);
    if (!isOn) insertNotify({ productId: id, deviceId: getDeviceId() });
  }, [notified, toast]);
  const showAlertsSummary = useCallback(() => {
    if (!notified.length) {
      toast('No restock alerts set yet. Click "Notify Me" on Coming Soon items.');
      return;
    }
    const names = notified.map((id) => getProduct(id)?.name).filter(Boolean).join(', ');
    toast(`Active alerts (${notified.length}): ${names}`);
  }, [notified, toast]);

  // ---- orders ----
  const placeOrder = useCallback(async (customer) => {
    if (!basketLines.length) return null;
    const order = {
      id: makeOrderId(),
      createdAt: new Date().toISOString(),
      status: 'Processing Dispatch',
      subtotal: basketSubtotal,
      tax: basketTax,
      total: basketTotal,
      items: basketLines.map((l) => ({ id: l.id, name: l.product.name, price: l.product.price, qty: l.qty })),
      customer,
      deviceId: getDeviceId(),
      synced: false,
    };
    const res = await insertOrder(order);
    order.synced = Boolean(res.ok);
    if (!res.ok && !res.skipped) console.warn('[Lumira] Order saved on this device only:', res.error);
    setOrders((list) => [order, ...list]);
    setBasket([]);
    return order;
  }, [basketLines, basketSubtotal, basketTax, basketTotal]);

  const refreshOrders = useCallback(async () => {
    if (!supabaseEnabled) return;
    const res = await fetchMyOrders(getDeviceId());
    if (res.ok) setOrders((local) => mergeOrders(local, res.data));
  }, []);

  const sendMessage = useCallback(async ({ email, message }) => {
    const res = await insertMessage({ email, message, deviceId: getDeviceId() });
    if (!res.ok && !res.skipped) console.warn('[Lumira] Message not delivered:', res.error);
    return res;
  }, []);

  const value = {
    PRODUCTS, formatNumber,
    category, setCategory, query, setQuery, inStockOnly, setInStockOnly, sort, setSort, resetFilters, selectCategoryAndScroll,
    overlay, openOverlay, closeOverlay, menuOpen, setMenuOpen,
    basketLines, basketCount, basketSubtotal, basketTax, basketTotal, addToBasket, changeQty, removeFromBasket,
    notified, toggleNotify, showAlertsSummary,
    orders, placeOrder, refreshOrders, sendMessage,
    toasts, toast,
  };
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
