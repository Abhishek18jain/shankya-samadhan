import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import { env, normalizeOrigin } from './config/env.js';
import { publicRouter } from './routes/public.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { adminRouter } from './routes/admin.routes.js';
import { publicReadRateLimiter } from './middleware/rateLimiters.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers
  app.use(helmet());

  const defaultOrigins = env.isProduction
    ? ['https://shankya-samadhan-src.vercel.app']
    : ['https://shankya-samadhan-src.vercel.app', 'http://localhost:5173'];

  const allowedOrigins = Array.from(
    new Set(
      [...defaultOrigins, ...env.clientUrls]
        .map(normalizeOrigin)
        .filter((origin) => Boolean(origin) && origin !== '*')
    )
  );
  const allowedOriginSet = new Set(allowedOrigins);

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
      optionsSuccessStatus: 204,
    })
  );

  // CSRF / Origin verification for cookie-authenticated state-changing requests
  const verifyMutationOrigin = (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    if (!STATE_CHANGING_METHODS.has(req.method)) {
      next();
      return;
    }

    const originHeader = req.headers.origin;
    if (originHeader) {
      const normalized = normalizeOrigin(originHeader);
      const requestHost = req.headers.host
        ? `${req.secure || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http'}://${req.headers.host}`
        : '';
      if (
        !allowedOriginSet.has(normalized) &&
        (!requestHost || normalized !== normalizeOrigin(requestHost))
      ) {
        res.status(403).json({
          error: 'Cross-origin request rejected',
          code: 'FORBIDDEN_ORIGIN',
        });
        return;
      }
    }

    next();
  };

  // Body & cookie parsers
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Health endpoint (verifies MongoDB connection readiness)
  app.get('/api/v1/health', (_req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    res.status(dbReady ? 200 : 503).json({
      status: dbReady ? 'ok' : 'degraded',
      database: dbReady ? 'connected' : 'disconnected',
      service: 'jigyasa-samadhan-api',
      timestamp: new Date().toISOString(),
    });
  });

  // API v1 routes
  app.use('/api/v1/public', publicReadRateLimiter, publicRouter);
  app.use('/api/v1/auth', verifyMutationOrigin, authRouter);
  app.use('/api/v1/admin', verifyMutationOrigin, adminRouter);

  // 404 & centralized error handler
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
