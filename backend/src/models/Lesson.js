const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Please provide a lesson title'],
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    content: {
      type: String,
      required: true
    },
    order: {
      type: Number,
      required: true,
      min: 1
    },
    duration: {
      type: Number,
      required: true,
      min: 1
    },
    videoUrl: {
      type: String,
      default: ''
    },
    resources: [{
      title: String,
      url: String,
      type: {
        type: String,
        enum: ['pdf', 'video', 'link', 'code', 'other'],
        default: 'link'
      }
    }],
    codeExamples: [{
      title: String,
      code: String,
      language: {
        type: String,
        default: 'python'
      },
      explanation: String
    }],
    isPublished: {
      type: Boolean,
      default: false
    },
    isFree: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// Unique order within a course
lessonSchema.index({ courseId: 1, order: 1 }, { unique: true });

module.exports = mongoose.model('Lesson', lessonSchema);