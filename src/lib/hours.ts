import { CAFE } from '../config';

export const hourLabel = (h: number) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;

export const hoursText =
  CAFE.openHour === CAFE.closeHour
    ? '24 ghante'
    : `${hourLabel(CAFE.openHour)} se ${hourLabel(CAFE.closeHour)}`;

export const lahoreHour = (now = new Date()) =>
  Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Karachi',
      hour: '2-digit',
      hour12: false,
    }).format(now),
  ) % 24;

/** Aadhi raat ke baad band hone wali timing bhi sahi chalti hai (8 se 2). */
export function isOpenAt(hour: number, open = CAFE.openHour, close = CAFE.closeHour) {
  if (open === close) return true;
  return open < close ? hour >= open && hour < close : hour >= open || hour < close;
}
