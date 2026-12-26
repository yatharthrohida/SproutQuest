import { randomUUID } from 'node:crypto';
import { pool, query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

// Call within the same transaction as the completion. The unique ledger key
// makes undo/re-complete and concurrent requests idempotent.
export async function awardCoins(client, userId, sourceType, sourceKey, amount) {
  const result = await client.query(
    `INSERT INTO coin_transactions (user_id, source_type, source_key, amount)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, source_type, source_key) DO NOTHING RETURNING id`,
    [userId, sourceType, sourceKey, amount]
  );
  if (!result.rowCount) return 0;
  await client.query('UPDATE users SET coin_balance = coin_balance + $2 WHERE id = $1', [userId, amount]);
  return amount;
}

export async function getWallet(userId) {
  const { rows } = await query('SELECT coin_balance FROM users WHERE id = $1', [userId]);
  return { balance: rows[0].coin_balance };
}

export async function getFlowerCatalog(userId) {
  const { rows } = await query(
    `SELECT f.id, f.name, f.rarity, f.price, f.description, COALESCE(i.quantity, 0) AS quantity
     FROM flower_catalog f LEFT JOIN flower_inventory i ON i.flower_id = f.id AND i.user_id = $1
     ORDER BY f.price, f.id`, [userId]
  );
  return rows;
}

export async function purchaseFlower(userId, flowerId) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const flowerResult = await client.query('SELECT id, price FROM flower_catalog WHERE id = $1', [flowerId]);
    if (!flowerResult.rowCount) throw new AppError('Flower not found.', 404, 'FLOWER_NOT_FOUND');
    const flower = flowerResult.rows[0];
    const wallet = await client.query(
      `UPDATE users SET coin_balance = coin_balance - $2
       WHERE id = $1 AND coin_balance >= $2 RETURNING coin_balance`, [userId, flower.price]
    );
    if (!wallet.rowCount) throw new AppError('Not enough coins.', 400, 'INSUFFICIENT_COINS');
    const inventory = await client.query(
      `INSERT INTO flower_inventory (user_id, flower_id, quantity) VALUES ($1, $2, 1)
       ON CONFLICT (user_id, flower_id) DO UPDATE SET quantity = flower_inventory.quantity + 1
       RETURNING quantity`, [userId, flower.id]
    );
    await client.query(
      `INSERT INTO coin_transactions (user_id, source_type, source_key, amount)
       VALUES ($1, 'purchase', $2, $3)`, [userId, randomUUID(), -flower.price]
    );
    await client.query('COMMIT');
    return { flowerId: flower.id, quantity: inventory.rows[0].quantity, balance: wallet.rows[0].coin_balance };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
