import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { env } from '../config/env.js';

export class HttpError extends Error {
  statusCode: number;
  code: string;
  details?: unknown;

  constructor(
    statusCode: number,
    message: string,
    code = 'BAD_REQUEST',
    details?: unknown
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    error: 'API route not found',
    code: 'NOT_FOUND',
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  // Handle malformed JSON request bodies gracefully as 400
  const bodyParseErr = err as { status?: number; type?: string };
  if (
    err instanceof SyntaxError &&
    (bodyParseErr.status === 400 || bodyParseErr.type === 'entity.parse.failed')
  ) {
    res.status(400).json({
      error: 'Invalid JSON payload',
      code: 'INVALID_JSON',
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: err.flatten(),
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    res.status(400).json({
      error: env.isProduction ? 'Validation failed' : err.message,
      code: 'MONGOOSE_VALIDATION_ERROR',
      ...(!env.isProduction ? { details: err.errors } : {}),
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      error: `Invalid identifier for field "${err.path}"`,
      code: 'INVALID_ID',
    });
    return;
  }

  const mongoErr = err as { code?: number; keyPattern?: Record<string, unknown> };
  if (mongoErr && mongoErr.code === 11000) {
    res.status(409).json({
      error: 'A record with that unique value already exists.',
      code: 'DUPLICATE_KEY',
      ...(!env.isProduction && mongoErr.keyPattern
        ? { details: mongoErr.keyPattern }
        : {}),
    });
    return;
  }

  console.error('[Server Error]', err);
  res.status(500).json({
    error: 'Internal server error',
    code: 'INTERNAL_SERVER_ERROR',
  });
}
