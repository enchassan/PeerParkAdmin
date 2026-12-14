export function money(amount) {
  if (amount == null || amount === '' || !Number.isFinite(Number(amount))) return 'Unavailable';
  return `PKR ${Number(amount).toLocaleString()}`;
}

export function dateTime(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export function bookingDuration(start, end) {
  if (!start || !end) return null;
  const minutes = Math.round((new Date(end) - new Date(start)) / 60000);
  if (!Number.isFinite(minutes) || minutes < 0) return null;
  const hours = Math.floor(minutes / 60);
  return [hours ? `${hours} hr` : '', minutes % 60 || !hours ? `${minutes % 60} min` : ''].filter(Boolean).join(' ');
}

export const bookingStatuses = [
  ['Pending', 'warning'],
  ['Awaiting_Payment', 'warning'],
  ['Confirmed', 'success'],
  ['Active_Parking', 'info'],
  ['Completed', 'complete'],
  ['Declined', 'danger'],
  ['Cancelled', 'neutral'],
  ['Expired', 'neutral'],
];

export function statusCounts(bookings) {
  const counts = new Map();
  for (const booking of bookings) {
    const status = booking.booking_status || 'Unknown';
    counts.set(status, (counts.get(status) || 0) + 1);
  }
  const known = new Map(bookingStatuses);
  return [...counts].sort(([a], [b]) => {
    const rank = (key) => bookingStatuses.findIndex(([status]) => status === key);
    return (rank(a) < 0 ? bookingStatuses.length : rank(a)) - (rank(b) < 0 ? bookingStatuses.length : rank(b));
  }).map(([status, count]) => ({ status, count, tone: known.get(status) || 'neutral' }));
}
