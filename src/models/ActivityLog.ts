import mongoose, { Document, Schema } from 'mongoose';

export interface IActivityLog extends Document {
  _id: string;
  userId: string;
  action: string;
  entityType: 'expense' | 'income' | 'budget' | 'category' | 'user';
  entityId: string;
  details: {
    oldValue?: unknown;
    newValue?: unknown;
    description: string;
  };
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
    },
    action: {
      type: String,
      required: [true, 'Action is required'],
      enum: ['create', 'update', 'delete', 'view', 'export', 'login', 'logout'],
    },
    entityType: {
      type: String,
      required: [true, 'Entity type is required'],
      enum: ['expense', 'income', 'budget', 'category', 'user'],
    },
    entityId: {
      type: String,
      required: [true, 'Entity ID is required'],
    },
    details: {
      oldValue: Schema.Types.Mixed,
      newValue: Schema.Types.Mixed,
      description: {
        type: String,
        required: [true, 'Description is required'],
      },
    },
    ipAddress: String,
    userAgent: String,
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Indexes for better query performance
ActivityLogSchema.index({ userId: 1, createdAt: -1 });
ActivityLogSchema.index({ entityType: 1, entityId: 1 });
ActivityLogSchema.index({ action: 1, createdAt: -1 });

export default mongoose.models.ActivityLog || mongoose.model<IActivityLog>('ActivityLog', ActivityLogSchema);
