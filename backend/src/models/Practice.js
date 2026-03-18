const mongoose = require('mongoose');


const practiceSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Practice must belong to a course']
    },
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson'
    },
    title: {
      type: String,
      required: [true, 'Please provide a practice title'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide a problem description'],
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      required: [true, 'Please provide difficulty level'],
      default: 'Easy'
    },
    points: {
      type: Number,
      required: [true, 'Please provide points for this practice'],
      min: [1, 'Points must be at least 1'],
      default: 10
    },
    starterCode: {
      type: String,
      default: ''
    },
    solution: {
      type: String,
      required: [true, 'Please provide a solution']
    },
    testCases: [
      {
        input: {
          type: String,
          required: true
        },
        expectedOutput: {
          type: String,
          required: true
        },
        isHidden: {
          type: Boolean,
          default: false
        }
      }
    ],
    hints: [
      {
        type: String,
        trim: true
      }
    ],
    tags: [
      {
        type: String,
        trim: true
      }
    ],
    totalAttempts: {
      type: Number,
      default: 0
    },
    totalSolved: {
      type: Number,
      default: 0
    },
    isPublished: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

practiceSchema.index({ courseId: 1, difficulty: 1 });
practiceSchema.index({ tags: 1 });

practiceSchema.virtual('successRate').get(function () {
  if (this.totalAttempts === 0) return 0;
  return Math.round((this.totalSolved / this.totalAttempts) * 100);
});

const Practice = mongoose.model('Practice', practiceSchema);

module.exports = Practice;