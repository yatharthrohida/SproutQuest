import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { pool } from './config/db.js';
import { createSessionMiddleware } from './config/session.js';
import apiRoutes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const clientDistPath = path.resolve(currentDir, '../../dist');

// Trust reverse proxy headers in hosted environments (e.g., Render)
app.set('trust proxy', 1);

// HTTP security headers
app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (curl, Postman, health checks)
      if (!origin || env.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    allowedHeaders: ['Content-Type', 'X-CSRF-Token', 'X-Time-Zone'],
  })
);

// Request body size limits
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: false, limit: '16kb' }));

// PostgreSQL-backed session middleware
if (pool) {
  app.use(createSessionMiddleware());
}

// Keep API routes ahead of the frontend so API 404s remain JSON responses.
app.use('/api', apiRoutes);

// Serve the Vite production build from the same origin as the API.
app.use(express.static(clientDistPath));

// Support React Router routes on refresh without swallowing unknown API routes.
app.use((req, res, next) => {
  if (
    req.method !== 'GET' ||
    req.path === '/api' ||
    req.path.startsWith('/api/') ||
    !req.accepts('html')
  ) {
    return next();
  }

  return res.sendFile(path.join(clientDistPath, 'index.html'));
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
