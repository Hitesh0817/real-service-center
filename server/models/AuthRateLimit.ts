import mongoose, { Schema, type Model } from "mongoose";

export interface AuthRateLimitDoc {
  key: string;
  count: number;
  resetAt: Date;
}

const AuthRateLimitSchema = new Schema<AuthRateLimitDoc>(
  {
    key: { type: String, required: true, unique: true, trim: true, maxlength: 160 },
    count: { type: Number, required: true, default: 1, min: 0 },
    // MongoDB TTL index automatically purges expired rate-limit buckets
    resetAt: { type: Date, required: true, index: { expires: 0 } },
  },
  {
    collection: "admin_login_rate_limits",
    versionKey: false,
  }
);

export const AuthRateLimitModel: Model<AuthRateLimitDoc> =
  mongoose.models.AuthRateLimit ||
  mongoose.model<AuthRateLimitDoc>("AuthRateLimit", AuthRateLimitSchema);
