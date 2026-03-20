const Progress = require('../models/Progress');
const Lesson = require('../models/Lesson');
const Course = require('../models/Course');
const PracticeSubmission = require('../models/PracticeSubmission');

/**
 * @desc    Get user's progress for all courses
 * @route   GET /api/progress
 * @access  Private
 */
const getUserProgress = async (req, res) => {
  try {
    const userId = req.user._id;

    const progress = await Progress.find({ userId })
      .populate('courseId', 'title thumbnail')
      .populate('lessonId', 'title order')
      .sort({ lastAccessedAt: -1 });

    res.status(200).json({
      success: true,
      count: progress.length,
      data: {
        progress
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching progress',
      error: error.message
    });
  }
};

/**
 * @desc    Get user's progress for a specific course
 * @route   GET /api/progress/course/:courseId
 * @access  Private
 */
const getCourseProgress = async (req, res) => {
  try {
    const userId = req.user._id;
    const { courseId } = req.params;

    const progress = await Progress.find({ userId, courseId })
      .populate('lessonId', 'title order duration')
      .sort({ 'lessonId.order': 1 });

    // Calculate overall course progress
    const overallProgress = await Progress.calculateCourseProgress(userId, courseId);

    res.status(200).json({
      success: true,
      data: {
        progress,
        overallProgress
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching course progress',
      error: error.message
    });
  }
};

/**
 * @desc    Update lesson progress
 * @route   POST /api/progress/update
 * @access  Private
 */
const updateProgress = async (req, res) => {
  try {
    const userId = req.user._id;
    const { lessonId, status, completionPercentage, timeSpent, notes } = req.body;

    // Validate input
    if (!lessonId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide lessonId'
      });
    }

    // Get lesson to find courseId
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    // Find existing progress or create new
    let progress = await Progress.findOne({ userId, lessonId });

    if (progress) {
      // Update existing progress
      if (status) progress.status = status;
      if (completionPercentage !== undefined) progress.completionPercentage = completionPercentage;
      if (timeSpent !== undefined) progress.timeSpent += timeSpent;
      if (notes !== undefined) progress.notes = notes;
      progress.lastAccessedAt = new Date();
    } else {
      // Create new progress
      progress = await Progress.create({
        userId,
        courseId: lesson.courseId,
        lessonId,
        status: status || 'in_progress',
        completionPercentage: completionPercentage || 0,
        timeSpent: timeSpent || 0,
        notes: notes || ''
      });
    }

    await progress.save();

    res.status(200).json({
      success: true,
      message: 'Progress updated successfully',
      data: {
        progress
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating progress',
      error: error.message
    });
  }
};

/**
 * @desc    Get user statistics
 * @route   GET /api/progress/stats
 * @access  Private
 */
const getUserStats = async (req, res) => {
  try {
    const userId = req.user._id;

    console.log('Getting stats for user:', userId);

    // Get all progress records for user
    const allProgress = await Progress.find({ userId });

    console.log('Found progress records:', allProgress.length);

    // Calculate basic stats
    const totalLessons = allProgress.length;
    const completedLessons = allProgress.filter(p => p.status === 'completed').length;
    const inProgressLessons = allProgress.filter(p => p.status === 'in_progress').length;
    const totalTimeSpent = allProgress.reduce((sum, p) => sum + (p.timeSpent || 0), 0);
    const avgCompletionPercentage = totalLessons > 0
      ? Math.round(allProgress.reduce((sum, p) => sum + p.completionPercentage, 0) / totalLessons)
      : 0;

    // Get enrolled courses
    const enrolledCourses = req.user.enrolledCourses || [];
      const practiceSolved = await PracticeSubmission.countDocuments({
        userId,
        status: 'passed'
      });

    console.log('Enrolled courses:', enrolledCourses.length);

    // Calculate progress for each enrolled course
    const courseProgress = [];
    for (const courseId of enrolledCourses) {
      const courseProgressRecords = await Progress.find({ userId, courseId });
      const course = await Course.findById(courseId).select('title');

      if (course) {
        const courseLessons = await Lesson.countDocuments({ courseId });
        const completed = courseProgressRecords.filter(p => p.status === 'completed').length;
        const progress = courseLessons > 0 ? Math.round((completed / courseLessons) * 100) : 0;

        courseProgress.push({
          courseId,
          courseName: course.title,
          progress
        });
      }
    }

    // Mock weekly progress data (you can calculate real data later)
    const weeklyProgress = [
      { week: 'Mon', hours: 2 },
      { week: 'Tue', hours: 3 },
      { week: 'Wed', hours: 1.5 },
      { week: 'Thu', hours: 4 },
      { week: 'Fri', hours: 2.5 },
      { week: 'Sat', hours: 3 },
      { week: 'Sun', hours: 1 }
    ];

    // Mock topic completion (you can calculate real data later)
    const topics = [
      { name: 'Variables & Data Types', completion: 100 },
      { name: 'Functions', completion: 85 },
      { name: 'Loops & Conditionals', completion: 75 },
      { name: 'Object-Oriented Programming', completion: 40 },
      { name: 'File Handling', completion: 20 }
    ];

    // Calculate accuracy
    const correctAnswers = 34; // You can track this from practice submissions
    const incorrectAnswers = 6;
    const averageAccuracy = Math.round((correctAnswers / (correctAnswers + incorrectAnswers)) * 100);

   const responseData = {
    studentName: req.user.name,
    courseProgress: courseProgress.length > 0 ? courseProgress[0].progress : 0,
    lessonsCompleted: completedLessons,
    lessonsCompletedThisWeek: allProgress.filter(p => {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return p.status === 'completed' && p.completedAt && p.completedAt >= oneWeekAgo;
    }).length,
    practiceSolved: practiceSolved,
    averageAccuracy: totalLessons > 0 ? averageAccuracy : 0,
    currentLevel: req.user.currentLevel || 'Beginner',
    nextLevel: req.user.currentLevel === 'Beginner' ? 'Intermediate' : 'Advanced',
    correctAnswers: totalLessons > 0 ? correctAnswers : 0,
    incorrectAnswers: totalLessons > 0 ? incorrectAnswers : 0,
    weeklyProgress: [
      { week: 'Mon', hours: 0 },
      { week: 'Tue', hours: 0 },
      { week: 'Wed', hours: 0 },
      { week: 'Thu', hours: 0 },
      { week: 'Fri', hours: 0 },
      { week: 'Sat', hours: 0 },
      { week: 'Sun', hours: 0 }
    ],
    topics: [
      { name: 'Variables & Data Types', completion: 0 },
      { name: 'Functions', completion: 0 },
      { name: 'Loops & Conditionals', completion: 0 },
      { name: 'Object-Oriented Programming', completion: 0 },
      { name: 'File Handling', completion: 0 }
    ]
  };

    console.log('Stats calculated successfully:', responseData);

    res.status(200).json({
      success: true,
      data: responseData
    });
  } catch (error) {
    console.error('Error in getUserStats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
}; module.exports = {
  getUserProgress,
  getCourseProgress,
  updateProgress,
  getUserStats
};