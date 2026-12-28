import mongoose, { Schema, type Model } from "mongoose";

export interface AdminAccountDoc {
  singletonKey: string;
  username: string;
  passwordHash: string;
  passwordSalt: string;
  role: "admin";
  createdAt?: Date;
  updatedAt?: Date;
}

const AdminAccountSchema = new Schema<AdminAccountDoc>(
  {
    // Ensures only a single bootstrap admin account can ever be claimed atomically
    singletonKey: {
      type: String,
      required: true,
      unique: true,
      default: "primary_admin",
    },
    username: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 80,
      unique: true,
    },
    passwordHash: { type: String, required: true, select: false },
    passwordSalt: { type: String, required: true, select: false },
    role: { type: String, enum: ["admin"], default: "admin" },
  },
  {
    timestamps: true,
    collection: "admin_accounts",
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        delete ret.passwordSalt;
        return ret;
      },
    },
  }
);

export const AdminAccountModel: Model<AdminAccountDoc> =
  mongoose.models.AdminAccount ||
  mongoose.model<AdminAccountDoc>("AdminAccount", AdminAccountSchema);
