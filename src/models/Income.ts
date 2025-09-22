import mongoose, { Document, Schema } from 'mongoose';

export interface IIncome extends Document {
  _id: string;
  userId: string;
  amount: number;
  currency: string;
  description: string;
  source: string;
  category: 'salary' | 'freelance' | 'investment' | 'business' | 'gift' | 'other';
  date: Date;
  isRecurring: boolean;
  recurringPattern?: {
    frequency: 'weekly' | 'monthly' | 'yearly';
    interval: number;
    endDate?: Date;
    nextDueDate?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

const IncomeSchema = new Schema<IIncome>(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount must be positive'],
    },
    currency: {
      type: String,
      required: [true, 'Currency is required'],
      default: 'USD',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    source: {
      type: String,
      required: [true, 'Income source is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['salary', 'freelance', 'investment', 'business', 'gift', 'other'],
      required: [true, 'Income category is required'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringPattern: {
      frequency: {
        type: String,
        enum: ['weekly', 'monthly', 'yearly'],
      },
      interval: {
        type: Number,
        min: 1,
      },
      endDate: Date,
      nextDueDate: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
IncomeSchema.index({ userId: 1, date: -1 });
IncomeSchema.index({ userId: 1, category: 1 });
IncomeSchema.index({ userId: 1, amount: -1 });

export default mongoose.models.Income || mongoose.model<IIncome>('Income', IncomeSchema);
