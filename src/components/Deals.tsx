import { COMBOS } from '../config';
import { useOrder } from '../hooks/useOrder';
import { comboSoldOut, describe, rupees, totalOf } from '../lib/order';
import { Photo } from './Photo';

export function Deals() {
  const { basket, change } = useOrder();
  return (
    <section className="deals" id="deals">
      <div className="wrap">
        <h2>Deals</h2>
        <div className="dg">
          {COMBOS.map((combo) => {
            const { deal } = combo;
            if (!deal) return null;
            const full = totalOf(combo.items);
            const gone = comboSoldOut(combo);
            const inOrder = basket[deal.id] ?? 0;
            return (
              <article key={deal.id} className={gone ? 'd off' : 'd'}>
                <Photo name={combo.image} alt="" width={820} height={820} />
                <div>
                  <h3>{deal.name}</h3>
                  <p>{describe(combo.items)}</p>
                  <span className="pr num">
                    {rupees(deal.price)}
                    {full > deal.price && <s>{rupees(full)}</s>}
                  </span>
                  <button className="btn" disabled={gone} onClick={() => change(deal.id, 1)}>
                    {gone ? 'Aaj khatam' : inOrder ? `Aik aur (${inOrder})` : 'Order mein dalo'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
