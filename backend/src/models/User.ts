import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'vip' | 'editor' | 'admin';
  isBanned: boolean;
  banReason?: string;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'vip', 'editor', 'admin'], default: 'user' },
  isBanned: { type: Boolean, default: false },
  banReason: { type: String, default: null }
}, { timestamps: true });

export default model<IUser>('User', UserSchema);