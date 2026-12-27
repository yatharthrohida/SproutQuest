/**
 * Returns the browser's current calendar date as YYYY-MM-DD.
 * Uses local calendar fields rather than UTC so it matches X-Time-Zone.
 */
export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Milliseconds until the next local midnight. Constructing the next date
 * with local calendar fields also handles daylight-saving transitions.
 */
export function getMillisecondsUntilNextLocalMidnight(now = new Date()) {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1
  );
  return Math.max(1, nextMidnight.getTime() - now.getTime() + 25);
}
