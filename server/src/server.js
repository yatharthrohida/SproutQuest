import app from './app.js';
import { env, validateEnv } from './config/env.js';
import { checkDatabaseConnection, closePool } from './config/db.js';

async function startServer() {
  const { warnings } = validateEnv();
  for (const warning of warnings) {
    console.warn(`[config] ${warning}`);
  }

  const server = app.listen(env.port, () => {
    console.log(
      `[server] SproutQuest API listening on http://localhost:${env.port} (${env.nodeEnv})`
    );
  });

  // Check initial database connectivity without crashing the server if unavailable
  const dbStatus = await checkDatabaseConnection();
  if (dbStatus.connected) {
    console.log(`[db] Connected to PostgreSQL (${dbStatus.latencyMs}ms)`);
  } else {
    console.warn(`[db] Database status: ${dbStatus.status}`);
  }

  const shutdown = async (signal) => {
    console.log(`\n[server] Received ${signal}. Closing server gracefully...`);
    server.close(async () => {
      await closePool();
      console.log('[server] Shutdown complete.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[server] Fatal startup error:', err.message);
  process.exit(1);
});
