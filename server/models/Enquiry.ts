import mongoose, { Schema, type Model } from "mongoose";
import type { EnquiryStatus } from "../../src/types.js";

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  "NEW",
  "AI ASSISTING",
  "WAITING FOR CUSTOMER",
  "HUMAN REVIEW",
  "QUOTE REQUIRED",
  "QUOTED",
  "DISPATCHED",
  "RESOLVED",
  "CLOSED",
];

export interface EnquiryItemDoc {
  productCode: string;
  productName?: string;
  description: string;
  category: string;
  quantity: number;
  notes?: string;
}

export interface EnquiryDoc {
  id: string;
  createdAt: Date;
  customerName: string;
  phone: string;
  email: string;
  company?: string;
  modelNumber?: string;
  items: EnquiryItemDoc[];
  status: EnquiryStatus;
  message: string;
  photos?: string[];
  aiSummary?: string;
  isArchived: boolean;
}

const EnquiryItemSchema = new Schema<EnquiryItemDoc>(
  {
    productCode: { type: String, required: true, trim: true, maxlength: 100 },
    productName: { type: String, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    category: { type: String, required: true, trim: true, maxlength: 120 },
    quantity: { type: Number, required: true, min: 1, max: 1000, default: 1 },
    notes: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const EnquirySchema = new Schema<EnquiryDoc>(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    customerName: { type: String, required: true, trim: true, minlength: 1, maxlength: 160 },
    phone: { type: String, required: true, trim: true, minlength: 6, maxlength: 40 },
    email: { type: String, trim: true, maxlength: 200, default: "" },
    company: { type: String, trim: true, maxlength: 200, default: "" },
    modelNumber: { type: String, trim: true, maxlength: 200, default: "" },
    items: { type: [EnquiryItemSchema], default: [] },
    status: {
      type: String,
      required: true,
      enum: ENQUIRY_STATUSES,
      default: "NEW",
      index: true,
    },
    message: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: "Parts inquiry requested via catalog portal.",
    },
    photos: { type: [String], default: [] },
    aiSummary: { type: String, trim: true, maxlength: 2000 },
    isArchived: { type: Boolean, default: false, index: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
    collection: "enquiries",
    toJSON: {
      virtuals: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret._id;
        delete ret.__v;
        delete ret.updatedAt;
        if (ret.createdAt instanceof Date) {
          ret.createdAt = ret.createdAt.toISOString();
        }
        return ret;
      },
    },
  }
);

EnquirySchema.index({ createdAt: -1 });

export const EnquiryModel: Model<EnquiryDoc> =
  mongoose.models.Enquiry || mongoose.model<EnquiryDoc>("Enquiry", EnquirySchema);
