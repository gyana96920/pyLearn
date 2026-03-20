const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson',
      required: true
    },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed'],
      default: 'not_started'
    },
    completionPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    timeSpent: {
      type: Number,
      default: 0
    },
    lastAccessedAt: {
      type: Date,
      default: Date.now
    },
    completedAt: Date,
    notes: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

// One progress record per user-lesson
progressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

// Auto-set completedAt when status is completed
progressSchema.pre('save', function (next) {
  if (this.isModified('status') && this.status === 'completed' && !this.completedAt) {
    this.completedAt = new Date();
    this.completionPercentage = 100;
  }
  next();
});

// ✅ ADDED: Static method to get user statistics
progressSchema.statics.getUserStats = async function(userId) {
  const allProgress = await this.find({ userId });
  
  const totalLessons = allProgress.length;
  const completedLessons = allProgress.filter(p => p.status === 'completed').length;
  const inProgressLessons = allProgress.filter(p => p.status === 'in_progress').length;
  const totalTimeSpent = allProgress.reduce((sum, p) => sum + (p.timeSpent || 0), 0);
  const avgCompletionPercentage = totalLessons > 0 
    ? Math.round(allProgress.reduce((sum, p) => sum + p.completionPercentage, 0) / totalLessons)
    : 0;

  return {
    totalLessons,
    completedLessons,
    inProgressLessons,
    totalTimeSpent,
    avgCompletionPercentage
  };
};

// ✅ ADDED: Static method to calculate course progress
progressSchema.statics.calculateCourseProgress = async function(userId, courseId) {
  const courseProgressRecords = await this.find({ userId, courseId });
  
  if (courseProgressRecords.length === 0) {
    return 0;
  }
  
  const completedCount = courseProgressRecords.filter(p => p.status === 'completed').length;
  const totalCount = courseProgressRecords.length;
  
  return Math.round((completedCount / totalCount) * 100);
};

module.exports = mongoose.model('Progress', progressSchema);