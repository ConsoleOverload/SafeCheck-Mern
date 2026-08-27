const express = require('express');
const { 
  createJourney, 
  getJourneys, 
  getJourney, 
  checkIn, 
  safeArrival, 
  cancelJourney, 
  triggerSOS 
} = require('../controllers/journeyController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

// Get journeys listing (both student and contact)
router.get('/', getJourneys);
// Get single journey details
router.get('/:id', getJourney);

// Actions only student can trigger
router.post('/', restrictTo('student'), createJourney);
router.put('/:id/check-in', restrictTo('student'), checkIn);
router.put('/:id/safe', restrictTo('student'), safeArrival);
router.put('/:id/cancel', restrictTo('student'), cancelJourney);
router.post('/:id/sos', restrictTo('student'), triggerSOS);

module.exports = router;
