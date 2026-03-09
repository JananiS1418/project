import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
  },
  { timestamps: true }
);

bookingSchema.index({ studentId: 1, lessonId: 1 }, { unique: true });

export default mongoose.model('Booking', bookingSchema);
