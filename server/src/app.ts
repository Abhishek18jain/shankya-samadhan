import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env, normalizeOrigin } from './config/env.js';
import { publicRouter } from './routes/public.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { adminRouter } from './routes/admin.routes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers
  app.use(helmet());

  const allowedOrigins = Array.from(
    new Set(
      [
        'https://shankya-samadhan-src.vercel.app',
        'http://localhost:5173',
        ...env.clientUrls,
      ]
        .map(normalizeOrigin)
        .filter((origin) => Boolean(origin) && origin !== '*')
    )
  );

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
      optionsSuccessStatus: 204,
    })
  );

  // Body & cookie parsers
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Health endpoint
  app.get('/api/v1/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'jigyasa-samadhan-api',
      timestamp: new Date().toISOString(),
    });
  });

  // API v1 routes
  app.use('/api/v1/public', publicRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/admin', adminRouter);

  // 404 & centralized error handler
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
