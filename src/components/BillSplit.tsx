import { useState } from 'react';
import { CAFE, MENU } from '../config';
import { useStored } from '../hooks/useStored';
import { billMessage, exists, rupees, splitBill, whatsappLink } from '../lib/order';
import type { BillRow } from '../types';
import { Photo } from './Photo';

const SAMPLE: BillRow[] = [
  { key: 1, person: 'Ali', item: 'hp' },
  { key: 2, person: 'Ali', item: 'dp' },
  { key: 3, person: 'Hamza', item: 'al' },
  { key: 4, person: 'Hamza', item: 'kk' },
  { key: 5, person: 'Bilal', item: 're' },
];

export function BillSplit() {
  const [rows, setRows] = useStored<BillRow[]>('oye-bill', SAMPLE, (r) =>
    r.filter((x) => exists(x.item)),
  );
  const [delivery, setDelivery] = useStored('oye-bill-fee', String(CAFE.deliveryFee));
  const [copied, setCopied] = useState('');

  const shares = splitBill(rows, Number(delivery));
  const total = shares.reduce((sum, s) => sum + s.owes, 0);
  const text = billMessage(shares, Number(delivery));

  const edit = (key: number, part: Partial<BillRow>) =>
    setRows((all) => all.map((r) => (r.key === key ? { ...r, ...part } : r)));
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('Copy ho gaya');
    } catch {
      setCopied('Copy nahi hua, WhatsApp wala button dabao');
    }
    setTimeout(() => setCopied(''), 2500);
  };

  return (
    <section className="khata" id="hisaab">
      <div className="wrap">
        <div>
          <h2>Kis ne kitne dene hain?</h2>
          <p>
            Naam likho, item chuno. Delivery sab mein barabar bat jati hai, phir hisaab group mein
            bhej do.
          </p>
          <p>Ye naam misaal ke hain, mita kar apne likho.</p>
          <Photo
            className="mix"
            name="mix"
            alt="Do cup chai, aloo paratha aur lachha paratha"
            width={1300}
            height={867}
          />
        </div>
        <div>
          <div className="reg">
            {rows.map((r) => (
              <div className="r" key={r.key}>
                <input
                  aria-label="Naam"
                  placeholder="Naam"
                  value={r.person}
                  onChange={(e) => edit(r.key, { person: e.target.value })}
                />
                <select
                  aria-label="Item"
                  value={r.item}
                  onChange={(e) => edit(r.key, { item: e.target.value })}
                >
                  {MENU.map((s) => (
                    <optgroup key={s.id} label={s.title}>
                      {s.items.map((i) => (
                        <option key={i.id} value={i.id}>{`${i.name}, ${i.price}`}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <button
                  aria-label="Ye line hatao"
                  onClick={() => setRows((all) => all.filter((x) => x.key !== r.key))}
                >
                  ×
                </button>
              </div>
            ))}
            <div className="ln">
              <button
                onClick={() =>
                  setRows((all) => [
                    ...all,
                    { key: Math.max(0, ...all.map((x) => x.key)) + 1, person: '', item: 'dp' },
                  ])
                }
              >
                + Aur banda ya item
              </button>
            </div>
            <div className="ln">
              <label htmlFor="del">Delivery (Rs)</label>
              <input
                id="del"
                type="number"
                inputMode="numeric"
                min={0}
                value={delivery}
                onChange={(e) => setDelivery(e.target.value)}
              />
            </div>
            <div className="owed" aria-live="polite">
              {shares.map((s) => (
                <div className="ln owe" key={s.name}>
                  <span>{s.name}</span>
                  <span>{rupees(s.owes)}</span>
                </div>
              ))}
              <div className="ln">
                <span>Sab ka total</span>
                <b>{rupees(total)}</b>
              </div>
            </div>
          </div>
          <div className="act">
            <a className="btn" href={whatsappLink(text)}>
              Group mein bhejo
            </a>
            <button className="btn alt" onClick={copy}>
              {copied || 'Hisaab copy karo'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
