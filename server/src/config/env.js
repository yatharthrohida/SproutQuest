import dotenv from 'dotenv';

dotenv.config();

const DEFAULT_PORT = 5000;
const DEFAULT_CLIENT_URL = 'http://localhost:5173';

function parsePort(rawPort) {
  if (!rawPort) return DEFAULT_PORT;
  const parsed = Number.parseInt(rawPort, 10);
  if (Number.isNaN(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error(`Invalid PORT environment variable: "${rawPort}"`);
  }
  return parsed;
}

const rawClientUrl = (process.env.CLIENT_URL || DEFAULT_CLIENT_URL).trim();

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: parsePort(process.env.PORT),
  clientUrl: rawClientUrl,
  allowedOrigins: rawClientUrl
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  sessionSecret: (process.env.SESSION_SECRET || '').trim(),
};

/**
 * Validates required runtime configuration and logs clear warnings
 * without printing secret values.
 */
export function validateEnv() {
  const warnings = [];

  if (!env.databaseUrl) {
    warnings.push(
      'DATABASE_URL is not set. Database connectivity checks and migrations will fail until configured.'
    );
  } else {
    try {
      const parsed = new URL(env.databaseUrl);
      if (!parsed.protocol.startsWith('postgres')) {
        throw new Error('Protocol must be postgres:// or postgresql://');
      }
    } catch {
      throw new Error(
        'Invalid DATABASE_URL format. Expected a valid postgresql:// connection string.'
      );
    }
  }

  if (!env.sessionSecret) {
    if (env.isProduction) {
      throw new Error('SESSION_SECRET must be set in production.');
    }
    warnings.push(
      'SESSION_SECRET is not set. Authentication sessions require SESSION_SECRET.'
    );
  } else if (env.isProduction && env.sessionSecret.length < 32) {
    throw new Error(
      'SESSION_SECRET must be at least 32 characters long in production.'
    );
  }

  return { warnings };
}
