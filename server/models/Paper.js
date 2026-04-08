import mongoose from 'mongoose';

const paperSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  class: { type: String, required: true },
  stream: { type: String },
  combination: { type: String },
  subject: { type: String, required: true },
  chapter: { type: String },
  year: { type: String },
  title: { type: String, required: true },
  url: { type: String, required: true }
}, { timestamps: true });

export const Paper = mongoose.model('Paper', paperSchema);
