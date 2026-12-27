import test from 'node:test';
import assert from 'node:assert/strict';
import { awardCoins } from '../src/services/coinService.js';

function createClient({ earned = 0, duplicate = false } = {}) {
  const calls = [];
  return {
    calls,
    async query(sql, params = []) {
      calls.push({ sql, params });
      if (sql.includes('SELECT id FROM users')) return { rowCount: 1, rows: [{ id: params[0] }] };
      if (sql.includes('COALESCE(SUM(amount)')) return { rowCount: 1, rows: [{ earned }] };
      if (sql.includes('INSERT INTO coin_transactions')) {
        return duplicate ? { rowCount: 0, rows: [] } : { rowCount: 1, rows: [{ id: 'ledger-id' }] };
      }
      if (sql.includes('UPDATE users SET coin_balance')) return { rowCount: 1, rows: [] };
      throw new Error(`Unexpected query: ${sql}`);
    },
  };
}

test('locks the user row before reading the shared rolling reward total', async () => {
  const client = createClient({ earned: 20 });
  assert.deepEqual(await awardCoins(client, 'user-1', 'todo', 'todo-1', 15), { amount: 15, limitReached: false });
  assert.match(client.calls[0].sql, /FROM users WHERE id = \$1 FOR UPDATE/);
  assert.match(client.calls[1].sql, /created_at > NOW\(\) - INTERVAL '24 hours'/);
  assert.match(client.calls[1].sql, /source_type IN \('habit', 'todo'\)/);
  assert.match(client.calls[1].sql, /amount > 0/);
  assert.deepEqual(client.calls[1].params, ['user-1']);
});

test('awards only the remaining amount when a reward crosses the cap', async () => {
  const client = createClient({ earned: 45 });
  assert.deepEqual(await awardCoins(client, 'user-1', 'todo', 'todo-1', 15), { amount: 5, limitReached: true });
  assert.equal(client.calls[2].params[3], 5);
  assert.equal(client.calls[3].params[1], 5);
});

test('an award that exactly reaches the rolling cap is fully granted', async () => {
  const client = createClient({ earned: 40 });
  assert.deepEqual(await awardCoins(client, 'user-1', 'habit', 'habit-1:2026-12-28', 10), { amount: 10, limitReached: true });
  assert.equal(client.calls[2].params[3], 10);
});

test('awards zero at the cap while recording the source idempotently', async () => {
  const client = createClient({ earned: 50 });
  assert.deepEqual(await awardCoins(client, 'user-1', 'habit', 'habit-1:2026-12-28', 10), { amount: 0, limitReached: true });
  assert.equal(client.calls[2].params[3], 0);
  assert.equal(client.calls.some(({ sql }) => sql.includes('UPDATE users SET coin_balance')), true);
});

test('an amount already over the cap cannot produce a negative award', async () => {
  const client = createClient({ earned: 65 });
  assert.deepEqual(await awardCoins(client, 'user-1', 'todo', 'todo-2', 15), { amount: 0, limitReached: true });
  assert.equal(client.calls[2].params[3], 0);
});

test('a duplicate source never awards coins twice', async () => {
  const client = createClient({ earned: 10, duplicate: true });
  assert.deepEqual(await awardCoins(client, 'user-1', 'habit', 'habit-1:2026-12-28', 10), { amount: 0, limitReached: false });
  assert.equal(client.calls.some(({ sql }) => sql.includes('UPDATE users SET coin_balance')), false);
});

test('purchases are excluded from the rolling earned-coins total', async () => {
  const client = createClient({ earned: 35 });
  await awardCoins(client, 'user-1', 'todo', 'todo-3', 15);
  const earnedQuery = client.calls[1].sql;
  assert.match(earnedQuery, /source_type IN \('habit', 'todo'\)/);
  assert.doesNotMatch(earnedQuery, /purchase/);
});

test('rejects invalid reward amounts before touching the database', async () => {
  const client = createClient();
  await assert.rejects(awardCoins(client, 'user-1', 'todo', 'todo-1', -1), TypeError);
  await assert.rejects(awardCoins(client, 'user-1', 'todo', 'todo-1', 1.5), TypeError);
  assert.equal(client.calls.length, 0);
});
