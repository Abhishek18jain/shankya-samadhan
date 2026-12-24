import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type SubmissionStatus =
  | 'pending'
  | 'reviewed'
  | 'shortlisted'
  | 'answered'
  | 'archived';

export interface ISubmission extends Document {
  referenceCode: string;
  name: string;
  address: string;
  categoryId?: Types.ObjectId;
  question: string;
  phone?: string;
  email?: string;
  status: SubmissionStatus;
  internalNote: string;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SubmissionSchema = new Schema<ISubmission>(
  {
    referenceCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },
    address: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 250,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: false,
      index: true,
    },
    question: {
      type: String,
      required: true,
      trim: true,
      minlength: 15,
      maxlength: 1000,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 200,
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'shortlisted', 'answered', 'archived'],
      default: 'pending',
      required: true,
      index: true,
    },
    internalNote: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2000,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  { timestamps: true }
);

SubmissionSchema.index({ submittedAt: -1, _id: -1 });
SubmissionSchema.index({ status: 1, submittedAt: -1, _id: -1 });

export const Submission = mongoose.model<ISubmission>(
  'Submission',
  SubmissionSchema
);
