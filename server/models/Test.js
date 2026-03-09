import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true, trim: true },
  options: [{ type: String, trim: true }],
  correctIndex: { type: Number, required: true },
}, { _id: false });

const testSchema = new mongoose.Schema(
  {
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
    mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    questions: [questionSchema],
    durationMinutes: { type: Number, default: 30 },
  },
  { timestamps: true }
);

export default mongoose.model('Test', testSchema);
