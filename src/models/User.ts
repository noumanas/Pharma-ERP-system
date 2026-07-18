import { Schema, model, models, InferSchemaType, Types } from "mongoose";
import { ROLES } from "@/lib/utils/constants";

const UserSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch" },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ROLES, required: true },
    isSuperAdmin: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { passwordHash, ...rest } = ret;
        return rest;
      },
    },
  },
);

export type UserDoc = InferSchemaType<typeof UserSchema> & { _id: Types.ObjectId };

export const User = models.User || model("User", UserSchema);
