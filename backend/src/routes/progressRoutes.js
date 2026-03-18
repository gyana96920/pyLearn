const express = require('express');
const router = express.Router();
const {
  getUserProgress,
  getCourseProgress,
  updateProgress,
  getUserStats
} = require('../controllers/progressController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

router.get('/', getUserProgress);
router.get('/course/:courseId', getCourseProgress);
router.post('/update', updateProgress);
router.get('/stats', getUserStats);

module.exports = router;