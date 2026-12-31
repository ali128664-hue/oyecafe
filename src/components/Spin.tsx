import { useRef } from 'react';
import { useOrder } from '../hooks/useOrder';
import { useProgress } from '../hooks/useScroll';
import { fullName, nameOf } from '../lib/order';

/** Parathay jo scroll ke sath plate ki tarah ghoomte hain. Dabao to wahi item khulta hai. */
export function Spin() {
  const { setSheet } = useOrder();
  const ref = useRef<HTMLDivElement>(null);
  useProgress(ref);
  return (
    <div className="spin" ref={ref}>
      {['an', 'lc', 'al'].map((id) => (
        <button
          key={id}
          aria-label={fullName(id)}
          aria-haspopup="dialog"
          onClick={() => setSheet({ kind: 'item', id })}
        >
          <img src={`./images/th-${id}.webp`} alt="" loading="lazy" draggable={false} />
          <span>{nameOf(id)}</span>
        </button>
      ))}
    </div>
  );
}
