import {
  format,
  parseISO,
  isToday,
  isThisMonth,
  addDays,
  isWithinInterval,
  setYear,
  getMonth,
  getDate,
} from 'date-fns';
import type { Yuvak } from '@/types';

export function getBirthdayThisYear(dob: string, year = new Date().getFullYear()): Date {
  const parsed = parseISO(dob);
  return setYear(parsed, year);
}

export function isBirthdayToday(dob: string): boolean {
  try {
    const bday = getBirthdayThisYear(dob);
    return isToday(bday);
  } catch {
    return false;
  }
}

export function isBirthdayThisMonth(dob: string): boolean {
  try {
    const bday = getBirthdayThisYear(dob);
    return isThisMonth(bday);
  } catch {
    return false;
  }
}

export function isUpcomingBirthday(dob: string, withinDays = 30): boolean {
  try {
    const now = new Date();
    const thisYear = getBirthdayThisYear(dob);
    const nextYear = getBirthdayThisYear(dob, now.getFullYear() + 1);
    const target = thisYear >= now ? thisYear : nextYear;
    return isWithinInterval(target, { start: now, end: addDays(now, withinDays) });
  } catch {
    return false;
  }
}

export function formatBirthday(dob: string): string {
  try {
    return format(parseISO(dob), 'dd MMM');
  } catch {
    return '';
  }
}

export function sortByUpcomingBirthday(yuvaks: Yuvak[]): Yuvak[] {
  const now = new Date();
  return [...yuvaks].sort((a, b) => {
    const getNext = (dob: string) => {
      const d = parseISO(dob);
      let next = setYear(d, now.getFullYear());
      if (next < now) next = setYear(d, now.getFullYear() + 1);
      return next.getTime();
    };
    return getNext(a.dob) - getNext(b.dob);
  });
}

export function daysUntilBirthday(dob: string): number {
  const now = new Date();
  let next = getBirthdayThisYear(dob);
  if (next < now) next = getBirthdayThisYear(dob, now.getFullYear() + 1);
  return Math.ceil((next.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function getMonthDay(dob: string): { month: number; day: number } {
  const d = parseISO(dob);
  return { month: getMonth(d), day: getDate(d) };
}
