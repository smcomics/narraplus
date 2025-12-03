import { addMonths, addYears } from 'date-fns';

export const encodeEmail = (email: string) => encodeURIComponent(email);

/**
 * Calculate next payment date based on plan interval and start date.
 * @param interval - plan interval (monthly, biannually, annually, yearly, etc.)
 * @param startDate - date payment started
 */
export function calculateNextPaymentDate(
  interval: string,
  startDate: string | Date
): string | null {
  const start = new Date(startDate);

  switch (interval.toLowerCase()) {
    case 'monthly':
    case 'month':
      return addMonths(start, 1).toISOString();

    case 'biannually':
    case 'biannual':
      return addMonths(start, 6).toISOString();

    case 'annually':
    case 'annual':
    case 'yearly':
      return addYears(start, 1).toISOString();

    default:
      return null;
  }
}
