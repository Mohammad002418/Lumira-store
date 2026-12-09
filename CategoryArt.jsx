import { useId } from 'react';

// Studio hardware illustrations. Used in the "Shop by category" tiles, and as the picture of a product
// that has no clean photo yet. Gradient ids are unique per instance (useId) so hidden copies never break visible ones.
const ART = {
  Phones: () => (
    <>
      <rect x="34" y="12" width="52" height="96" rx="11" fill="#1E293B" stroke="#475569" strokeWidth="2" />
      <rect x="38" y="16" width="44" height="88" rx="8" fill="#0F172A" />
      <rect x="43" y="21" width="18" height="22" rx="5" fill="#334155" />
      <circle cx="48" cy="27" r="3.2" fill="#0F172A" stroke="#64748B" strokeWidth="1.2" />
      <circle cx="48" cy="36" r="3.2" fill="#0F172A" stroke="#64748B" strokeWidth="1.2" />
      <circle cx="56" cy="31.5" r="3.2" fill="#0F172A" stroke="#64748B" strokeWidth="1.2" />
      <rect x="52" y="19" width="16" height="3.5" rx="1.75" fill="#1E293B" />
    </>
  ),
  Laptops: (id) => (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1D63FF" />
          <stop offset="55%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <rect x="20" y="24" width="80" height="54" rx="6" fill="#1E293B" stroke="#475569" strokeWidth="2" />
      <rect x="24" y="28" width="72" height="46" rx="3" fill={`url(#${id})`} />
      <path d="M10 78h100l-6 10H16l-6-10z" fill="#94A3B8" />
      <rect x="50" y="78" width="20" height="3" rx="1.5" fill="#64748B" />
    </>
  ),
  Tablets: (id) => (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>
      <rect x="26" y="14" width="68" height="92" rx="9" fill="#1E293B" stroke="#475569" strokeWidth="2" />
      <rect x="31" y="19" width="58" height="82" rx="5" fill={`url(#${id})`} />
      <circle cx="60" cy="16.5" r="1.5" fill="#64748B" />
    </>
  ),
  Headphones: () => (
    <>
      <path d="M28 64C28 38 92 38 92 64" fill="none" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
      <path d="M32 60C32 41 88 41 88 60" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
      <rect x="18" y="56" width="18" height="34" rx="9" fill="#0F172A" stroke="#334155" strokeWidth="2" />
      <rect x="84" y="56" width="18" height="34" rx="9" fill="#0F172A" stroke="#334155" strokeWidth="2" />
      <rect x="33" y="60" width="5" height="26" rx="2.5" fill="#64748B" />
      <rect x="82" y="60" width="5" height="26" rx="2.5" fill="#64748B" />
    </>
  ),
  Wearables: () => (
    <>
      <rect x="45" y="12" width="30" height="24" rx="5" fill="#334155" />
      <rect x="45" y="84" width="30" height="24" rx="5" fill="#334155" />
      <rect x="34" y="30" width="52" height="60" rx="14" fill="#1E293B" stroke="#64748B" strokeWidth="2.5" />
      <rect x="39" y="35" width="42" height="50" rx="10" fill="#0F172A" />
      <circle cx="60" cy="60" r="14" fill="none" stroke="#1D63FF" strokeWidth="3" strokeDasharray="62 24" />
      <path d="M60 52v8l6 4" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </>
  ),
  Gaming: () => (
    <>
      <path d="M32 42h56c10 0 18 10 20 26 2 14-6 22-14 18l-12-10H38L26 86c-8 4-16-4-14-18 2-16 10-26 20-26z" fill="#1E293B" stroke="#475569" strokeWidth="2" />
      <path d="M36 53v12M30 59h12" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
      <circle cx="80" cy="54" r="2.8" fill="#1D63FF" />
      <circle cx="87" cy="60" r="2.8" fill="#38BDF8" />
      <circle cx="73" cy="60" r="2.8" fill="#94A3B8" />
      <circle cx="80" cy="66" r="2.8" fill="#64748B" />
    </>
  ),
  Cameras: () => (
    <>
      <rect x="18" y="34" width="84" height="56" rx="10" fill="#1E293B" stroke="#475569" strokeWidth="2" />
      <path d="M44 34l6-10h20l6 10" fill="#334155" />
      <circle cx="60" cy="62" r="20" fill="#0F172A" stroke="#64748B" strokeWidth="3" />
      <circle cx="60" cy="62" r="12" fill="#1E293B" stroke="#1D63FF" strokeWidth="2" />
      <circle cx="88" cy="44" r="3" fill="#EF4444" />
    </>
  ),
  Computers: (id) => (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1D63FF" />
        </linearGradient>
      </defs>
      <rect x="14" y="20" width="92" height="58" rx="6" fill="#1E293B" stroke="#475569" strokeWidth="2" />
      <rect x="19" y="25" width="82" height="48" rx="3" fill={`url(#${id})`} />
      <path d="M52 78h16l4 16H48l4-16z" fill="#64748B" />
      <rect x="38" y="94" width="44" height="4" rx="2" fill="#475569" />
    </>
  ),
  Bundles: () => (
    <>
      <rect x="18" y="32" width="54" height="38" rx="5" fill="#1E293B" stroke="#1D63FF" strokeWidth="2" />
      <circle cx="84" cy="68" r="18" fill="#0F172A" stroke="#475569" strokeWidth="2.5" />
      <circle cx="84" cy="68" r="9" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.8" />
      <rect x="30" y="64" width="24" height="36" rx="5" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
    </>
  ),
};

export default function CategoryArt({ category, className = 'w-full h-full' }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const draw = ART[category] || ART.Phones;
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false">
      {draw(`grad-${id}`)}
    </svg>
  );
}
