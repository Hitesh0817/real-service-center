import mongoose, { Schema, type Model } from "mongoose";
import type { ReviewStatus } from "../../src/types.js";

export const REVIEW_STATUSES: ReviewStatus[] = [
  "PENDING_APPROVAL",
  "APPROVED",
  "REJECTED",
];

export interface ReviewDoc {
  id: string;
  author: string;
  roleOrLocation: string;
  rating: number;
  date: string;
  source: "Google Maps" | "Verified Client";
  partPurchased?: string;
  comment: string;
  likes: number;
  isUserAdded: boolean;
  status: ReviewStatus;
  approvedAt?: Date;
  createdAt?: Date;
  customerPhone?: string;
  customerEmail?: string;
}

const ReviewSchema = new Schema<ReviewDoc>(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    author: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    roleOrLocation: { type: String, trim: true, maxlength: 160, default: "Verified Customer" },
    rating: { type: Number, required: true, min: 1, max: 5 },
    date: { type: String, trim: true, maxlength: 60, default: "Just now" },
    source: {
      type: String,
      enum: ["Google Maps", "Verified Client"],
      default: "Verified Client",
    },
    partPurchased: { type: String, trim: true, maxlength: 200 },
    comment: { type: String, required: true, trim: true, minlength: 1, maxlength: 3000 },
    likes: { type: Number, default: 0, min: 0 },
    isUserAdded: { type: Boolean, default: true },
    status: {
      type: String,
      required: true,
      enum: REVIEW_STATUSES,
      default: "PENDING_APPROVAL",
      index: true,
    },
    approvedAt: { type: Date },
    // Private customer contact fields are excluded from queries by default
    customerPhone: { type: String, trim: true, maxlength: 40, select: false },
    customerEmail: { type: String, trim: true, maxlength: 200, select: false },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
    collection: "reviews",
    toJSON: {
      virtuals: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret._id;
        delete ret.__v;
        delete ret.updatedAt;
        if (ret.createdAt instanceof Date) {
          ret.createdAt = ret.createdAt.toISOString();
        }
        if (ret.approvedAt instanceof Date) {
          ret.approvedAt = ret.approvedAt.toISOString();
        }
        return ret;
      },
    },
  }
);

ReviewSchema.index({ status: 1, createdAt: -1 });

export const ReviewModel: Model<ReviewDoc> =
  mongoose.models.Review || mongoose.model<ReviewDoc>("Review", ReviewSchema);
