import mongoose, { Schema, type Model } from "mongoose";

export interface CounterDoc {
  _id: string;
  seq: number;
}

const CounterSchema = new Schema<CounterDoc>(
  {
    _id: { type: String, required: true },
    seq: { type: Number, required: true, default: 0 },
  },
  {
    collection: "counters",
    versionKey: false,
  }
);

export const CounterModel: Model<CounterDoc> =
  mongoose.models.Counter || mongoose.model<CounterDoc>("Counter", CounterSchema);

export async function getNextSequence(name: string): Promise<number> {
  const doc = await CounterModel.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { returnDocument: "after", upsert: true }
  );
  return doc.seq;
}
