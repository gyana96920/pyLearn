const express = require('express');
const router = express.Router();
const {
  getAllLessons,
  getLessonsByCourse,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson
} = require('../controllers/lessonController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getAllLessons);
router.get('/course/:courseId', getLessonsByCourse);

// Protected routes
router.get('/:id', protect, getLessonById);

// Admin only routes
router.post('/', protect, authorize('admin'), createLesson);
router.put('/:id', protect, authorize('admin'), updateLesson);
router.delete('/:id', protect, authorize('admin'), deleteLesson);

module.exports = router;