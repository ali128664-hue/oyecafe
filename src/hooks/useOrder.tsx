import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cleanBasket, isSoldOut, nameOf } from '../lib/order';
import type { Basket, Notes, OrderForm } from '../types';
import { useStored } from './useStored';
import { useTable } from './useTable';

const EMPTY_FORM: OrderForm = {
  type: 'Delivery',
  name: '',
  address: '',
  when: 'Abhi',
  payment: 'Cash',
  note: '',
};

export type Sheet =
  | { kind: 'cart' }
  | { kind: 'item'; id: string }
  | { kind: 'promo'; deal: string; title: string }
  | { kind: 'review'; code: string }
  | { kind: 'sent'; code: string; link: string };

function useOrderState() {
  const table = useTable();
  const [basket, setBasket] = useStored<Basket>('oye-basket', {}, cleanBasket);
  const [last, setLast] = useStored<Basket>('oye-last', {}, cleanBasket);
  const [form, setForm] = useStored<OrderForm>('oye-form', EMPTY_FORM, (f) => ({
    ...EMPTY_FORM,
    ...f,
  }));
  const [notes, setNotes] = useStored<Notes>('oye-notes', {});
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const say = useCallback((text: string) => {
    clearTimeout(timer.current);
    setToast(text);
    timer.current = setTimeout(() => setToast(''), 2200);
  }, []);

  const change = useCallback(
    (id: string, by: number) => {
      if (by > 0 && isSoldOut(id)) return;
      setBasket((b) => {
        const { [id]: now = 0, ...rest } = b;
        const next = now + by;
        return next > 0 ? { ...b, [id]: next } : rest;
      });
      if (by > 0) say(`${nameOf(id)} order mein dal diya`);
    },
    [setBasket, say],
  );

  const update = useCallback(
    (part: Partial<OrderForm>) => setForm((f) => ({ ...f, ...part })),
    [setForm],
  );

  /** Aik group mein se aik hi baat chunni hai; dobara dabane se hat jati hai. */
  const toggleNote = useCallback(
    (id: string, option: string, group: string[]) =>
      setNotes((all) => {
        const now = all[id] ?? [];
        const rest = now.filter((n) => !group.includes(n));
        return { ...all, [id]: now.includes(option) ? rest : [...rest, option] };
      }),
    [setNotes],
  );

  const clear = useCallback(() => {
    setBasket({});
    setNotes({});
    setForm((f) => ({ ...f, note: '' }));
  }, [setBasket, setNotes, setForm]);

  return useMemo(
    () => ({
      table,
      basket,
      setBasket,
      last,
      setLast,
      form,
      update,
      change,
      notes,
      toggleNote,
      clear,
      sheet,
      setSheet,
      toast,
    }),
    [
      table,
      basket,
      setBasket,
      last,
      setLast,
      form,
      update,
      change,
      notes,
      toggleNote,
      clear,
      sheet,
      setSheet,
      toast,
    ],
  );
}

const OrderContext = createContext<ReturnType<typeof useOrderState> | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  return <OrderContext value={useOrderState()}>{children}</OrderContext>;
}

export function useOrder() {
  const value = useContext(OrderContext);
  if (!value) throw new Error('useOrder ko OrderProvider ke andar istemal karein');
  return value;
}
