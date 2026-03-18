const mongoose = require('mongoose');

const examSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['quiz', 'midterm', 'final', 'practice'],
      default: 'quiz'
    },
    duration: {
      type: Number,
      required: true,
      min: 1
    },
    totalMarks: {
      type: Number,
      required: true,
      min: 1
    },
    passingMarks: {
      type: Number,
      required: true,
      min: 1
    },
    questions: [{
      questionText: {
        type: String,
        required: true
      },
      questionType: {
        type: String,
        enum: ['multiple_choice', 'true_false', 'short_answer', 'code'],
        required: true
      },
      options: [String],
      correctAnswer: mongoose.Schema.Types.Mixed,
      marks: {
        type: Number,
        required: true,
        min: 1
      },
      explanation: String
    }],
    attemptsAllowed: {
      type: Number,
      default: 1,
      min: 1
    },
    startDate: Date,
    endDate: Date,
    isPublished: {
      type: Boolean,
      default: false
    },
    shuffleQuestions: {
      type: Boolean,
      default: false
    },
    showResultsImmediately: {
      type: Boolean,
      default: true
    },
    totalAttempts: {
      type: Number,
      default: 0
    },
    averageScore: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Exam', examSchema);