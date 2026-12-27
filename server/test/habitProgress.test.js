import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCurrentStreak, getHabitsProgress } from '../src/services/habitService.js';

test('historical weekly completions include deleted habits without lowering the total', async () => {
  const calls = [];
  const responses = [
    { rows: [{ active_count: 2 }] },
    { rows: [{ total_points: 125 }] },
    { rows: [{ completed_today: 1 }] },
    { rows: [{ d: '2026-12-28' }, { d: '2026-12-27' }, { d: '2026-12-26' }] },
    {
      rows: [
        { d: '2026-12-26', count: 4 },
        { d: '2026-12-27', count: 1 },
        { d: '2026-12-28', count: 1 },
      ],
    },
    { rows: [{ date: '2026-12-26', completed: 4 }, { date: '2026-12-27', completed: 1 }, { date: '2026-12-28', completed: 1 }] },
  ];

  const queryFn = async (sql, params) => {
    calls.push({ sql, params });
    const response = responses.shift();
    assert.ok(response, 'unexpected extra query');
    return response;
  };

  const progress = await getHabitsProgress('user-1', '2026-12-28', queryFn);

  assert.equal(progress.totalGrowthPoints, 125);
  assert.equal(progress.currentStreak, 3);
  assert.equal(progress.completedToday, 1);
  assert.equal(progress.totalActiveHabits, 2);

  const byDate = new Map(progress.weeklyActivity.map((day) => [day.date, day]));
  assert.deepEqual(byDate.get('2026-12-26'), {
    day: 'Sat',
    date: '2026-12-26',
    completed: 4,
    total: 4,
    isToday: false,
  });
  assert.equal(byDate.get('2026-12-27').completed, 1);
  assert.equal(byDate.get('2026-12-27').total, 2);
  assert.equal(byDate.get('2026-12-28').completed, 1);
  assert.equal(byDate.get('2026-12-28').total, 2);
  assert.equal(byDate.get('2026-12-28').isToday, true);

  const weeklyQuery = calls[4];
  assert.doesNotMatch(weeklyQuery.sql, /INNER JOIN habits/);
  assert.match(weeklyQuery.sql, /hc\.completion_date < \$4::date/);
  assert.match(weeklyQuery.sql, /EXISTS \(/);
  assert.match(weeklyQuery.sql, /h\.is_active = TRUE/);
  assert.deepEqual(weeklyQuery.params, ['user-1', '2026-12-28', '2027-01-03', '2026-12-28']);
});

test('today weekly progress stays limited to active habits when historical totals are larger', async () => {
  const responses = [
    { rows: [{ active_count: 1 }] },
    { rows: [{ total_points: 30 }] },
    { rows: [{ completed_today: 0 }] },
    { rows: [] },
    { rows: [] },
    { rows: [] },
  ];
  const queryFn = async () => responses.shift();

  const progress = await getHabitsProgress('user-1', '2026-12-28', queryFn);
  const today = progress.weeklyActivity.find((day) => day.isToday);

  assert.deepEqual(today, {
    day: 'Mon',
    date: '2026-12-28',
    completed: 0,
    total: 1,
    isToday: true,
  });
});

test('streak includes today when today has a completion', () => {
  assert.equal(calculateCurrentStreak([
    '2026-12-28', '2026-12-27', '2026-12-26',
  ], '2026-12-28'), 3);
});

test('streak continues from yesterday when today is not complete yet', () => {
  assert.equal(calculateCurrentStreak([
    '2026-12-27', '2026-12-26',
  ], '2026-12-28'), 2);
});

test('a missing calendar day breaks the streak', () => {
  assert.equal(calculateCurrentStreak([
    '2026-12-28', '2026-12-26', '2026-12-25',
  ], '2026-12-28'), 1);
});

test('streak is zero when neither today nor yesterday has a completion', () => {
  assert.equal(calculateCurrentStreak([
    '2026-12-25', '2026-12-24',
  ], '2026-12-28'), 0);
  assert.equal(calculateCurrentStreak([], '2026-12-28'), 0);
});

test('future completion dates do not inflate the current streak', () => {
  assert.equal(calculateCurrentStreak([
    '2026-12-29', '2026-12-28', '2026-12-27',
  ], '2026-12-28'), 2);
});
