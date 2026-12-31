import { useRef, type CSSProperties } from 'react';
import { useProgress } from '../hooks/useScroll';

const POINTS = 24;
const at = (turn: number, r: number) => [
  50 + r * Math.sin(turn * 2 * Math.PI),
  50 - r * Math.cos(turn * 2 * Math.PI),
];

/** Aik paratha, sab ke hisse ke barabar kata hua: jis ne zyada khaya us ka tukra bara. */
export function Roti({ shares }: { shares: { name: string; owes: number }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useProgress(ref, 0.45);
  const eaters = shares.filter((s) => s.owes > 0);
  const total = eaters.reduce((sum, s) => sum + s.owes, 0);
  const parts = eaters.length ? eaters : [{ name: '', owes: 1 }];
  let from = 0;
  return (
    <div className="roti" ref={ref} role="img" aria-label="Paratha sab ke hisse mein kata hua">
      <img className="plate" src="./images/th-thali.webp" alt="" loading="lazy" />
      {parts.map((s, i) => {
        const size = s.owes / (total || 1);
        const start = from;
        const mid = start + size / 2;
        from += size;
        const [dx, dy] = parts.length > 1 ? at(mid, 5).map((v) => v - 50) : [0, 0];
        const edge = Array.from({ length: POINTS + 1 }, (_, k) =>
          at(start + (size * k) / POINTS, 72)
            .map((v) => `${v.toFixed(2)}%`)
            .join(' '),
        );
        const [lx, ly] = parts.length > 1 ? at(mid, 27) : [50, 50];
        const style = { '--dx': `${dx}%`, '--dy': `${dy}%` } as CSSProperties;
        return (
          <span key={i} className="tukra" style={style}>
            <img
              src="./images/th-lc.webp"
              alt=""
              loading="lazy"
              style={{ clipPath: `polygon(50% 50%, ${edge.join(', ')})` }}
            />
            {s.name && size > 0.07 && <b style={{ left: `${lx}%`, top: `${ly}%` }}>{s.name}</b>}
          </span>
        );
      })}
    </div>
  );
}
