// An ASHA worker's login account. Not part of the shared package —
// it's an auth/identity concern, unrelated to the clinical Visit model.

import { Schema, model, type HydratedDocument } from 'mongoose';

export interface UserDocument {
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}

export type UserHydratedDocument = HydratedDocument<UserDocument>;

const userSchema = new Schema<UserDocument>({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export const UserModel = model<UserDocument>('User', userSchema);
