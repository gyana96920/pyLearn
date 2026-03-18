const express = require('express');
const router = express.Router();
const {
  getPracticesByCourse,
  getPracticeById,
  submitPractice,
  getPracticeHistory,
  createPractice
} = require('../controllers/practiceController');
const { protect, authorize } = require('../middleware/auth');

// All routes are protected
router.use(protect);

router.get('/course/:courseId', getPracticesByCourse);
router.get('/history', getPracticeHistory);
router.get('/:id', getPracticeById);
router.post('/submit', submitPractice);

// Admin only
router.post('/', authorize('admin'), createPractice);

module.exports = router;