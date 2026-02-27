import {
    addDays,
    differenceInDays,
    format,
    formatDistance,
    isValid,
    parseISO,
    subDays,
} from 'date-fns';

/**
 * Date utility functions using date-fns v2.x API.
 *
 * Breaking in date-fns v3.x:
 * - Package is now ESM-only (no more CJS require())
 * - Many functions renamed or moved
 * - formatDistance signature changed
 * - Some imports like `date-fns/locale/en-US` → `date-fns/locale/en-US`
 *   (path restructured)
 */

/**
 * Format a date relative to now (e.g. "3 days ago").
 * Uses date-fns v2 formatDistance with `addSuffix`.
 */
export function formatRelativeDate(date) {
  if (!date) return 'Unknown';

  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(parsedDate)) return 'Invalid date';

  return formatDistance(parsedDate, new Date(), { addSuffix: true });
}

/**
 * Format a date in full format: "February 27, 2025 at 1:30 PM".
 * Uses date-fns v2 format function.
 */
export function formatDateFull(date) {
  if (!date) return 'Unknown';

  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(parsedDate)) return 'Invalid date';

  return format(parsedDate, "MMMM d, yyyy 'at' h:mm a");
}

/**
 * Get the number of days until a given date.
 * Returns 0 if the date has passed.
 */
export function getDaysUntil(date) {
  if (!date) return 0;

  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(parsedDate)) return 0;

  const days = differenceInDays(parsedDate, new Date());
  return Math.max(0, days);
}

/**
 * Format a date in short format: "Feb 27, 2025".
 */
export function formatDateShort(date) {
  if (!date) return 'Unknown';

  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(parsedDate)) return 'Invalid date';

  return format(parsedDate, 'MMM d, yyyy');
}

/**
 * Add or subtract days from a date.
 * Uses date-fns v2 addDays/subDays.
 */
export function adjustDays(date, days) {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;

  if (days >= 0) {
    return addDays(parsedDate, days);
  }
  return subDays(parsedDate, Math.abs(days));
}
