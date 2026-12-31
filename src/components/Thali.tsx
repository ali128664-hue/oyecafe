import { useRef, type CSSProperties } from 'react';
import { useProgress } from '../hooks/useScroll';
import type { Basket } from '../types';

type Spot = [x: number, y: number, size: number];
/** Kitne parathay hon to kahan rakhne hain (fee sad). */
const PLATES: Spot[][] = [
  [],
  [[50, 50, 55]],
  [[38, 44, 45], [61, 57, 45]],
  [[39, 40, 39], [63, 46, 39], [46, 63, 39]],
  [[38, 38, 37], [62, 38, 37], [38, 62, 37], [62, 62, 37]],
  [[50, 32, 33], [68, 45, 33], [61, 66, 33], [39, 66, 33], [32, 45, 33]],
]; // prettier-ignore
const CUPS: Spot[] = [[84, 84, 28], [16, 84, 28], [84, 16, 28], [16, 16, 28]]; // prettier-ignore
const DRINKS = ['dp', 'kk'];

/**
 * Thali upar se. `drop`: scroll ke sath cheezein aik aik kar ke utarti hain.
 * Warna `items` badalne par khud aati jati hain (budget wala slider).
 */
export function Thali({ items, label, drop }: { items: Basket; label: string; drop?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useProgress(ref, 0.6);
  const all = Object.entries(items).flatMap(([id, n]) => Array<string>(n).fill(id));
  const cups = all.filter((id) => DRINKS.includes(id));
  const food = all.filter((id) => !DRINKS.includes(id));
  const spots = PLATES[food.length] ?? PLATES[5];

  const one = (key: string, i: number, id: string | undefined, [x, y, size]: Spot) => (
    <span
      key={key}
      className={id ? 'f' : 'f gone'}
      style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, '--i': i } as CSSProperties}
    >
      {id && (
        <img key={id} src={`./images/th-${id}.webp`} alt="" loading="lazy" draggable={false} />
      )}
    </span>
  );
  return (
    <span
      ref={ref}
      className={drop ? 'thali drop' : 'thali'}
      role="img"
      aria-label={label}
      style={{ '--n': all.length } as CSSProperties}
    >
      <span className="board">
        <img className="plate" src="./images/th-thali.webp" alt="" loading="lazy" />
        {PLATES[5].map((spare, i) => one(`f${i}`, i, food[i], spots[i] ?? spare))}
        {CUPS.map((spot, i) => one(`c${i}`, food.length + i, cups[i], spot))}
      </span>
    </span>
  );
}
