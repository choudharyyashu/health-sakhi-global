export const TIMEZONES = [
  ['Asia/Kolkata', 'India (Asia/Kolkata)'],
  ['Asia/Dubai', 'UAE (Asia/Dubai)'],
  ['Asia/Riyadh', 'Saudi Arabia (Asia/Riyadh)'],
  ['Asia/Dhaka', 'Bangladesh (Asia/Dhaka)'],
  ['Asia/Kathmandu', 'Nepal (Asia/Kathmandu)'],
  ['Asia/Singapore', 'Singapore (Asia/Singapore)'],
  ['Europe/London', 'United Kingdom (Europe/London)'],
  ['America/New_York', 'USA East (America/New_York)'],
  ['UTC', 'UTC'],
];

/**
 * "2026-12-30 14:05" in the timezone chosen in Settings. The server sends UTC, sometimes as
 * text without a zone. Words such as "Never" are returned as they are.
 */
export function formatAdminTime(value, timeZone) {
  if (!value) return '—';
  const text = String(value);
  const date = new Date(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(text) ? `${text.replace(' ', 'T')}Z` : value);
  if (Number.isNaN(date.getTime())) return text;
  // The Swedish format is year-month-day hour:minute
  return new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short', timeStyle: 'short' }).format(date);
}
