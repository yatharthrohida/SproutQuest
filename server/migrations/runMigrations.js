import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { closePool, pool } from '../src/config/db.js';
import { validateEnv } from '../src/config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function ensureMigrationsTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

async function runMigrations() {
  validateEnv();

  if (!pool) {
    throw new Error(
      'DATABASE_URL is not configured. Create server/.env with your Neon PostgreSQL connection string before running migrations.'
    );
  }

  const client = await pool.connect();
  try {
    await ensureMigrationsTable(client);

    const entries = await fs.readdir(__dirname);
    const sqlFiles = entries
      .filter((file) => file.endsWith('.sql'))
      .sort((a, b) => a.localeCompare(b));

    if (sqlFiles.length === 0) {
      console.log('[migrate] No migration files found.');
      return;
    }

    const { rows: appliedRows } = await client.query(
      'SELECT filename FROM schema_migrations'
    );
    const appliedSet = new Set(appliedRows.map((row) => row.filename));

    let appliedCount = 0;

    for (const file of sqlFiles) {
      if (appliedSet.has(file)) {
        console.log(`[migrate] Skipping already applied migration: ${file}`);
        continue;
      }

      const sqlPath = path.join(__dirname, file);
      const sql = await fs.readFile(sqlPath, 'utf8');

      console.log(`[migrate] Applying migration: ${file}`);
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query(
          'INSERT INTO schema_migrations (filename) VALUES ($1)',
          [file]
        );
        await client.query('COMMIT');
        appliedCount += 1;
        console.log(`[migrate] Applied: ${file}`);
      } catch (err) {
        await client.query('ROLLBACK');
        throw new Error(`Migration failed for ${file}: ${err.message}`);
      }
    }

    console.log(
      appliedCount > 0
        ? `[migrate] Done. Applied ${appliedCount} migration(s).`
        : '[migrate] Database is already up to date.'
    );
  } finally {
    client.release();
    await closePool();
  }
}

runMigrations().catch((err) => {
  console.error('[migrate] Error:', err.message);
  process.exit(1);
});
