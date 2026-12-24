import mongoose, { Schema, type Document } from 'mongoose';
import { MIN_SESSION_DATE } from '../config/env.js';
import type { IBilingualText } from './Category.js';

export type SessionStatus = 'draft' | 'published';

export interface ISession extends Document {
  code: string;
  title: IBilingualText;
  sessionDate: Date;
  location: IBilingualText;
  youtubeUrl: string;
  youtubeVideoId: string;
  status: SessionStatus;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const SessionSchema = new Schema<ISession>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      hi: { type: String, required: true, trim: true },
      en: { type: String, required: true, trim: true },
    },
    sessionDate: {
      type: Date,
      required: true,
      validate: {
        validator: (value: Date) =>
          value instanceof Date &&
          !Number.isNaN(value.getTime()) &&
          value >= MIN_SESSION_DATE,
        message: 'sessionDate must be October 1, 2026 (2026-10-01) or later.',
      },
    },
    location: {
      hi: { type: String, default: '[प्लेसहोल्डर स्थान]', trim: true },
      en: { type: String, default: '[Placeholder Venue]', trim: true },
    },
    youtubeUrl: {
      type: String,
      required: true,
      trim: true,
    },
    youtubeVideoId: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
      required: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

SessionSchema.index({ sessionDate: -1 });
SessionSchema.index({ status: 1, sessionDate: -1 });

export const Session = mongoose.model<ISession>('Session', SessionSchema);
