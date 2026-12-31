/**
 * Chai mein kya kya hai, upar se neeche. w/h tasveer ka naap hai, x us ka beech cup ke beech se kitna hata hai.
 * Sab naap scene ki photo ke pixel mein (cup ka upar = 698).
 */
const K = 1.1;
const GAP = 26;
const POUR = 806;

const LIST = [
  { id: 'patti', name: 'Chai patti', w: 361, h: 211 },
  { id: 'cheeni', name: 'Cheeni', w: 304, h: 142 },
  { id: 'adrak', name: 'Adrak', w: 263, h: 124 },
  { id: 'elaichi', name: 'Elaichi', w: 253, h: 101 },
  { id: 'darcheeni', name: 'Darcheeni', w: 215, h: 96 },
  { id: 'laung', name: 'Laung', w: 172, h: 83 },
  { id: 'doodh', name: 'Doodh', w: 127, h: 270 },
];

let edge = POUR;
export const INGREDIENTS = LIST.toReversed()
  .map((p) => {
    const w = p.w * K;
    const h = p.h * K;
    const y = edge - h;
    edge = y - GAP;
    return { ...p, w, h, y, x: 498 - w / 2 };
  })
  .toReversed();
/** Sab se upar wali cheez ka upar. */
export const STACK_TOP = edge + GAP;

/** Cheezein is khirki se nazar aati hain: neeche chai ka saamne wala kinara, is liye chai se nikalti lagti hain. */
const TOP = STACK_TOP - 60;
const BOTTOM = 890;
export const WINDOW = {
  top: TOP,
  height: BOTTOM - TOP,
  clip: `polygon(0 0, 100% 0, ${Array.from({ length: 33 }, (_, i) => {
    const a = (Math.PI * i) / 32;
    const x = 496 + 236 * Math.cos(a);
    const y = 812 + 68 * Math.sin(a);
    return `${((x / 1024) * 100).toFixed(2)}% ${(((y - TOP) / (BOTTOM - TOP)) * 100).toFixed(2)}%`;
  }).join(', ')})`,
};
/** Itna neeche hon to sab chai ke andar chhupi hoti hain. */
export const SUNK = BOTTOM - STACK_TOP;
/** Naam is seedh mein likhe hote hain (aik hi qataar). */
export const NAME_X = 498 + LIST[0].w * K * 0.5 + 74;
