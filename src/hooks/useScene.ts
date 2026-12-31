import { useEffect, type RefObject } from 'react';
import { INGREDIENTS, NAME_X, STACK_TOP, SUNK } from '../lib/ingredients';

/** Photo ke naap (scripts/make-scene.py): cup ka upar, saucer ka neeche, chaurai. */
const TOP = 698;
const BOTTOM = 1320;
const HALF = 412;
/** Is se aage photo narm parne lagti hai. */
const SHARP = 1.12;
/** Kitni screen ka scroll. CSS mein .track ki lambai is se milti hai. */
const LENGTH = 4;
/** Har cheez apni jagah kab pohanchti hai, aur wapas kab dooba hoti hai. */
const RISE = [1.7, 2.62] as const;
const SINK = [3.3, 3.8] as const;
const POUR = [2.6, 2.82, 3.2, 3.36] as const;

const step = (t: number, a: number, b: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

interface Shot {
  u: number;
  x: number;
  y: number;
}
const between = (a: Shot, b: Shot, t: number): Shot => ({
  u: a.u * (b.u / a.u) ** t,
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
});

/**
 * Scroll = camera. Har frame seedha scroll ki jagah se banta hai, is liye ulta, tez ya ruk kar
 * scroll karne par kuch latakta nahi. Mouse sirf halki si gehrai deta hai.
 */
export function useScene(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const track = ref.current;
    if (!track) return;
    const $ = <T extends Element = HTMLElement>(s: string) => track.querySelector<T>(s)!;
    const $$ = (s: string) => [...track.querySelectorAll<HTMLElement>(s)];
    const hero = $('.hero');
    const wall = $('.wall');
    const names = [...track.querySelectorAll<SVGElement>('.name')];
    const rig = $('.rig');
    const whole = $('.whole');
    const stack = $('.stack');
    const items = $$('.stack img');
    const near = $$('.near img');
    const tags = $$('.tags span');
    const line = $('.closeline');
    const dusk = $('.dusk.low');
    const main = $('.btn.main');
    const quiet = $$('.say, .about, .cost, .btn.alt');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const low = matchMedia('(max-height: 559px)');
    const fine = matchMedia('(hover: hover) and (pointer: fine)');

    let W = 0;
    let H = 0;
    let start: Shot = { u: 1, x: 0, y: 0 };
    let close = start;
    let open = start;
    let sides: number[] = [];
    let frame = 0;
    const want = { x: 0, y: 0 };
    const mouse = { x: 0, y: 0 };

    const measure = () => {
      W = hero.clientWidth;
      H = hero.clientHeight;
      const u = parseFloat(getComputedStyle(whole).width) / 1024;
      const y = parseFloat(getComputedStyle(whole).top) + (TOP - 690) * u;
      start = { u, x: W / 2, y };
      const wide = W >= H;
      const nav = (document.querySelector('.nav')?.clientHeight ?? 77) + 10;
      const box = main.getBoundingClientRect();
      const floor = box.top - hero.getBoundingClientRect().top - 14;
      const tall = BOTTOM - TOP;

      sides = near.map((el) => (el.offsetLeft + el.offsetWidth / 2 < W / 2 ? -1 : 1));

      // qareeb ka shot
      line.style.cssText = '';
      if (wide) {
        const uc = Math.max(
          u,
          Math.min((0.75 * H) / tall, (0.64 * W) / 825, (floor - nav) / tall, SHARP),
        );
        close = { u: uc, x: W - W * 0.03 - HALF * uc, y: Math.max(nav, floor - tall * uc) };
        const left = parseFloat(getComputedStyle(hero).getPropertyValue('--pad')) || W * 0.05;
        line.style.left = `${left}px`;
        line.style.width = `${close.x - HALF * uc - left - 24}px`;
        line.style.top = `${nav + (floor - nav) * 0.3}px`;
      } else {
        const top = nav + 4;
        line.style.top = `${top}px`;
        const under = top + line.offsetHeight + 16;
        const uc = Math.max(u, Math.min((floor - under) / tall, W / 640, SHARP));
        close = { u: uc, x: W / 2 + 40 * uc, y: under + (floor - under - tall * uc) * 0.6 };
      }

      // khula hua shot
      const names_ = Math.max(...tags.map((t) => (t.lastElementChild as HTMLElement).offsetWidth));
      const span = BOTTOM - STACK_TOP;
      const uo = Math.min((floor - nav) / span, SHARP);
      // cup aur naam mil kar beech mein
      const right = Math.max(HALF, NAME_X - 498 + names_ / uo);
      const x = wide ? W / 2 : W / 2 - ((right - HALF) / 2) * uo;
      const spare = floor - nav - span * uo;
      open = { u: uo, x, y: nav + spare * 0.6 + (TOP - STACK_TOP) * uo };
    };

    const show = (el: HTMLElement | SVGElement, o: number) => {
      el.style.opacity = String(o);
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    };

    const draw = () => {
      const pinned = !still.matches && !low.matches;
      const t = pinned ? Math.min(LENGTH, Math.max(0, -track.getBoundingClientRect().top / H)) : 0;
      const mx = still.matches ? 0 : mouse.x;
      const my = still.matches ? 0 : mouse.y;

      const zoom = step(t, 0, 1.2);
      const cam =
        t < 1.5
          ? between(start, close, zoom)
          : t < 3.3
            ? between(close, open, step(t, 1.52, 2.05))
            : between(open, start, step(t, 3.4, LENGTH));
      const away = t < 1.5 ? zoom : 1 - step(t, 3.4, LENGTH);

      rig.style.transform = `translate3d(${cam.x - start.x + mx * 5}px, ${cam.y - start.y + my * 3}px, 0) scale(${cam.u / start.u})`;
      wall.style.transform = `translate3d(${mx * 1.2}px, ${my * 0.8}px, 0) scale(${1 + 0.06 * away})`;
      for (const n of names) {
        n.style.transform = `translate3d(${mx * 2.4}px, ${my * 1.5}px, 0) scale(${1 + 0.16 * away})`;
        show(n, 1 - step(away, 0.02, 0.3));
      }

      near.forEach((el, i) => {
        const side = sides[i];
        const depth = [22, 26, 13, 15][i];
        const out = away * W * (W >= H ? 0.36 : 0.7) * side;
        el.style.transform = `translate3d(${mx * depth + out}px, ${my * depth * 0.6 + away * H * 0.1}px, 0) scale(${1 + away * (0.4 + depth / 26)})`;
        show(el, 1 - step(away, 0.3, 0.8));
      });
      dusk.style.opacity = String(1 - step(away, 0, 0.25));
      for (const el of quiet) show(el, 1 - step(away, 0.02, 0.12));

      show(line, step(t, 0.98, 1.2) - step(t, 1.42, 1.54));

      // cheezein aik qataar mein chai se nikalti hain, aur usi raaste wapas; peeche wali zara dheere
      const deep = 1 - step(t, ...RISE) + step(t, ...SINK);
      items.forEach((el, i) => {
        if (i === items.length - 1) {
          // doodh dhaar ki tarah upar se girta hai
          const from = step(t, POUR[2], POUR[3]) * 100;
          const to = (1 - step(t, POUR[0], POUR[1])) * 100;
          el.style.clipPath = `inset(${from}% -5% ${to}% -5%)`;
          el.style.visibility = from > 99.5 || to > 99.5 ? 'hidden' : 'inherit';
          return;
        }
        el.style.transform = `translate3d(0, ${SUNK * start.u * deep * (1 + 0.05 * i)}px, 0)`;
      });
      show(stack, deep < 0.999 ? 1 : 0);

      tags.forEach((el, i) => {
        const p = INGREDIENTS[i];
        const from = 2.3 + i * 0.07;
        const o = step(t, from, from + 0.09) - step(t, 3.12, 3.2);
        const left = p.x + p.w + 14;
        el.style.transform = `translate3d(${cam.x + (left - 498) * cam.u}px, ${cam.y + (p.y + p.h / 2 - TOP) * cam.u}px, 0) translateY(-50%)`;
        el.style.width = `${(NAME_X - left) * cam.u}px`;
        show(el, o);
        (el.firstElementChild as HTMLElement).style.transform = `scaleX(${o})`;
      });
    };

    const tick = () => {
      frame = 0;
      const dx = want.x - mouse.x;
      const dy = want.y - mouse.y;
      if (Math.abs(dx) + Math.abs(dy) > 0.002) {
        mouse.x += dx * 0.07;
        mouse.y += dy * 0.07;
        frame = requestAnimationFrame(tick);
      }
      draw();
    };
    const ask = () => {
      frame ||= requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (still.matches || !fine.matches || e.pointerType !== 'mouse') return;
      if (track.getBoundingClientRect().bottom < 0) return;
      want.x = Math.max(-1, Math.min(1, 1 - (2 * e.clientX) / innerWidth));
      want.y = Math.max(-1, Math.min(1, 1 - (2 * e.clientY) / innerHeight));
      ask();
    };
    const resize = () => {
      measure();
      ask();
    };

    measure();
    draw();
    const watch = new ResizeObserver(resize);
    watch.observe(hero);
    document.fonts?.ready.then(resize);
    addEventListener('scroll', ask, { passive: true });
    addEventListener('pointermove', move, { passive: true });
    still.addEventListener('change', resize);
    low.addEventListener('change', resize);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      removeEventListener('scroll', ask);
      removeEventListener('pointermove', move);
      still.removeEventListener('change', resize);
      low.removeEventListener('change', resize);
    };
  }, [ref]);
}
