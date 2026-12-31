import { useEffect, type RefObject } from 'react';
import { LAYERS, STACK } from '../lib/layers';
import { mix, onScroll, step } from './useScroll';

/** Khulna, thehrna, band hona: screen ki lambai mein. CSS ka --pin isi ke barabar hai. */
const HOLD = [1.18, 1.52] as const;
const BACK = 2.7;

/** Hostel Paratha: scroll par parat dar parat khulta hai, phir band. */
export function useUnfold(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const track = ref.current;
    if (!track) return;
    const $ = (s: string) => track.querySelector<HTMLElement>(s)!;
    const stage = $('.stage');
    const layers = [...track.querySelectorAll<HTMLElement>('.lay')].reverse();
    const tags = [...track.querySelectorAll<HTMLElement>('.tag')];
    const shade = $('.shade');
    const title = $('h2');
    const about = $('.about2');
    const buy = $('.buy2');
    const bar = document.querySelector<HTMLElement>('.nav');

    let W = 0;
    let H = 0;
    let pinned = true;
    let wide = true;
    let shut = { u: 0.4, x: 0, top: 0, floor: 0 };
    let open = shut;

    const measure = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      wide = W >= 900;
      pinned = track.offsetHeight - H > 10;
      const names =
        Math.max(...tags.map((t) => t.lastElementChild!.clientWidth)) + (wide ? 60 : 30);
      const nav = (bar?.clientHeight ?? 77) + 14;
      const top = wide ? nav : title.offsetTop + title.offsetHeight + 14;
      const low = wide ? H - 28 : buy.offsetTop - 14;
      const text = wide ? low : about.offsetTop - 14;
      const floor = pinned ? low : text;
      const room = wide ? W * 0.52 : W - 24;
      const mid = wide ? W * 0.7 : W / 2;

      const us = Math.min(room / STACK.w, (text - top) / STACK.shut, 1);
      shut = { u: us, x: mid, top, floor: text };
      const uo = Math.min((room - names) / STACK.w, (floor - top) / STACK.open, 0.8);
      open = { u: uo, x: mid - names / 2, top, floor };
    };

    const draw = () => {
      const top = track.getBoundingClientRect().top;
      if (top > innerHeight * 1.2 || top < -track.offsetHeight - 50) return;
      const t = Math.max(0, -top / H);
      const s = !pinned ? HOLD[0] : t < HOLD[0] ? t : t < HOLD[1] ? HOLD[0] : BACK - t;
      const cam = step(s, 0.2, 1.05);
      const come = pinned ? step(1 - top / innerHeight, 0.15, 1) : 1;
      const ups = LAYERS.map((l, i) =>
        mix(l.shut, l.open, step(s, 0.25 + i * 0.06, 0.8 + i * 0.06)),
      );
      // jitna khul chuka hai utni jagah: na naam par chadhe na button par
      const tall = STACK.base - ups[0];
      const roof = shut.top;
      const floor = mix(shut.floor, open.floor, step(s, 0.2, 0.5));
      const u =
        Math.min(shut.u * (open.u / shut.u) ** cam, (floor - roof) / tall) * mix(0.7, 1, come);
      const x = mix(shut.x, open.x, cam);
      const y = (roof + floor) / 2 + (tall / 2 - STACK.base) * u;

      layers.forEach((el, i) => {
        const l = LAYERS[i];
        const up = ups[i];
        el.style.transform = `translate3d(${x - (l.w / 2) * u}px, ${y + up * u}px, 0) scale(${(u * l.w) / 400})`;

        const tag = tags[i];
        const o = step(s, 0.88 + i * 0.05, 0.96 + i * 0.05);
        const left = x + (l.w / 2) * u + 8;
        const line = x + (STACK.w / 2) * u + (wide ? 50 : 22) - left;
        tag.style.transform = `translate3d(${left}px, ${y + (up + l.h * 0.5) * u}px, 0) translateY(-50%)`;
        tag.style.opacity = String(o);
        tag.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        const rule = tag.firstElementChild as HTMLElement;
        rule.style.width = `${line}px`;
        rule.style.transform = `scaleX(${o})`;
      });
      shade.style.transform = `translate3d(${x - 560 * u}px, ${y + (STACK.base + 40) * u}px, 0) scale(${(u * 1120) / 400})`;
      const say = wide || !pinned ? 1 : 1 - step(s, 0.22, 0.36);
      about.style.opacity = String(say);
      about.style.visibility = say < 0.01 ? 'hidden' : 'visible';
      stage.dataset.on = '';
    };

    const all = () => {
      measure();
      draw();
    };
    all();
    const watch = new ResizeObserver(all);
    watch.observe(stage);
    watch.observe(track);
    document.fonts?.ready.then(all);
    const stop = onScroll(draw);
    return () => {
      watch.disconnect();
      stop();
    };
  }, [ref]);
}
