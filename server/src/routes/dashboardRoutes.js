const express = require('express');
const { getStudentDashboard, getContactDashboard } = require('../controllers/dashboardController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/student', restrictTo('student', 'admin'), getStudentDashboard);
router.get('/contact', restrictTo('trusted_contact', 'admin'), getContactDashboard);

module.exports = router;
