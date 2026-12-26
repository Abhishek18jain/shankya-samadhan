import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AUTH_COOKIE_NAME, env } from '../config/env.js';
import { Admin } from '../models/index.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  loginSchema,
  updatePasswordSchema,
  updateProfileSchema,
} from '../validators/schemas.js';

const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function isLocalHttpRequest(req: Request): boolean {
  const host = (req.hostname || req.headers.host || '').toLowerCase();
  return (
    host === 'localhost' ||
    host.startsWith('localhost:') ||
    host === '127.0.0.1' ||
    host.startsWith('127.0.0.1:')
  );
}

function getAuthCookieOptions(req: Request) {
  const forwardedProto = req.headers['x-forwarded-proto'];
  const isHttpsRequest =
    req.secure ||
    forwardedProto === 'https' ||
    (Array.isArray(forwardedProto) && forwardedProto.includes('https'));

  // Never set Secure/SameSite=None on plain local HTTP requests (browsers reject Secure cookies on HTTP)
  const isHostedHttps =
    isHttpsRequest ||
    ((env.isProduction || Boolean(process.env.RENDER) || Boolean(process.env.VERCEL)) &&
      !isLocalHttpRequest(req));

  return {
    httpOnly: true,
    sameSite: isHostedHttps ? ('none' as const) : ('lax' as const),
    secure: isHostedHttps,
    path: '/',
  };
}

function signAdminToken(admin: {
  _id: unknown;
  email: string;
  role: 'admin';
  tokenVersion?: number;
}): string {
  return jwt.sign(
    {
      sub: String(admin._id),
      email: admin.email,
      role: admin.role,
      tv: admin.tokenVersion ?? 0,
    },
    env.jwtSecret,
    { expiresIn: '7d' }
  );
}

/**
 * POST /api/v1/auth/login
 * Validates credentials against MongoDB Admin user and sets HttpOnly JWT cookie.
 */
export async function loginAdmin(req: Request, res: Response): Promise<void> {
  const parsed = loginSchema.parse(req.body);
  const normalizedEmail = parsed.email.toLowerCase().trim();

  const admin = await Admin.findOne({ email: normalizedEmail }).select(
    '+passwordHash'
  );

  if (!admin) {
    throw new HttpError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  if (admin.role !== 'admin') {
    throw new HttpError(
      403,
      'Admin privileges are required to access this portal',
      'FORBIDDEN'
    );
  }

  if (!admin.passwordHash) {
    throw new HttpError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const isMatch = await bcrypt.compare(parsed.password, admin.passwordHash);
  if (!isMatch) {
    throw new HttpError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const token = signAdminToken(admin);

  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getAuthCookieOptions(req),
    maxAge: COOKIE_MAX_AGE_MS,
  });

  res.status(200).json({
    admin: {
      id: String(admin._id),
      email: admin.email,
      displayName: admin.displayName,
      role: admin.role,
    },
  });
}

/**
 * POST /api/v1/auth/logout
 */
export function logoutAdmin(req: Request, res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, getAuthCookieOptions(req));
  res.status(200).json({ success: true });
}

/**
 * GET /api/v1/auth/me
 */
export function getCurrentAdmin(req: Request, res: Response): void {
  res.status(200).json({ admin: req.admin });
}

/**
 * PATCH /api/v1/auth/profile
 */
export async function updateAdminProfile(
  req: Request,
  res: Response
): Promise<void> {
  const parsed = updateProfileSchema.parse(req.body);
  const admin = await Admin.findByIdAndUpdate(
    req.admin!.id,
    {
      displayName: parsed.displayName,
      email: parsed.email.toLowerCase(),
    },
    { new: true, runValidators: true }
  ).lean();

  if (!admin) {
    throw new HttpError(404, 'Admin account not found', 'NOT_FOUND');
  }

  // Re-issue cookie so JWT email claim remains in sync
  const refreshedToken = signAdminToken(admin);
  res.cookie(AUTH_COOKIE_NAME, refreshedToken, {
    ...getAuthCookieOptions(req),
    maxAge: COOKIE_MAX_AGE_MS,
  });

  res.status(200).json({
    admin: {
      id: String(admin._id),
      email: admin.email,
      displayName: admin.displayName,
      role: admin.role,
    },
  });
}

/**
 * PATCH /api/v1/auth/password
 */
export async function updateAdminPassword(
  req: Request,
  res: Response
): Promise<void> {
  const parsed = updatePasswordSchema.parse(req.body);
  const admin = await Admin.findById(req.admin!.id).select('+passwordHash');

  if (!admin) {
    throw new HttpError(404, 'Admin account not found', 'NOT_FOUND');
  }

  const isCurrentValid = await bcrypt.compare(
    parsed.currentPassword,
    admin.passwordHash
  );
  if (!isCurrentValid) {
    throw new HttpError(
      400,
      'Current password is incorrect',
      'INVALID_CURRENT_PASSWORD'
    );
  }

  admin.passwordHash = await bcrypt.hash(parsed.newPassword, 12);
  admin.tokenVersion = (admin.tokenVersion ?? 0) + 1;
  admin.passwordChangedAt = new Date();
  await admin.save();

  // Re-issue a fresh session cookie for this browser while invalidating all older tokens
  const refreshedToken = signAdminToken(admin);
  res.cookie(AUTH_COOKIE_NAME, refreshedToken, {
    ...getAuthCookieOptions(req),
    maxAge: COOKIE_MAX_AGE_MS,
  });

  res.status(200).json({ success: true });
}
