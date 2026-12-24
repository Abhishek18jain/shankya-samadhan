import mongoose, { Schema, type Document } from 'mongoose';
import type { IBilingualText } from './Category.js';

export interface ISiteSettings extends Document {
  key: 'default';
  contactEmail: string;
  contactAddress: string;
  contactPhone: string;
  contactHours: string;
  footerNote: IBilingualText;
  createdAt: Date;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: {
      type: String,
      enum: ['default'],
      default: 'default',
      unique: true,
      required: true,
    },
    contactEmail: {
      type: String,
      default: 'contact-placeholder@example.org',
      trim: true,
    },
    contactAddress: {
      type: String,
      default: '[Placeholder Address] Institutional Office, City, India',
      trim: true,
    },
    contactPhone: {
      type: String,
      default: '+91 00000 00000 (Placeholder)',
      trim: true,
    },
    contactHours: {
      type: String,
      default: 'Office Hours: [Placeholder Schedule]',
      trim: true,
    },
    footerNote: {
      hi: {
        type: String,
        default:
          '[प्लेसहोल्डर] जिज्ञासा समाधान अक्टूबर 2026 से आयोजित सत्यापित प्रश्नोत्तर सत्रों का एक सुव्यवस्थित द्विभाषी ज्ञान संग्रहालय है।',
        trim: true,
      },
      en: {
        type: String,
        default:
          '[Placeholder] Jigyasa Samadhan is a structured, verified bilingual Q&A knowledge archive preserving sessions from October 2026 onward.',
        trim: true,
      },
    },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model<ISiteSettings>(
  'SiteSettings',
  SiteSettingsSchema
);
