const Progress = require('../models/Progress');
const Lesson = require('../models/Lesson');
const Course = require('../models/Course');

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

    // Get overall stats
    const stats = await Progress.getUserStats(userId);

    // Get enrolled courses
    const enrolledCourses = await Course.find({
      _id: { $in: req.user.enrolledCourses }
    }).select('title');

    // Calculate progress for each enrolled course
    const courseProgressPromises = req.user.enrolledCourses.map(async (courseId) => {
      const progress = await Progress.calculateCourseProgress(userId, courseId);
      const course = await Course.findById(courseId).select('title');
      return {
        courseId,
        courseName: course?.title || 'Unknown',
        progress
      };
    });

    const courseProgress = await Promise.all(courseProgressPromises);

    res.status(200).json({
      success: true,
      data: {
        stats,
        courseProgress,
        totalCoursesEnrolled: enrolledCourses.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};

module.exports = {
  getUserProgress,
  getCourseProgress,
  updateProgress,
  getUserStats
};