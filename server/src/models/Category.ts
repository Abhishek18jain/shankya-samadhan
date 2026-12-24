import mongoose, { Schema, type Document } from 'mongoose';

export interface IBilingualText {
  hi: string;
  en: string;
}

export interface ICategory extends Document {
  slug: string;
  name: IBilingualText;
  description: IBilingualText;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      hi: { type: String, required: true, trim: true },
      en: { type: String, required: true, trim: true },
    },
    description: {
      hi: { type: String, default: '', trim: true },
      en: { type: String, default: '', trim: true },
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

CategorySchema.index({ displayOrder: 1 });

export const Category = mongoose.model<ICategory>('Category', CategorySchema);
