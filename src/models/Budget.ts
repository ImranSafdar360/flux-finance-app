import mongoose, { Document, Schema } from 'mongoose';

export interface IBudget extends Document {
  _id: string;
  userId: string;
  name: string;
  description?: string;
  amount: number;
  currency: string;
  category?: string; // Optional - for category-specific budgets
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  endDate: Date;
  spent: number; // Calculated field
  remaining: number; // Calculated field
  isActive: boolean;
  notifications: {
    enabled: boolean;
    threshold: number; // Percentage (0-100)
  };
  createdAt: Date;
  updatedAt: Date;
}

const BudgetSchema = new Schema<IBudget>(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
    },
    name: {
      type: String,
      required: [true, 'Budget name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Budget amount is required'],
      min: [0, 'Budget amount must be positive'],
    },
    currency: {
      type: String,
      required: [true, 'Currency is required'],
      default: 'USD',
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
    },
    period: {
      type: String,
      enum: ['weekly', 'monthly', 'yearly'],
      required: [true, 'Budget period is required'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    spent: {
      type: Number,
      default: 0,
      min: [0, 'Spent amount cannot be negative'],
    },
    remaining: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    notifications: {
      enabled: {
        type: Boolean,
        default: true,
      },
      threshold: {
        type: Number,
        default: 80,
        min: [0, 'Threshold must be between 0 and 100'],
        max: [100, 'Threshold must be between 0 and 100'],
      },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
BudgetSchema.index({ userId: 1, isActive: 1 });
BudgetSchema.index({ userId: 1, startDate: 1, endDate: 1 });

export default mongoose.models.Budget || mongoose.model<IBudget>('Budget', BudgetSchema);
