import mongoose from 'mongoose';
import { env } from './env.js';

function hasExplicitDbName(uri: string): boolean {
  try {
    const parsed = new URL(uri);
    return parsed.pathname.replace(/^\/+/, '').length > 0;
  } catch {
    return false;
  }
}

export async function connectDatabase(): Promise<void> {
  mongoose.set('strictQuery', true);
  const options = hasExplicitDbName(env.mongodbUri)
    ? undefined
    : { dbName: env.mongodbDbName };
  await mongoose.connect(env.mongodbUri, options);
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
