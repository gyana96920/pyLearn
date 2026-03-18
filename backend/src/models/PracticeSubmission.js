const mongoose = require('mongoose');

const practiceSubmissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Submission must belong to a user']
    },
    practiceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Practice',
      required: [true, 'Submission must belong to a practice problem']
    },
    code: {
      type: String,
      required: [true, 'Please provide submitted code']
    },
    status: {
      type: String,
      enum: ['pending', 'passed', 'failed', 'error'],
      default: 'pending'
    },
    testResults: [
      {
        testCaseIndex: Number,
        passed: Boolean,
        actualOutput: String,
        expectedOutput: String,
        error: String
      }
    ],
    executionTime: {
      type: Number,
      default: 0
    },
    pointsEarned: {
      type: Number,
      default: 0,
      min: [0, 'Points earned cannot be negative']
    },
    attemptNumber: {
      type: Number,
      required: true,
      min: [1, 'Attempt number must be at least 1']
    },
    feedback: {
      type: String,
      maxlength: [1000, 'Feedback cannot exceed 1000 characters']
    }
  },
  {
    timestamps: true
  }
);

practiceSubmissionSchema.index({ userId: 1, practiceId: 1 });
practiceSubmissionSchema.index({ userId: 1, status: 1 });

practiceSubmissionSchema.post('save', async function () {
  const Practice = mongoose.model('Practice');
  const practice = await Practice.findById(this.practiceId);
  
  if (practice) {
    practice.totalAttempts += 1;
    
    if (this.status === 'passed') {
      const previousSuccess = await this.constructor.findOne({
        userId: this.userId,
        practiceId: this.practiceId,
        status: 'passed',
        _id: { $ne: this._id }
      });
      
      if (!previousSuccess) {
        practice.totalSolved += 1;
      }
    }
    
    await practice.save();
  }
});

practiceSubmissionSchema.statics.getBestSubmission = async function (userId, practiceId) {
  return await this.findOne({
    userId,
    practiceId,
    status: 'passed'
  })
    .sort({ pointsEarned: -1, executionTime: 1, createdAt: 1 })
    .limit(1);
};

const PracticeSubmission = mongoose.model('PracticeSubmission', practiceSubmissionSchema);

module.exports = PracticeSubmission;