const Practice = require('../models/Practice');
const PracticeSubmission = require('../models/PracticeSubmission');

/**
 * @desc    Get practice problems by course
 * @route   GET /api/practice/course/:courseId
 * @access  Private
 */
const getPracticesByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { difficulty } = req.query;

    const query = { courseId, isPublished: true };
    if (difficulty) query.difficulty = difficulty;

    const practices = await Practice.find(query)
      .select('-solution') // Don't send solution to frontend
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: practices.length,
      data: {
        practices
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching practice problems',
      error: error.message
    });
  }
};

/**
 * @desc    Get single practice problem
 * @route   GET /api/practice/:id
 * @access  Private
 */
const getPracticeById = async (req, res) => {
  try {
    const practice = await Practice.findById(req.params.id)
      .select('-solution') // Don't send solution
      .populate('courseId', 'title')
      .populate('lessonId', 'title');

    if (!practice) {
      return res.status(404).json({
        success: false,
        message: 'Practice problem not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        practice
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching practice problem',
      error: error.message
    });
  }
};

/**
 * @desc    Submit practice solution
 * @route   POST /api/practice/submit
 * @access  Private
 */
const submitPractice = async (req, res) => {
  try {
    const { practiceId, code } = req.body;
    const userId = req.user._id;

    if (!practiceId || !code) {
      return res.status(400).json({
        success: false,
        message: 'Please provide practiceId and code'
      });
    }

    // Get practice problem
    const practice = await Practice.findById(practiceId);
    if (!practice) {
      return res.status(404).json({
        success: false,
        message: 'Practice problem not found'
      });
    }

    // Get attempt number
    const previousAttempts = await PracticeSubmission.countDocuments({
      userId,
      practiceId
    });

    // Simple code evaluation (In production, use a code execution sandbox)
    // For now, just check if code matches solution
    const isPassed = code.trim() === practice.solution.trim();
    const testResults = practice.testCases.map((testCase, index) => ({
      testCaseIndex: index,
      passed: isPassed,
      actualOutput: isPassed ? testCase.expectedOutput : 'Failed',
      expectedOutput: testCase.expectedOutput
    }));

    // Create submission
    const submission = await PracticeSubmission.create({
      userId,
      practiceId,
      code,
      status: isPassed ? 'passed' : 'failed',
      testResults,
      pointsEarned: isPassed ? practice.points : 0,
      attemptNumber: previousAttempts + 1,
      executionTime: Math.floor(Math.random() * 100) // Mock execution time
    });

    res.status(200).json({
      success: true,
      message: isPassed ? 'Solution accepted!' : 'Solution failed. Try again.',
      data: {
        submission
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error submitting solution',
      error: error.message
    });
  }
};

/**
 * @desc    Get user's practice submission history
 * @route   GET /api/practice/history
 * @access  Private
 */
const getPracticeHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    const submissions = await PracticeSubmission.find({ userId })
      .populate('practiceId', 'title difficulty points')
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: submissions.length,
      data: {
        submissions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching practice history',
      error: error.message
    });
  }
};

/**
 * @desc    Create practice problem
 * @route   POST /api/practice
 * @access  Private/Admin
 */
const createPractice = async (req, res) => {
  try {
    const practice = await Practice.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Practice problem created successfully',
      data: {
        practice
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating practice problem',
      error: error.message
    });
  }
};

module.exports = {
  getPracticesByCourse,
  getPracticeById,
  submitPractice,
  getPracticeHistory,
  createPractice
};