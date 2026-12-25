import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

function buildSslConfig(databaseUrl) {
  if (!databaseUrl) return false;

  const isLocalhost =
    databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1');
  const requiresSsl =
    databaseUrl.includes('sslmode=require') ||
    databaseUrl.includes('neon.tech') ||
    env.isProduction;

  if (isLocalhost && !requiresSsl) {
    return false;
  }

  if (requiresSsl) {
    return {
      rejectUnauthorized: true,
    };
  }

  return false;
}

export const pool = env.databaseUrl
  ? new Pool({
      connectionString: env.databaseUrl,
      ssl: buildSslConfig(env.databaseUrl),
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    })
  : null;

if (pool) {
  pool.on('error', (err) => {
    console.error('[db] Unexpected idle client error:', err.message);
  });
}

/**
 * Executes a parameterized SQL query against the pool.
 */
export async function query(text, params = []) {
  if (!pool) {
    const error = new Error('Database is not configured (DATABASE_URL missing).');
    error.code = 'DB_NOT_CONFIGURED';
    throw error;
  }
  return pool.query(text, params);
}

/**
 * Verifies database connectivity without exposing credentials or internals.
 */
export async function checkDatabaseConnection() {
  if (!pool) {
    return {
      connected: false,
      status: 'unconfigured',
    };
  }

  const startTime = Date.now();
  try {
    await pool.query('SELECT 1 AS ok');
    return {
      connected: true,
      status: 'connected',
      latencyMs: Date.now() - startTime,
    };
  } catch (err) {
    console.error('[db] Connectivity check failed:', err.code || err.message);
    return {
      connected: false,
      status: 'disconnected',
    };
  }
}

export async function closePool() {
  if (pool) {
    await pool.end();
  }
}
