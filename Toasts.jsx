import { useStore } from '../store.jsx';

export default function Toasts() {
  const { toasts } = useStore();
  return (
    <div role="status" aria-live="polite" className="fixed top-24 sm:top-auto sm:bottom-5 right-4 left-4 sm:right-auto sm:left-5 z-[60] flex flex-col items-center sm:items-start gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} data-testid="toast" className="anim-fade-up pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-lumiraNavy text-white text-xs font-semibold shadow-xl border border-white/10 max-w-full">
          <span className="w-2 h-2 rounded-full bg-lumiraBlue shrink-0" />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
