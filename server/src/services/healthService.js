import { checkDatabaseConnection } from '../config/db.js';
import { env } from '../config/env.js';

export async function getHealthStatus() {
  const database = await checkDatabaseConnection();
  const isHealthy = database.connected;

  return {
    httpStatus: isHealthy ? 200 : 503,
    body: {
      status: isHealthy ? 'ok' : 'degraded',
      service: 'sproutquest-api',
      environment: env.nodeEnv,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      database: {
        status: database.status,
        ...(typeof database.latencyMs === 'number'
          ? { latencyMs: database.latencyMs }
          : {}),
      },
    },
  };
}
