import { CAFE, COMBOS, MENU } from '../config';
import type { Basket, BillRow, Combo, MenuItem, Notes, OrderForm } from '../types';

const ITEMS = new Map(MENU.flatMap((s) => s.items).map((i) => [i.id, i]));
const DEALS = new Map(COMBOS.flatMap((c) => (c.deal ? [[c.deal.id, c] as const] : [])));

export const rupees = (n: number) => `Rs ${n.toLocaleString('en')}`;

export const itemOf = (id: string): MenuItem | undefined => ITEMS.get(id);
export const dealOf = (id: string): Combo | undefined => DEALS.get(id);
export const optionsOf = (id: string) =>
  ITEMS.get(id)?.options ?? MENU.find((s) => s.items.some((i) => i.id === id))?.options ?? [];

export const exists = (id: string) => ITEMS.has(id) || DEALS.has(id);
export const priceOf = (id: string) => ITEMS.get(id)?.price ?? DEALS.get(id)?.deal?.price ?? 0;
export const nameOf = (id: string) =>
  ITEMS.get(id)?.name ?? (DEALS.has(id) ? `${DEALS.get(id)?.deal?.name} deal` : id);

/** "Lachha" nahi, "Lachha paratha": kitchen ko poora naam jaye. */
export const fullName = (id: string) => {
  const full = ITEMS.get(id)?.full;
  return full ? full[0].toUpperCase() + full.slice(1) : nameOf(id);
};

export const isSoldOut = (id: string): boolean => {
  const combo = DEALS.get(id);
  return combo ? comboSoldOut(combo) : Boolean(ITEMS.get(id)?.soldOut);
};
export const comboSoldOut = (c: Combo) => Object.keys(c.items).some((id) => ITEMS.get(id)?.soldOut);

export const totalOf = (b: Basket) =>
  Object.entries(b).reduce((sum, [id, qty]) => sum + priceOf(id) * qty, 0);
export const countOf = (b: Basket) => Object.values(b).reduce((a, n) => a + n, 0);

/** Combo ki asal qeemat: deal sasti ho to deal wali. */
export const comboPrice = (c: Combo) =>
  c.deal ? Math.min(c.deal.price, totalOf(c.items)) : totalOf(c.items);

export const comboBasket = (c: Combo): Basket =>
  c.deal && c.deal.price <= totalOf(c.items) ? { [c.deal.id]: 1 } : { ...c.items };

/** Is budget mein sab se bari thali. */
export const pickCombo = (budget: number): Combo =>
  COMBOS.filter((c) => comboPrice(c) <= budget && !comboSoldOut(c)).at(-1) ?? COMBOS[0];

export const describe = (b: Basket) =>
  Object.entries(b)
    .map(([id, qty]) => `${qty} ${ITEMS.get(id)?.full ?? nameOf(id).toLowerCase()}`)
    .join(', ');

/** Purane save hue order se wo cheezein nikal do jo ab menu mein nahi ya khatam hain. */
export const cleanBasket = (b: Basket): Basket =>
  Object.fromEntries(Object.entries(b).filter(([id, q]) => q > 0 && exists(id) && !isSoldOut(id)));

export const deliveryFee = (b: Basket, form: OrderForm, table: string) =>
  !table && form.type === 'Delivery' && countOf(b) ? CAFE.deliveryFee : 0;

export type Problem = { message: string; field?: 'name' | 'address' };

export function checkOrder(b: Basket, form: OrderForm, table: string): Problem | null {
  const total = totalOf(b);
  const delivery = !table && form.type === 'Delivery';
  if (!total) return { message: 'Pehle kuch chuno.' };
  if (!form.name.trim()) return { message: 'Apna naam likho.', field: 'name' };
  if (delivery && !form.address.trim())
    return { message: 'Hostel ya address likho.', field: 'address' };
  if (delivery && total < CAFE.minDelivery)
    return {
      message: `Delivery kam se kam ${rupees(CAFE.minDelivery)} par hai. ${rupees(CAFE.minDelivery - total)} ka aur dalo ya Pickup chuno.`,
    };
  return null;
}

const LINE = '━━━━━━━━━━━━';
/** WhatsApp ke bold/italic wale nishan naam ya pate mein aa kar message kharab na karein. */
const plain = (t: string) =>
  t
    .replace(/[*_~`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const newCode = () => String(1000 + Math.floor(Math.random() * 9000));

export function orderMessage(
  b: Basket,
  form: OrderForm,
  table: string,
  notes: Notes,
  code: string,
) {
  const fee = deliveryFee(b, form, table);
  const items = Object.entries(b).flatMap(([id, qty]) => {
    const combo = DEALS.get(id);
    const picked = notes[id] ?? [];
    return [
      `*${qty} x ${fullName(id)}*  ${rupees(priceOf(id) * qty)}`,
      ...(combo ? [`    ${describe(combo.items)}`] : []),
      ...(picked.length ? [`    _${picked.join(', ')}_`] : []),
    ];
  });
  return [
    table ? `🍽️ *TABLE ${table}*` : `☕ *OYE! CAFE*`,
    `Naya order *#${code}*${table ? '' : ` (${form.type})`}`,
    LINE,
    ...items,
    LINE,
    ...(fee ? [`Khana: ${rupees(totalOf(b))}`, `Delivery: ${rupees(fee)}`] : []),
    `*TOTAL: ${rupees(totalOf(b) + fee)}*`,
    '',
    `👤 ${plain(form.name)}`,
    !table && form.type === 'Delivery' ? `📍 ${plain(form.address)}` : null,
    !table ? `🕐 ${form.when}` : null,
    `💵 ${form.payment}`,
    plain(form.note) ? `📝 ${plain(form.note)}` : null,
  ]
    .filter((l) => l !== null)
    .join('\n');
}

export const tableMessage = (table: string, icon: string, what: string) =>
  `${icon} *TABLE ${table}*\n${what}`;

export function billMessage(shares: { name: string; owes: number }[], delivery: number) {
  const total = shares.reduce((sum, s) => sum + s.owes, 0);
  const fee = Math.max(0, Math.round(delivery) || 0);
  return [
    '💸 *OYE! HISAAB CLEAR KARO*',
    LINE,
    ...shares.map((s) => `${plain(s.name)}: *${rupees(s.owes)}*`),
    LINE,
    `*Total: ${rupees(total)}*${fee ? ` _(delivery ${rupees(fee)} shamil)_` : ''}`,
  ].join('\n');
}

/** Har bande ka hissa. Delivery barabar, bacha hua rupaya pehle walon par. */
export function splitBill(rows: BillRow[], delivery: number) {
  const people = new Map<string, number>();
  for (const { person, item } of rows) {
    const name = person.trim();
    if (name) people.set(name, (people.get(name) ?? 0) + priceOf(item));
  }
  const fee = Math.max(0, Math.round(delivery) || 0);
  const each = people.size ? Math.floor(fee / people.size) : 0;
  const extra = people.size ? fee % people.size : 0;
  return [...people].map(([name, sum], i) => ({ name, owes: sum + each + (i < extra ? 1 : 0) }));
}

export const whatsappLink = (text: string, number = '') =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
