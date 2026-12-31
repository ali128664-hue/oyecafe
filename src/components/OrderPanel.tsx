import { useEffect, useRef, useState } from 'react';
import { CAFE, IS_DRAFT } from '../config';
import { useOpenNow } from '../hooks/useOpenNow';
import { useOrder } from '../hooks/useOrder';
import { hourLabel } from '../lib/hours';
import {
  checkOrder,
  countOf,
  deliveryFee,
  nameOf,
  newCode,
  priceOf,
  rupees,
  totalOf,
} from '../lib/order';
import type { OrderType } from '../types';

const TYPES: OrderType[] = ['Delivery', 'Pickup', 'Cafe mein'];
const TIMES = ['Abhi', '30 minute baad', '1 ghante baad', '2 ghante baad'];
const PAYMENTS = ['Cash', 'JazzCash', 'Easypaisa'];

export function OrderPanel() {
  const { table, basket, setBasket, last, form, update, change, notes, setSheet } = useOrder();
  const [error, setError] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const open = useOpenNow();

  const lines = Object.entries(basket);
  const fee = deliveryFee(basket, form, table);
  const canRepeat = !lines.length && countOf(last) > 0;

  // Kuch bhi badle to purani ghalti ka message hata do.
  useEffect(() => setError(''), [basket, form, table]);

  const review = () => {
    const problem = checkOrder(basket, form, table);
    setError(problem?.message ?? '');
    if (problem?.field === 'name') nameRef.current?.focus();
    if (problem?.field === 'address') addressRef.current?.focus();
    if (!problem) setSheet({ kind: 'review', code: newCode() });
  };

  if (!lines.length)
    return (
      <div className="slip">
        <h2>Aap ka order</h2>
        <p>Abhi khali hai. Menu ya deals se kuch chuno.</p>
        <div className="foot">
          {canRepeat && (
            <button className="btn" onClick={() => setBasket(last)}>
              Pichla order dohrao
            </button>
          )}
          <a className="btn" href="#menu" onClick={() => setSheet(null)}>
            Menu dekho
          </a>
          <a className="btn alt" href="#deals" onClick={() => setSheet(null)}>
            Deals dekho
          </a>
        </div>
      </div>
    );

  return (
    <div className="slip">
      <h2>Aap ka order</h2>
      <ul>
        {lines.map(([id, qty]) => (
          <li key={id}>
            <span>
              {qty} × {nameOf(id)}
              {notes[id]?.length > 0 && <em>{notes[id].join(', ')}</em>}
            </span>
            <span className="qty">
              <button
                className="link rm"
                aria-label={`${nameOf(id)} kam karo`}
                onClick={() => change(id, -1)}
              >
                −
              </button>
              <button
                className="link rm"
                aria-label={`${nameOf(id)} barhao`}
                onClick={() => change(id, 1)}
              >
                +
              </button>
              {rupees(priceOf(id) * qty)}{' '}
              <button
                className="link rm"
                aria-label={`${nameOf(id)} hatao`}
                onClick={() => change(id, -qty)}
              >
                ×
              </button>
            </span>
          </li>
        ))}
        {fee > 0 && (
          <li>
            <span>Delivery</span>
            <span>{rupees(fee)}</span>
          </li>
        )}
      </ul>
      <div className="sum num">
        <span>Total</span>
        <span>{rupees(totalOf(basket) + fee)}</span>
      </div>

      {!table && (
        <fieldset className="seg" aria-label="Order kaise chahiye">
          {TYPES.map((type) => (
            <label key={type}>
              <input
                type="radio"
                name="type"
                checked={form.type === type}
                onChange={() => update({ type })}
              />
              {type}
            </label>
          ))}
        </fieldset>
      )}

      <label htmlFor="who">Naam</label>
      <input
        id="who"
        ref={nameRef}
        autoComplete="given-name"
        value={form.name}
        onChange={(e) => update({ name: e.target.value })}
      />

      {!table && form.type === 'Delivery' && (
        <>
          <label htmlFor="where">Hostel ya address</label>
          <input
            id="where"
            ref={addressRef}
            autoComplete="street-address"
            placeholder="Hostel, block, kamra"
            value={form.address}
            onChange={(e) => update({ address: e.target.value })}
          />
        </>
      )}

      <div className={table ? undefined : 'two'}>
        {!table && (
          <div>
            <label htmlFor="when">Kab</label>
            <select id="when" value={form.when} onChange={(e) => update({ when: e.target.value })}>
              {TIMES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="pay">Payment</label>
          <select
            id="pay"
            value={form.payment}
            onChange={(e) => update({ payment: e.target.value })}
          >
            {PAYMENTS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      <label htmlFor="note">Khaas baat</label>
      <input
        id="note"
        placeholder="Cheeni kam, mirch zyada"
        value={form.note}
        onChange={(e) => update({ note: e.target.value })}
      />

      <p className="err" role="alert">
        {error}
      </p>
      <button className="btn" onClick={review}>
        Order check karo
      </button>
      {open === false && (
        <small>Abhi cafe band hai. Order {hourLabel(CAFE.openHour)} ke baad banega.</small>
      )}
      {IS_DRAFT && <small>Rates abhi sample hain.</small>}
    </div>
  );
}
