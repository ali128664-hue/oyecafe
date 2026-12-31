/** Hostel Paratha ki parat, upar se neeche. Naap tasveer ke pixel; shut/open = sab se neeche wali roti se kitna upar. */
const OPEN_GAP = 18;
const LIST = [
  { id: 'top', name: 'Paratha', w: 861, h: 344, at: 0 },
  { id: 'egg', name: 'Do ande', w: 862, h: 259, at: 95 },
  { id: 'cheese', name: 'Cheese', w: 816, h: 331, at: 96 },
  { id: 'aloo', name: 'Masala aloo', w: 832, h: 328, at: 120 },
  { id: 'base', name: 'Paratha', w: 864, h: 316, at: 185 },
];
const BASE = LIST[4];
let y = 0;
const tops = LIST.map((l) => {
  const top = y;
  y += l.h + OPEN_GAP;
  return top;
});
export const LAYERS = LIST.map((l, i) => ({
  ...l,
  shut: l.at - BASE.at,
  open: tops[i] - tops[4],
}));
export const STACK = { w: 864, base: BASE.h, shut: BASE.at + BASE.h, open: tops[4] + BASE.h };
