import { useCallback, useEffect, useRef, useState } from 'react';

// 3D tilt + spotlight. Mouse hover, and touch/pen drag on phones (touch-action: pan-y keeps vertical scrolling working).
// Off for reduced-motion users.
export function useTilt({ max = 6, perspective = 1000, lift = 0 } = {}) {
  const ref = useRef(null);
  const [s, setS] = useState({ rx: 0, ry: 0, x: 0, y: 0, on: false });
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const q = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(!q.matches);
    update();
    q.addEventListener?.('change', update);
    return () => q.removeEventListener?.('change', update);
  }, []);

  const onPointerMove = useCallback((e) => {
    if (!enabled || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    setS({
      rx: ((y - r.height / 2) / (r.height / 2)) * -max,
      ry: ((x - r.width / 2) / (r.width / 2)) * max,
      x, y, on: true,
    });
  }, [enabled, max]);

  const onPointerLeave = useCallback(() => setS((p) => ({ ...p, rx: 0, ry: 0, on: false })), []);

  const style = {
    transform: `perspective(${perspective}px) rotateX(${s.rx}deg) rotateY(${s.ry}deg) translateY(${s.on ? -lift : 0}px)`,
    transition: s.on
      ? 'transform 0.1s ease-out, border-color 0.3s ease, box-shadow 0.3s ease'
      : 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1), border-color 0.3s ease, box-shadow 0.3s ease',
    willChange: 'transform',
    touchAction: 'pan-y',
  };

  return { ref, handlers: { onPointerMove, onPointerLeave }, style, spot: s };
}
