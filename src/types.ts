export interface Cafe {
  name: string;
  whatsapp: string;
  area: string;
  openHour: number;
  closeHour: number;
  deliveryFee: number;
  minDelivery: number;
  instagram: string;
  siteUrl: string;
}

export interface MenuItem {
  id: string;
  name: string;
  /** Deals ki list mein poora naam, jaise "aloo paratha". */
  full?: string;
  price: number;
  note: string;
  soldOut?: boolean;
  options?: string[][];
}

export interface MenuSection {
  id: string;
  title: string;
  /** public/images/dish-<naam>.webp */
  images: string[];
  options: string[][];
  items: MenuItem[];
}

/** item id -> kitne */
export type Basket = Record<string, number>;

/** item id -> chuni hui baatein, jaise ['Cheeni kam'] */
export type Notes = Record<string, string[]>;

export interface Combo {
  title: string;
  people: number;
  items: Basket;
  deal?: { id: string; name: string; price: number };
}

export type OrderType = 'Delivery' | 'Pickup' | 'Cafe mein';

export interface OrderForm {
  type: OrderType;
  name: string;
  address: string;
  when: string;
  payment: string;
  note: string;
}

export interface BillRow {
  key: number;
  person: string;
  item: string;
}
