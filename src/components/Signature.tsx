import { SIGNATURE_ID } from '../config';
import { useOrder } from '../hooks/useOrder';
import { isSoldOut, priceOf, rupees } from '../lib/order';
import { Photo } from './Photo';

export function Signature() {
  const { change } = useOrder();
  const gone = isSoldOut(SIGNATURE_ID);
  return (
    <section className="star">
      <Photo
        name="hostel"
        alt="Hostel Paratha: do ande, cheese aur masala aloo"
        width={1300}
        height={731}
      />
      <div className="t">
        <h2>Hostel Paratha</h2>
        <p>
          Do ande, cheese aur masala aloo, sab aik hi parathay mein. Do bande aram se khate hain.
        </p>
        <div className="rate num">{rupees(priceOf(SIGNATURE_ID))}</div>
        <button className="btn" disabled={gone} onClick={() => change(SIGNATURE_ID, 1)}>
          {gone ? 'Aaj khatam' : 'Order mein dalo'}
        </button>
      </div>
    </section>
  );
}
