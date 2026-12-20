const pad = n => String(n).padStart(2, '0');
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const WEEKS = 12;

export function shiftDay(key, offset) {
  const date = new Date(key + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + offset);
  return [date.getUTCFullYear(), pad(date.getUTCMonth() + 1), pad(date.getUTCDate())].join('-');
}

export function calendarFor(today, activity) {
  const weekday = new Date(today + 'T00:00:00Z').getUTCDay();
  const first = shiftDay(today, -((weekday + 6) % 7) - (WEEKS - 1) * 7);
  const counts = new Map(activity.map(({date, count}) => [date, count]));
  const days = Array.from({length: WEEKS * 7}, (_, i) => {
    const date = shiftDay(first, i);
    return {date, count: date > today ? null : counts.get(date) ?? 0};
  });
  return {
    days,
    submissions: days.reduce((sum, day) => sum + (day.count ?? 0), 0),
    activeDays: days.filter(day => day.count > 0).length,
  };
}

export function activityLevel(count) {
  return count >= 7 ? 4 : count >= 5 ? 3 : count >= 3 ? 2 : count > 0 ? 1 : 0;
}
