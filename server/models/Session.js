import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
  {
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
    date: { type: Date, required: true },
    topic: { type: String, required: true, trim: true },
    summary: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('Session', sessionSchema);
