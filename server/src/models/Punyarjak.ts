import mongoose, { Schema, type Document } from 'mongoose';
import type { IBilingualText } from './Category.js';

export interface IPunyarjak extends Document {
  name: string;
  city: string;
  nameLocalized: IBilingualText;
  cityLocalized: IBilingualText;
  photoUrl: string;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const PunyarjakSchema = new Schema<IPunyarjak>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    nameLocalized: {
      hi: { type: String, default: '', trim: true },
      en: { type: String, default: '', trim: true },
    },
    cityLocalized: {
      hi: { type: String, default: '', trim: true },
      en: { type: String, default: '', trim: true },
    },
    photoUrl: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

PunyarjakSchema.index({ displayOrder: 1, createdAt: 1 });

export const Punyarjak = mongoose.model<IPunyarjak>(
  'Punyarjak',
  PunyarjakSchema
);
