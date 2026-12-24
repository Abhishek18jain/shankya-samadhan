import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Always load server/.env first, then fall back to workspace root .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export const MIN_SESSION_DATE = new Date('2026-10-01T00:00:00.000Z');
export const AUTH_COOKIE_NAME = 'js_admin_token';

export const env = {
  port: Number(process.env.PORT ?? 5000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProduction: process.env.NODE_ENV === 'production',
  mongodbUri:
    process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/jigyasa_samadhan',
  mongodbDbName: process.env.MONGODB_DB_NAME ?? 'jigyasa_samadhan',
  jwtSecret:
    process.env.JWT_SECRET ?? 'dev-only-change-me-in-production-jwt-secret',
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  adminEmail: process.env.ADMIN_EMAIL ?? 'admin@jigyasasamadhan.org',
  adminPassword: process.env.ADMIN_PASSWORD ?? 'Admin@2026!',
};
