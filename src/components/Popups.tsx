import { useEffect, useRef, type ReactNode } from 'react';
import { CAFE, IS_DRAFT, PROMOS } from '../config';
import { useOrder, type Sheet } from '../hooks/useOrder';
import { isOpenAt, lahoreHour } from '../lib/hours';
import {
  comboSoldOut,
  countOf,
  dealOf,
  describe,
  fullName,
  itemOf,
  nameOf,
  optionsOf,
  orderMessage,
  rupees,
  totalOf,
  whatsappLink,
} from '../lib/order';
import { OrderPanel } from './OrderPanel';
import { Photo } from './Photo';
import { Thali } from './Thali';

/** Phone par neeche se aata hai, laptop par beech mein. */
function Dialog({
  label,
  className,
  onClose,
  children,
}: {
  label: string;
  className: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    document.documentElement.classList.add('locked');
    return () => {
      document.documentElement.classList.remove('locked');
      dialog?.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div>
        <button className="x" aria-label="Band karo" onClick={onClose}>
          ×
        </button>
        {children}
      </div>
    </dialog>
  );
}

function ItemPopup({ id }: { id: string }) {
  const { basket, change, notes, toggleNote, setSheet } = useOrder();
  const item = itemOf(id);
  if (!item) return null;
  const qty = basket[id] ?? 0;
  const done = () => {
    if (!qty) change(id, 1);
    setSheet(null);
  };
  return (
    <>
      <Photo
        name={`dish-${id}`}
        alt={fullName(id)}
        width={900}
        height={600}
        className="top"
        eager
      />
      <h2>{fullName(id)}</h2>
      <p>{item.note}</p>
      <div className="chips">
        {optionsOf(id).map((group) =>
          group.map((option) => (
            <button
              key={option}
              aria-pressed={notes[id]?.includes(option) ?? false}
              onClick={() => toggleNote(id, option, group)}
            >
              {option}
            </button>
          )),
        )}
      </div>
      <div className="foot">
        {qty > 0 && (
          <div className="st">
            <button aria-label="Kam karo" onClick={() => change(id, -1)}>
              −
            </button>
            <span>{qty}</span>
            <button aria-label="Barhao" onClick={() => change(id, 1)}>
              +
            </button>
          </div>
        )}
        <button className="btn" disabled={item.soldOut} onClick={done}>
          {item.soldOut
            ? 'Aaj khatam'
            : qty
              ? `Theek hai, ${rupees(item.price * qty)}`
              : `Order mein dalo, ${rupees(item.price)}`}
        </button>
      </div>
    </>
  );
}

function PromoPopup({ deal, title }: { deal: string; title: string }) {
  const { change, setSheet } = useOrder();
  const combo = dealOf(deal);
  if (!combo?.deal) return null;
  const full = totalOf(combo.items);
  return (
    <>
      <div className="top">
        <Thali items={combo.items} label="" />
      </div>
      <h2>{title}</h2>
      <p>
        {combo.deal.name}: {describe(combo.items)}.
      </p>
      <div className="pr num">
        {rupees(combo.deal.price)}
        {full > combo.deal.price && <s>{rupees(full)}</s>}
      </div>
      <div className="foot">
        <button
          className="btn"
          onClick={() => {
            change(deal, 1);
            setSheet(null);
          }}
        >
          Ye wali laga do
        </button>
        <button className="btn alt" onClick={() => setSheet(null)}>
          Abhi nahi
        </button>
      </div>
      {IS_DRAFT && <small>Rate abhi sample hai.</small>}
    </>
  );
}

/** WhatsApp ka *bold* aur _italic_ waisa hi dikhata hai jaisa message mein dikhega. */
const formatted = (text: string) =>
  text
    .split(/(\*[^*\n]+\*|_[^_\n]+_)/)
    .map((part, i) =>
      /^\*.+\*$/.test(part) ? (
        <b key={i}>{part.slice(1, -1)}</b>
      ) : /^_.+_$/.test(part) ? (
        <i key={i}>{part.slice(1, -1)}</i>
      ) : (
        part
      ),
    );

function ReviewPopup({ code }: { code: string }) {
  const { basket, form, table, notes, setLast, setSheet } = useOrder();
  const text = orderMessage(basket, form, table, notes, code);
  const link = whatsappLink(text, CAFE.whatsapp);
  return (
    <>
      <h2>Sab theek hai?</h2>
      <p>Ye message {CAFE.name} ko WhatsApp par jayega.</p>
      <div className="chat">
        <div>{formatted(text)}</div>
      </div>
      <div className="foot">
        <a
          className="btn wa"
          href={link}
          onClick={() => {
            setLast(basket);
            setSheet({ kind: 'sent', code, link });
          }}
        >
          WhatsApp par bhejo
        </a>
        <button className="btn alt" onClick={() => setSheet({ kind: 'cart' })}>
          Badalna hai
        </button>
      </div>
    </>
  );
}

function SentPopup({ code, link }: { code: string; link: string }) {
  const { clear, setSheet } = useOrder();
  return (
    <>
      <h2>WhatsApp mein Send dabaya?</h2>
      <p>
        Order #{code} tab hi pohanchega jab aap WhatsApp mein Send dabao. Humara jawab aate hi pakka
        samjho.
      </p>
      <div className="foot">
        <button
          className="btn"
          onClick={() => {
            clear();
            setSheet(null);
          }}
        >
          Haan, bhej diya
        </button>
        <a className="btn alt" href={link}>
          Dobara kholo
        </a>
      </div>
    </>
  );
}

/** Din mein aik dafa, 8 second baad, aur sirf jab banda kuch kar na raha ho. */
function usePromo() {
  const { table, basket, sheet, setSheet } = useOrder();
  const busy = Boolean(table) || countOf(basket) > 0 || sheet !== null;
  useEffect(() => {
    if (busy) return;
    let id: ReturnType<typeof setTimeout>;
    const offer = () => {
      const hour = lahoreHour();
      const promo = PROMOS.findLast((p) => hour >= p.from);
      const combo = promo && dealOf(promo.deal);
      const today = new Date().toDateString();
      if (!promo || !combo || comboSoldOut(combo) || !isOpenAt(hour)) return;
      if (document.activeElement?.matches('input, select')) return;
      // Scene ke beech mein nahi: banda us se aage nikal aaye tab.
      if (
        (document.querySelector('.track')?.getBoundingClientRect().bottom ?? 0) >
        innerHeight * 0.6
      ) {
        id = setTimeout(offer, 3000);
        return;
      }
      try {
        if (localStorage.getItem('oye-promo') === today) return;
        localStorage.setItem('oye-promo', today);
      } catch {
        return;
      }
      setSheet({ kind: 'promo', deal: promo.deal, title: promo.title });
    };
    id = setTimeout(offer, 8000);
    return () => clearTimeout(id);
  }, [busy, setSheet]);
}

const LABEL = (s: Sheet) =>
  ({
    item: s.kind === 'item' ? nameOf(s.id) : '',
    cart: 'Aap ka order',
    promo: 'Deal',
    review: 'Order check karo',
    sent: 'Order bhejna',
  })[s.kind];

export function Popups() {
  const { sheet, setSheet } = useOrder();
  usePromo();
  // Purane #order wale link bhi cart kholein.
  useEffect(() => {
    if (location.hash === '#order') setSheet({ kind: 'cart' });
  }, [setSheet]);
  if (!sheet) return null;
  return (
    <Dialog
      key={sheet.kind}
      label={LABEL(sheet)}
      className={sheet.kind === 'cart' ? 'sheet cart' : 'sheet'}
      onClose={() => setSheet(null)}
    >
      {sheet.kind === 'cart' && <OrderPanel />}
      {sheet.kind === 'item' && <ItemPopup id={sheet.id} />}
      {sheet.kind === 'promo' && <PromoPopup deal={sheet.deal} title={sheet.title} />}
      {sheet.kind === 'review' && <ReviewPopup code={sheet.code} />}
      {sheet.kind === 'sent' && <SentPopup code={sheet.code} link={sheet.link} />}
    </Dialog>
  );
}
