import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { pool } from './config/db.js';
import { createSessionMiddleware } from './config/session.js';
import apiRoutes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientBuildDirectory = path.resolve(currentDirectory, '../../dist');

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

app.use('/api', apiRoutes);

// Serve the built React application from the same origin in production.
if (env.isProduction) {
  app.use(express.static(clientBuildDirectory));

  // Let React Router handle client-side routes while keeping unknown API
  // endpoints on the JSON not-found handler below.
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }

    res.sendFile(path.join(clientBuildDirectory, 'index.html'), (err) => {
      if (err) next(err);
    });
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
