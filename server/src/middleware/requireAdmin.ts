import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AUTH_COOKIE_NAME, env } from '../config/env.js';
import { Admin } from '../models/index.js';

interface JwtAdminPayload {
  sub: string;
  email: string;
  role: 'admin';
}

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;

  if (!token) {
    res.status(401).json({
      error: 'Authentication required',
      code: 'UNAUTHORIZED',
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as JwtAdminPayload;
    if (!decoded.sub || decoded.role !== 'admin') {
      res.status(401).json({
        error: 'Invalid authentication token',
        code: 'INVALID_TOKEN',
      });
      return;
    }

    const admin = await Admin.findById(decoded.sub).lean();
    if (!admin) {
      res.status(401).json({
        error: 'Admin account not found',
        code: 'UNAUTHORIZED',
      });
      return;
    }

    if (admin.role !== 'admin') {
      res.status(403).json({
        error: 'Admin privileges required',
        code: 'FORBIDDEN',
      });
      return;
    }

    req.admin = {
      id: String(admin._id),
      email: admin.email,
      displayName: admin.displayName,
      role: 'admin',
    };

    next();
  } catch {
    res.status(401).json({
      error: 'Invalid or expired authentication token',
      code: 'INVALID_TOKEN',
    });
  }
}
