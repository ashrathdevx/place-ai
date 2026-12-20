import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activityLevel, calendarFor, shiftDay } from './practice-calendar.js';

test('calendar starts on Monday, marks future days, and counts real submissions only', () => {
  const { days, submissions, activeDays } = calendarFor('2026-12-18', [
    {date: '2026-09-27', count: 9},
    {date: '2026-12-17', count: 1},
    {date: '2026-12-18', count: 5},
  ]);
  assert.equal(days.length, 84);
  assert.deepEqual(days[0], {date: '2026-09-28', count: 0});
  assert.deepEqual(days.at(-1), {date: '2026-12-20', count: null});
  assert.equal(submissions, 6);
  assert.equal(activeDays, 2);
});

test('calendar steps over months, leap days and year boundaries', () => {
  assert.equal(shiftDay('2028-02-28', 1), '2028-02-29');
  assert.equal(shiftDay('2027-01-01', -1), '2026-12-31');
  assert.deepEqual([0, 1, 3, 5, 7].map(activityLevel), [0, 1, 2, 3, 4]);
});
