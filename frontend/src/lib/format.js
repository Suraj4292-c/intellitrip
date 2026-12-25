import i18n from './i18n';

const locale = () => ({ hi: 'hi-IN-u-nu-latn', mr: 'mr-IN-u-nu-latn' })[i18n.resolvedLanguage] || 'en-IN';

export const formatInr = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

/** Trip dates are calendar days stored as UTC midnight, so they are read in UTC. */
export const formatDate = (date, options = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  date ? new Date(date).toLocaleDateString(locale(), { timeZone: 'UTC', ...options }) : '';

export function formatDateRange(start, end) {
  if (!end || toDay(start) === toDay(end)) return formatDate(start);
  const sameYear = toDay(start).slice(0, 4) === toDay(end).slice(0, 4);
  return `${formatDate(start, sameYear ? { day: 'numeric', month: 'short' } : undefined)} – ${formatDate(end)}`;
}

export const toDay = (date) => new Date(date).toISOString().slice(0, 10);

/** Today where the visitor is, as YYYY-MM-DD, moved by a number of days. */
export function localDay(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

export const addDays = (day, count) => toDay(new Date(day).getTime() + count * 86400000);

export const dayCount = (start, end) => Math.round((new Date(toDay(end)) - new Date(toDay(start))) / 86400000) + 1;

export const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
