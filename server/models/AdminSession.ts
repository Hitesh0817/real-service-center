import mongoose, { Schema, type Model } from "mongoose";

export interface AdminSessionDoc {
  tokenHash: string;
  username: string;
  role: "admin";
  authSource: "env" | "database";
  createdAt: Date;
  expiresAt: Date;
  lastUsedAt: Date;
}

const AdminSessionSchema = new Schema<AdminSessionDoc>(
  {
    // Only the SHA-256 hash of the opaque bearer token is ever persisted
    tokenHash: { type: String, required: true, unique: true, index: true },
    username: { type: String, required: true, trim: true, maxlength: 80 },
    role: { type: String, enum: ["admin"], default: "admin" },
    authSource: { type: String, enum: ["env", "database"], required: true },
    createdAt: { type: Date, default: Date.now },
    // MongoDB TTL index automatically purges expired sessions
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    lastUsedAt: { type: Date, default: Date.now },
  },
  {
    collection: "admin_sessions",
    versionKey: false,
  }
);

export const AdminSessionModel: Model<AdminSessionDoc> =
  mongoose.models.AdminSession ||
  mongoose.model<AdminSessionDoc>("AdminSession", AdminSessionSchema);
