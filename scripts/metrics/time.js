'use strict';
const DAY = 86400000;
const isCount = value => Number.isSafeInteger(value) && value >= 0;
function validDay(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
}
function dayOffset(date, offset) {
  if (!validDay(date)) throw new Error('Invalid calendar date');
  return new Date(Date.parse(`${date}T00:00:00Z`) + offset * DAY).toISOString().slice(0, 10);
}
function dateRange(from, to) {
  if (!validDay(from) || !validDay(to) || from > to) throw new Error('Invalid calendar range');
  const count = (Date.parse(to) - Date.parse(from)) / DAY + 1;
  if (count > 36600) throw new Error('Calendar range exceeds safety limit');
  return Array.from({ length: count }, (_, i) => dayOffset(from, i));
}
module.exports = { DAY, isCount, validDay, dayOffset, dateRange };
