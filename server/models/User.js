import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true },
  role: { type: String, default: 'user' },
  standard: { type: String, required: true },
  stream: { type: String },
  combination: { type: String },
  bio: { type: String },
  photo: { type: String },
  subscription_tier: { type: String, default: 'free' },
  subscription_expiry: { type: String },
  download_count: { type: Number, default: 0 },
  institution: { type: String }
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
