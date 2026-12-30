import { describe as group, expect, it } from 'vitest';
import { CAFE, COMBOS } from '../config';
import type { OrderForm } from '../types';
import { isOpenAt } from './hours';
import {
  checkOrder,
  comboPrice,
  orderMessage,
  pickCombo,
  priceOf,
  splitBill,
  totalOf,
} from './order';

const form: OrderForm = {
  type: 'Delivery',
  name: 'Ali',
  address: 'Hostel 5',
  when: 'Abhi',
  payment: 'Cash',
  note: '',
};

group('order', () => {
  it('budget se mehngi thali kabhi nahi deta', () => {
    for (let b = 200; b <= 1500; b += 50) expect(comboPrice(pickCombo(b))).toBeLessThanOrEqual(b);
  });
  it('koi deal alag alag khareedne se mehngi nahi', () => {
    for (const c of COMBOS) if (c.deal) expect(c.deal.price).toBeLessThanOrEqual(totalOf(c.items));
  });
  it('delivery ka message: fee aur pata shamil', () => {
    const m = orderMessage({ hp: 1 }, form, '', {}, '4821');
    expect(m).toContain(`*TOTAL: Rs ${priceOf('hp') + CAFE.deliveryFee}*`);
    expect(m).toContain('📍 Hostel 5');
  });
  it('table ka message: table number hai, delivery nahi', () => {
    const m = orderMessage({ hp: 1 }, { ...form, name: '*Ali*' }, '7', { hp: ['Khasta'] }, '4821');
    expect(m).toContain('*TABLE 7*');
    expect(m).toContain(`*TOTAL: Rs ${priceOf('hp')}*`);
    expect(m).not.toContain('📍');
    expect(m).toContain('_Khasta_');
    expect(m).toContain('👤 Ali');
  });
  it('adhoora order rok leta hai, table par address nahi mangta', () => {
    expect(checkOrder({}, form, '')).not.toBeNull();
    expect(checkOrder({ hp: 1 }, { ...form, address: '' }, '')?.field).toBe('address');
    expect(checkOrder({ hp: 1 }, { ...form, address: '' }, '7')).toBeNull();
  });
  it('hisaab ka jor hamesha poora', () => {
    const rows = [
      ['A', 'dp'],
      ['B', 'hp'],
      ['C', 'al'],
      ['A', 'sd'],
    ].map(([person, item], key) => ({ key, person, item }));
    const sum = splitBill(rows, 100).reduce((s, p) => s + p.owes, 0);
    expect(sum).toBe(rows.reduce((s, r) => s + priceOf(r.item), 100));
  });
  it('raat 2 bajay band hone wali timing', () => {
    expect([8, 23, 1, 2, 5].map((h) => isOpenAt(h, 8, 2))).toEqual([
      true,
      true,
      true,
      false,
      false,
    ]);
  });
});
