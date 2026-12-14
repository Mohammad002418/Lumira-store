export const formatNumber = (n) => Number(n).toLocaleString('en-US');
export const formatUsd = (n) => `$${formatNumber(n)}`;

export const formatDate = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const makeOrderId = () => {
  const time = Date.now().toString(36).slice(-4).toUpperCase();
  const rand = Math.floor(Math.random() * 36 * 36).toString(36).toUpperCase().padStart(2, '0');
  return `LMR-${time}${rand}`;
};

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
};

// Validation used by the checkout and contact forms. Each returns an error message or '' when valid.
export const validateName = (v) => (v.trim().length >= 3 ? '' : 'Please enter your full name.');
export const validateAddress = (v) => (v.trim().length >= 8 ? '' : 'Please enter your city and street address.');
export const validateEmail = (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.');
export const validateMessage = (v) => (v.trim().length >= 10 ? '' : 'Please write at least 10 characters.');
