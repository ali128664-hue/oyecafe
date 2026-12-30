import type { Cafe, Combo, MenuSection } from './types';

/**
 * Yahan se sab badlein: number, timings, menu, rates aur deals.
 * Baqi files ko haath lagane ki zaroorat nahi.
 */

/** Asli rates aur jagah dalne ke baad false kar dein, "sample" wali lines hat jayengi. */
export const IS_DRAFT = true;

export const CAFE: Cafe = {
  name: 'Oye! Cafe',
  whatsapp: '923040450065',
  area: 'Johar Town, Lahore',
  openHour: 8, // 0 se 23
  closeHour: 2,
  deliveryFee: 100,
  minDelivery: 300,
  instagram: '', // misaal: 'oyecafe.lhr'
  siteUrl: 'https://oyecafe.hussainxsolution.com', // apna domain lagne par yahan badlein
};

/** Popup mein chunne wali baatein. Aik bracket mein se aik hi chun sakte hain. */
const PLAIN = [['Ghee kam'], ['Khasta']];

export const MENU: MenuSection[] = [
  {
    id: 'chai',
    title: 'Chai',
    options: [['Cheeni kam', 'Cheeni zyada', 'Baghair cheeni'], ['Strong']],
    images: ['chai', 'chai2'],
    items: [
      { id: 'dp', image: 'chai', name: 'Doodh patti', price: 100, note: 'Pani ka qatra nahi' },
      { id: 'kk', full: 'karak chai', name: 'Karak', price: 120, note: 'Imtihan wali' },
      {
        id: 'el',
        full: 'elaichi chai',
        name: 'Elaichi',
        price: 130,
        note: 'Khushbu pehle aati hai',
      },
      { id: 'gr', full: 'gur wali chai', name: 'Gur wali', price: 150, note: 'Cheeni ki chutti' },
    ],
  },
  {
    id: 'paratha',
    title: 'Paratha',
    options: [['Mirch kam', 'Mirch zyada'], ['Ghee kam'], ['Khasta']],
    images: ['lachha', 'anda'],
    items: [
      {
        id: 'sd',
        image: 't0',
        options: PLAIN,
        name: 'Sada',
        full: 'sada paratha',
        price: 80,
        note: 'Tawa, ghee, bas',
      },
      {
        id: 'lc',
        image: 'lachha',
        options: PLAIN,
        name: 'Lachha',
        full: 'lachha paratha',
        price: 120,
        note: 'Parat dar parat',
      },
      {
        id: 'an',
        image: 'anda',
        name: 'Anda',
        full: 'anda paratha',
        price: 170,
        note: 'Anda andar, bahar nahi',
      },
      {
        id: 'al',
        image: 't1',
        name: 'Aloo',
        full: 'aloo paratha',
        price: 180,
        note: 'Hari mirch ke sath',
      },
      {
        id: 'ch',
        name: 'Cheese',
        full: 'cheese paratha',
        price: 280,
        note: 'Kheencho to khinchta jaye',
      },
      {
        id: 'hp',
        image: 'hostel',
        name: 'Hostel Paratha',
        full: 'Hostel Paratha',
        price: 480,
        note: 'Do ande, cheese, aloo. Do bande.',
      },
    ],
  },
  {
    id: 'roll',
    title: 'Roll',
    options: [['Mirch kam', 'Mirch zyada'], ['Pyaz nahi']],
    images: ['roll'],
    items: [
      { id: 'ra', image: 'roll', name: 'Aloo chatni roll', price: 200, note: 'Chalte chalte khao' },
      { id: 're', image: 'roll', name: 'Anda roll', price: 220, note: 'Subah ki class wala' },
      { id: 'rc', image: 'roll', name: 'Chicken roll', price: 320, note: 'Lachha parathay mein' },
      // Koi cheez khatam ho to us line mein likhein: soldOut: true
    ],
  },
];

/** Budget slider ki thaliyan, saste se mehnge. Jis mein `deal` hai wo Deals mein bhi aati hai. */
export const COMBOS: Combo[] = [
  { title: 'Akela banda', people: 1, image: 't0', items: { dp: 1, sd: 1 } },
  { title: 'Akela, magar bhooka', people: 1, image: 't1', items: { dp: 1, al: 1 } },
  {
    title: 'Poora nashta',
    people: 1,
    image: 't2',
    items: { kk: 1, an: 1, sd: 1 },
    deal: { id: 'd1', name: 'Oye Uth Ja', price: 330 },
  },
  {
    title: 'Do dost',
    people: 2,
    image: 't3',
    items: { dp: 2, al: 1, lc: 1 },
    deal: { id: 'd2', name: 'Oye Yaar', price: 450 },
  },
  { title: 'Do dost, aik Hostel Paratha', people: 2, image: 't4', items: { dp: 2, hp: 1 } },
  {
    title: 'Teen dost',
    people: 3,
    image: 't5',
    items: { dp: 3, hp: 1, al: 1 },
    deal: { id: 'd3', name: 'Oye Teeno', price: 850 },
  },
  {
    title: 'Poora kamra',
    people: 4,
    image: 't6',
    items: { dp: 4, hp: 1, al: 1, an: 1, lc: 2 },
    deal: { id: 'd4', name: 'Oye Sab Aao', price: 1290 },
  },
];

export const SIGNATURE_ID = 'hp';
export const BUDGET = { min: 200, max: 1500, step: 50, start: 700 };

/** Waqt ke hisab se deal ka popup. `from` se le kar agli line tak. Khali list = popup band. */
export const PROMOS = [
  { from: 0, deal: 'd4', title: 'Oye, neend nahi aa rahi?' },
  { from: 5, deal: 'd1', title: 'Oye, uth ja! Nashta kar le' },
  { from: 12, deal: 'd2', title: 'Oye yaar, bhook lagi hai?' },
  { from: 17, deal: 'd3', title: 'Oye teeno, chai ka time hai' },
  { from: 22, deal: 'd4', title: 'Oye, poora kamra jaag raha hai?' },
];
