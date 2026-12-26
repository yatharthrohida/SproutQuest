import { pool, query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

export async function listGardenPlants(userId) {
  const { rows } = await query(
    `SELECT gp.id, gp.flower_id AS "flowerId", fc.name, fc.rarity, fc.description,
            gp.position_x AS x, gp.position_y AS y
     FROM garden_plants gp
     JOIN flower_catalog fc ON fc.id = gp.flower_id
     WHERE gp.user_id = $1
     ORDER BY gp.created_at, gp.id`,
    [userId]
  );
  return rows.map((row) => ({ ...row, x: Number(row.x), y: Number(row.y) }));
}

export async function plantFlower(userId, flowerId, x = 50, y = 50) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const inventory = await client.query(
      `UPDATE flower_inventory SET quantity = quantity - 1
       WHERE user_id = $1 AND flower_id = $2 AND quantity > 0
       RETURNING quantity`,
      [userId, flowerId]
    );
    if (!inventory.rowCount) {
      const exists = await client.query('SELECT id FROM flower_catalog WHERE id = $1', [flowerId]);
      if (!exists.rowCount) throw new AppError('Flower not found.', 404, 'FLOWER_NOT_FOUND');
      throw new AppError('You do not have an unplanted flower of this type.', 400, 'FLOWER_NOT_OWNED');
    }
    const { rows } = await client.query(
      `INSERT INTO garden_plants (user_id, flower_id, position_x, position_y)
       VALUES ($1, $2, $3, $4)
       RETURNING id, flower_id AS "flowerId", position_x AS x, position_y AS y`,
      [userId, flowerId, x, y]
    );
    await client.query('COMMIT');
    return { ...rows[0], x: Number(rows[0].x), y: Number(rows[0].y), remainingInventory: inventory.rows[0].quantity };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function moveGardenPlant(userId, plantId, x, y) {
  const { rows } = await query(
    `UPDATE garden_plants SET position_x = $3, position_y = $4, updated_at = NOW()
     WHERE id = $1 AND user_id = $2
     RETURNING id, position_x AS x, position_y AS y`,
    [plantId, userId, x, y]
  );
  if (!rows.length) throw new AppError('Garden plant not found.', 404, 'GARDEN_PLANT_NOT_FOUND');
  return { ...rows[0], x: Number(rows[0].x), y: Number(rows[0].y) };
}

export async function uprootGardenPlant(userId, plantId) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      'DELETE FROM garden_plants WHERE id = $1 AND user_id = $2 RETURNING flower_id',
      [plantId, userId]
    );
    if (!rows.length) throw new AppError('Garden plant not found.', 404, 'GARDEN_PLANT_NOT_FOUND');
    await client.query(
      `INSERT INTO flower_inventory (user_id, flower_id, quantity) VALUES ($1, $2, 1)
       ON CONFLICT (user_id, flower_id) DO UPDATE SET quantity = flower_inventory.quantity + 1`,
      [userId, rows[0].flower_id]
    );
    await client.query('COMMIT');
    return { removed: true, flowerId: rows[0].flower_id };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
