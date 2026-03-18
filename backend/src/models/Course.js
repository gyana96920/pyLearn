const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a course title'],
      trim: true,
      unique: true,
      minlength: [3, 'Title must be at least 3 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide a course description']
    },
    category: {
      type: String,
      required: true,
      enum: ['Programming', 'Web Development', 'Data Science', 'Machine Learning', 'Other'],
      default: 'Programming'
    },
    level: {
      type: String,
      required: true,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner'
    },
    thumbnail: {
      type: String,
      default: ''
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    duration: {
      type: Number,
      required: true
    },
    totalLessons: {
      type: Number,
      default: 0
    },
    enrolledStudents: {
      type: Number,
      default: 0
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    isPublished: {
      type: Boolean,
      default: false
    },
    tags: [String],
    prerequisites: [String],
    learningOutcomes: [String]
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for lessons
courseSchema.virtual('lessons', {
  ref: 'Lesson',
  localField: '_id',
  foreignField: 'courseId'
});

module.exports = mongoose.model('Course', courseSchema);