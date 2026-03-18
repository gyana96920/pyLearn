const mongoose = require('mongoose');

const examSubmissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    examId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam',
      required: true
    },
    answers: [{
      questionId: mongoose.Schema.Types.ObjectId,
      answer: mongoose.Schema.Types.Mixed,
      isCorrect: Boolean,
      marksAwarded: {
        type: Number,
        default: 0
      }
    }],
    score: {
      type: Number,
      required: true,
      default: 0
    },
    percentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    status: {
      type: String,
      enum: ['in_progress', 'submitted', 'graded'],
      default: 'in_progress'
    },
    isPassed: {
      type: Boolean,
      default: false
    },
    attemptNumber: {
      type: Number,
      required: true,
      min: 1
    },
    startedAt: {
      type: Date,
      default: Date.now
    },
    submittedAt: Date,
    timeTaken: {
      type: Number,
      default: 0
    },
    feedback: String
  },
  { timestamps: true }
);

examSubmissionSchema.index({ userId: 1, examId: 1 });

module.exports = mongoose.model('ExamSubmission', examSubmissionSchema);