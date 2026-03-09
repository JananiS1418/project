import mongoose from 'mongoose';

const testSubmissionSchema = new mongoose.Schema(
  {
    testId: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    answers: [{ questionIndex: Number, selectedIndex: Number }],
    submittedAt: { type: Date, default: Date.now },
    score: { type: Number },
  },
  { timestamps: true }
);

testSubmissionSchema.index({ testId: 1, studentId: 1 }, { unique: true });

export default mongoose.model('TestSubmission', testSubmissionSchema);
