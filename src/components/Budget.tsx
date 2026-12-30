import { useState } from 'react';
import { BUDGET, COMBOS } from '../config';
import { useOrder } from '../hooks/useOrder';
import { comboBasket, comboPrice, describe, pickCombo, rupees } from '../lib/order';
import { Photo } from './Photo';

export function Budget() {
  const { setBasket } = useOrder();
  const [budget, setBudget] = useState(BUDGET.start);
  const combo = pickCombo(budget);
  const price = comboPrice(combo);
  const left = budget - price;

  return (
    <section className="bud" id="budget">
      <div className="wrap">
        <div>
          <h2>
            <label htmlFor="budget-slider">Aaj jeb mein kitne hain?</label>
          </h2>
          <div className="rs num">{rupees(budget)}</div>
          <input
            id="budget-slider"
            className="slider"
            type="range"
            min={BUDGET.min}
            max={BUDGET.max}
            step={BUDGET.step}
            value={budget}
            aria-valuetext={rupees(budget)}
            onChange={(e) => setBudget(Number(e.target.value))}
          />
          <p className="got" aria-live="polite">
            <b>
              {combo.title}: {rupees(price)}
              {combo.people > 1 && `, yani ${rupees(Math.round(price / combo.people))} fi banda`}
            </b>
            {describe(combo.items)}.{left > 0 && ` Bache ${rupees(left)}.`}
          </p>
          <a className="btn" href="#order" onClick={() => setBasket(comboBasket(combo))}>
            Yehi order karna hai
          </a>
        </div>
        <div className="shots">
          {COMBOS.map((c) => (
            <Photo
              key={c.image}
              name={c.image}
              alt={c === combo ? `${c.title} ki thali` : ''}
              className={c === combo ? 'on' : undefined}
              width={820}
              height={820}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
