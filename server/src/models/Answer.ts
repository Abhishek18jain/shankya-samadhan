import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type { IBilingualText } from './Category.js';

export type AnswerStatus = 'draft' | 'published';

export interface IAnswerRevision {
  version: number;
  editedBy: string;
  editedAt: Date;
  summary: string;
}

export interface IAnswer extends Document {
  sessionId: Types.ObjectId;
  categoryId: Types.ObjectId;
  question: IBilingualText;
  answer: IBilingualText;
  startTimeSec: number;
  endTimeSec: number;
  status: AnswerStatus;
  isVerified: boolean;
  verifiedAt?: Date;
  revisions: IAnswerRevision[];
  createdAt: Date;
  updatedAt: Date;
}

const AnswerRevisionSchema = new Schema<IAnswerRevision>(
  {
    version: { type: Number, required: true, min: 1 },
    editedBy: { type: String, required: true, trim: true },
    editedAt: { type: Date, required: true, default: Date.now },
    summary: { type: String, required: true, trim: true },
  },
  { _id: true }
);

const AnswerSchema = new Schema<IAnswer>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
      index: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    question: {
      hi: { type: String, default: '', trim: true },
      en: { type: String, default: '', trim: true },
    },
    answer: {
      hi: { type: String, default: '', trim: true },
      en: { type: String, default: '', trim: true },
    },
    startTimeSec: {
      type: Number,
      required: true,
      min: 0,
    },
    endTimeSec: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
      required: true,
      index: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verifiedAt: {
      type: Date,
    },
    revisions: {
      type: [AnswerRevisionSchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Enforce startTimeSec < endTimeSec at the Mongoose document level
AnswerSchema.pre('validate', function (next) {
  if (
    typeof this.startTimeSec === 'number' &&
    typeof this.endTimeSec === 'number' &&
    this.startTimeSec >= this.endTimeSec
  ) {
    this.invalidate(
      'endTimeSec',
      'endTimeSec must be strictly greater than startTimeSec (startTimeSec < endTimeSec).'
    );
  }
  next();
});

AnswerSchema.index({ status: 1, verifiedAt: -1, createdAt: -1 });
AnswerSchema.index({ categoryId: 1, status: 1, verifiedAt: -1 });
AnswerSchema.index({ sessionId: 1, startTimeSec: 1 });
AnswerSchema.index({ sessionId: 1, status: 1, startTimeSec: 1 });

export const Answer = mongoose.model<IAnswer>('Answer', AnswerSchema);
