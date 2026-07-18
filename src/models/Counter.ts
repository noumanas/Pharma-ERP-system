import { Schema, model, models, Types } from "mongoose";

const CounterSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
  branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
  sequenceName: { type: String, required: true },
  value: { type: Number, default: 0 },
});

CounterSchema.index({ organizationId: 1, branchId: 1, sequenceName: 1 }, { unique: true });

export const Counter = models.Counter || model("Counter", CounterSchema);

export async function getNextSequence(
  organizationId: Types.ObjectId | string,
  branchId: Types.ObjectId | string,
  sequenceName: string,
): Promise<number> {
  const doc = await Counter.findOneAndUpdate(
    { organizationId, branchId, sequenceName },
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: "after" },
  );
  return doc.value;
}
