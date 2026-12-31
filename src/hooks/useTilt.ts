import { useEffect } from 'react';

/** [data-tilt] wali cheezein mouse ya ungli ki taraf halka sa jhukti hain. */
export function useTilt() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let now: HTMLElement | null = null;
    const flat = () => {
      now?.style.removeProperty('--tx');
      now?.style.removeProperty('--ty');
      now = null;
    };
    const move = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('[data-tilt]') ?? null;
      if (el !== now) flat();
      if (!el) return;
      now = el;
      const b = el.getBoundingClientRect();
      el.style.setProperty(
        '--ty',
        `${(((e.clientX - b.left) / b.width - 0.5) * 12).toFixed(1)}deg`,
      );
      el.style.setProperty(
        '--tx',
        `${((0.5 - (e.clientY - b.top) / b.height) * 12).toFixed(1)}deg`,
      );
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointercancel', flat);
    addEventListener('pointerup', flat);
    return () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointercancel', flat);
      removeEventListener('pointerup', flat);
    };
  }, []);
}
