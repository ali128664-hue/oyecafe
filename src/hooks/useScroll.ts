import { useEffect, type RefObject } from 'react';

type Job = () => void;
const jobs = new Set<Job>();
let frame = 0;
const run = () => {
  frame = 0;
  for (const job of jobs) job();
};
const ask = () => {
  frame ||= requestAnimationFrame(run);
};

export const step = (t: number, a: number, b: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Poore page ka aik hi scroll listener. Har kaam seedha scroll ki jagah se, is liye ulta bhi chalta hai. */
export function onScroll(job: Job) {
  if (!jobs.size) {
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
  }
  jobs.add(job);
  ask();
  return () => {
    jobs.delete(job);
    if (jobs.size) return;
    removeEventListener('scroll', ask);
    removeEventListener('resize', ask);
  };
}

/**
 * --p: cheez screen mein neeche se aaye to 0, `end` tak pohanche to 1. --r: scroll ke sath ghoomna.
 * Harkat mana ho to kuch set nahi hota aur CSS ka tayar haal (1) rehta hai.
 */
export function useProgress(ref: RefObject<HTMLElement | null>, end = 0.35) {
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let last = '';
    return onScroll(() => {
      const box = el.getBoundingClientRect();
      const H = innerHeight;
      const middle = box.top + box.height / 2;
      const p = Math.min(1, Math.max(0, (H + box.height * 0.2 - middle) / (H * (1 - end))));
      const r = Math.max(-1, Math.min(2, (H - box.top) / H)) * 80;
      const now = `${p.toFixed(3)} ${r.toFixed(1)}`;
      if (now === last) return;
      last = now;
      el.style.setProperty('--p', p.toFixed(3));
      el.style.setProperty('--r', `${r.toFixed(1)}deg`);
    });
  }, [ref, end]);
}
