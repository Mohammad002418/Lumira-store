import { useEffect, useRef } from 'react';
import { LuX } from 'react-icons/lu';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Accessible overlay: Escape closes it, Tab stays inside, page scroll is locked, focus returns to the button that opened it.
// variant="center" is a dialog; variant="drawer" slides in from the right (basket).
export default function Modal({ open, onClose, labelledBy, variant = 'center', panelClassName = '', children }) {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); return; }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);

    const focusTimer = setTimeout(() => {
      const target = panelRef.current && (panelRef.current.querySelector('[data-autofocus]') || panelRef.current.querySelector(FOCUSABLE));
      // never steal focus if the user (or a script) already focused something inside the dialog
      const inside = panelRef.current && panelRef.current.contains(document.activeElement);
      if (target && !inside) target.focus({ preventScroll: true });
    }, 30);

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      if (opener && typeof opener.focus === 'function' && document.contains(opener)) opener.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;

  if (variant === 'drawer') {
    return (
      <div className="fixed inset-0 z-50">
        <div onClick={onClose} className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm" aria-hidden="true" />
        <aside
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelledBy}
          className={`anim-slide-in absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col ${panelClassName}`}
        >
          {children}
        </aside>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm" aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`anim-fade-up relative z-10 w-full rounded-3xl bg-white border border-slate-200 shadow-2xl ${panelClassName}`}
      >
        {children}
      </div>
    </div>
  );
}

export function CloseButton({ onClick, className = 'absolute top-4 right-4 z-20 w-9 h-9' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close"
      className={`${className} rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors`}
    >
      <LuX className="w-4 h-4" />
    </button>
  );
}
