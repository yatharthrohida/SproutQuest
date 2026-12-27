import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assertTodayIsoDate,
  getTodayIsoDate,
  isTodayIsoDate,
} from '../src/utils/validation.js';
import {
  getLocalDateString,
  getMillisecondsUntilNextLocalMidnight,
} from '../../src/utils/localDate.js';

const instant = new Date('2026-12-28T00:30:00.000Z');

test('today is evaluated in the supplied X-Time-Zone', () => {
  assert.equal(getTodayIsoDate('Asia/Kolkata', instant), '2026-12-28');
  assert.equal(getTodayIsoDate('America/Los_Angeles', instant), '2026-12-27');
  assert.equal(isTodayIsoDate('2026-12-28', 'Asia/Kolkata', instant), true);
  assert.equal(isTodayIsoDate('2026-12-27', 'Asia/Kolkata', instant), false);
});

test('past and future completion dates throw 400 INVALID_DATE', () => {
  for (const date of ['2026-12-27', '2026-12-29']) {
    assert.throws(
      () => assertTodayIsoDate(date, 'Asia/Kolkata', instant),
      (error) => error.statusCode === 400 && error.code === 'INVALID_DATE'
    );
  }
});

test('invalid calendar dates are rejected as INVALID_DATE', () => {
  assert.throws(
    () => assertTodayIsoDate('2026-02-30', 'Asia/Kolkata', instant),
    (error) => error.statusCode === 400 && error.code === 'INVALID_DATE'
  );
});

test('browser local date helper follows local calendar fields across midnight', () => {
  const beforeMidnight = new Date(2026, 11, 27, 23, 59, 59, 900);
  const afterMidnight = new Date(2026, 11, 28, 0, 0, 0, 0);
  assert.equal(getLocalDateString(beforeMidnight), '2026-12-27');
  assert.equal(getLocalDateString(afterMidnight), '2026-12-28');
  assert.equal(getMillisecondsUntilNextLocalMidnight(beforeMidnight), 125);
});
