import { CAFE } from '../config';
import { rupees } from '../lib/order';

const QUESTIONS: [string, string][] = [
  [
    'Delivery kahan tak hai?',
    `${CAFE.area} aur aas paas ke hostels tak. Delivery ${rupees(CAFE.deliveryFee)} hai. Door ho to WhatsApp par pooch lo.`,
  ],
  [
    'Kam se kam kitne ka order?',
    `Delivery ke liye ${rupees(CAFE.minDelivery)}. Pickup ya cafe mein baithne par koi had nahi.`,
  ],
  [
    'Payment kaise hogi?',
    'Cash, JazzCash ya Easypaisa. Order bhejte waqt chun lo, number WhatsApp par mil jayega.',
  ],
  [
    'Bara order ya party ho to?',
    '10 se zyada logon ka khana ho to WhatsApp par pehle bata do, taake sab garam aur aik sath mile.',
  ],
  [
    'Order confirm kaise hoga?',
    'Website se message WhatsApp par jata hai. Humara jawab aane par order pakka samjho.',
  ],
];

export function Faq() {
  return (
    <section className="faq" id="sawal">
      <div className="wrap">
        <h2>Aksar pooche jane wale sawal</h2>
        <div>
          {QUESTIONS.map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
