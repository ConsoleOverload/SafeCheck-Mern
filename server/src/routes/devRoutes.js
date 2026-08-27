const express = require('express');
const Journey = require('../models/Journey');
const { protect } = require('../middleware/authMiddleware');
const { checkJourneys } = require('../jobs/journeyMonitor');

const router = express.Router();

router.use(protect);

// @desc    Simulate journey expiry / grace period transition (for testing/demo)
// @route   POST /api/dev/journeys/:id/simulate-expiry
// @access  Private (student)
router.post('/journeys/:id/simulate-expiry', async (req, res, next) => {
  try {
    const journey = await Journey.findById(req.params.id);

    if (!journey) {
      return res.status(404).json({ message: 'Journey not found' });
    }

    // Verify ownership (protect dev endpoints too)
    if (journey.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this journey' });
    }

    const now = new Date();

    if (journey.status === 'active') {
      // Simulate expected arrival time reached (set expectedArrivalAt to 1 second ago)
      journey.expectedArrivalAt = new Date(now.getTime() - 1000);
      await journey.save();
      
      // Run background checks synchronously to transition immediately
      await checkJourneys();

      // Fetch the updated journey to return
      const updatedJourney = await Journey.findById(req.params.id).populate('sharedContacts');
      return res.status(200).json({
        success: true,
        message: 'Simulated expected arrival time reached. Journey transitioned to grace_period.',
        data: updatedJourney
      });
    } 
    
    if (journey.status === 'grace_period') {
      // Simulate grace period expiry (set gracePeriodEndsAt to 1 second ago)
      journey.gracePeriodEndsAt = new Date(now.getTime() - 1000);
      await journey.save();

      // Run background checks synchronously to trigger SOS immediately
      await checkJourneys();

      const updatedJourney = await Journey.findById(req.params.id).populate('sharedContacts');
      return res.status(200).json({
        success: true,
        message: 'Simulated grace period expiry. Journey transitioned to SOS.',
        data: updatedJourney
      });
    }

    res.status(400).json({ 
      message: `Cannot simulate expiry. Journey is currently in status: ${journey.status}` 
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;
