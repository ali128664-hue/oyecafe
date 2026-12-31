import { useRef } from 'react';
import { SIGNATURE_ID } from '../config';
import { useOrder } from '../hooks/useOrder';
import { useUnfold } from '../hooks/useUnfold';
import { LAYERS } from '../lib/layers';
import { isSoldOut, priceOf, rupees } from '../lib/order';

export function Signature() {
  const { change } = useOrder();
  const ref = useRef<HTMLElement>(null);
  useUnfold(ref);
  const gone = isSoldOut(SIGNATURE_ID);
  return (
    <section className="unfold" ref={ref}>
      <div className="stage">
        <span className="shade" />
        {LAYERS.map((l) => (
          <img
            key={l.id}
            className="lay"
            src={`./images/la-${l.id}.webp`}
            alt=""
            draggable={false}
          />
        )).reverse()}
        {LAYERS.map((l) => (
          <span className="tag" key={l.id} aria-hidden="true">
            <i />
            <b>{l.name}</b>
          </span>
        ))}
        <div className="t">
          <h2>Hostel Paratha</h2>
          <p className="about2">
            Do ande, cheese aur masala aloo, sab aik hi parathay mein. Do bande aram se khate hain.
          </p>
          <div className="buy2">
            <span className="rate num">{rupees(priceOf(SIGNATURE_ID))}</span>
            <button className="btn" disabled={gone} onClick={() => change(SIGNATURE_ID, 1)}>
              {gone ? 'Aaj khatam' : 'Order mein dalo'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
