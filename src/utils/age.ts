import { differenceInYears, parseISO } from 'date-fns';

export function calculateAge(dob: string): number {
  try {
    return differenceInYears(new Date(), parseISO(dob));
  } catch {
    return 0;
  }
}
