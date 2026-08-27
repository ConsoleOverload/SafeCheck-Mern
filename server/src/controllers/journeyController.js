const Journey = require('../models/Journey');
const CheckIn = require('../models/CheckIn');
const TrustedContact = require('../models/TrustedContact');
const journeyService = require('../services/journeyService');

// @desc    Create new journey
// @route   POST /api/journeys
// @access  Private (student)
exports.createJourney = async (req, res, next) => {
  try {
    const journey = await journeyService.createJourney(req.user._id, req.body);
    res.status(201).json({ success: true, data: journey });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all journeys for current user
// @route   GET /api/journeys
// @access  Private
exports.getJourneys = async (req, res, next) => {
  try {
    let journeys = [];

    if (req.user.role === 'student') {
      // Find all journeys owned by student
      journeys = await Journey.find({ user: req.user._id })
        .populate('sharedContacts')
        .sort('-createdAt');
    } else if (req.user.role === 'trusted_contact') {
      // Find contacts that match this contact's email
      const contacts = await TrustedContact.find({ email: req.user.email.toLowerCase() });
      const contactIds = contacts.map(c => c._id);

      // Find journeys that share with these contact entries
      journeys = await Journey.find({ sharedContacts: { $in: contactIds } })
        .populate('user', 'name email')
        .populate('sharedContacts')
        .sort('-createdAt');
    } else if (req.user.role === 'admin') {
      journeys = await Journey.find()
        .populate('user', 'name email')
        .populate('sharedContacts')
        .sort('-createdAt');
    }

    res.status(200).json({ success: true, count: journeys.length, data: journeys });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single journey
// @route   GET /api/journeys/:id
// @access  Private
exports.getJourney = async (req, res, next) => {
  try {
    const journey = await Journey.findById(req.params.id)
      .populate('user', 'name email')
      .populate('sharedContacts');

    if (!journey) {
      return res.status(404).json({ message: 'Journey not found' });
    }

    // Authorization checks (No IDOR)
    if (req.user.role === 'student') {
      if (journey.user._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to view this journey' });
      }
    } else if (req.user.role === 'trusted_contact') {
      const isShared = journey.sharedContacts.some(
        c => c.email.toLowerCase() === req.user.email.toLowerCase()
      );
      if (!isShared) {
        return res.status(403).json({ message: 'Not authorized to view this journey' });
      }
    }

    // Fetch related check-ins
    const checkIns = await CheckIn.find({ journey: journey._id }).sort('timestamp');

    res.status(200).json({ 
      success: true, 
      data: {
        journey,
        checkIns
      } 
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add check-in
// @route   PUT /api/journeys/:id/check-in
// @access  Private (student)
exports.checkIn = async (req, res, next) => {
  try {
    const checkIn = await journeyService.addCheckIn(req.user._id, req.params.id, req.body);
    res.status(200).json({ success: true, data: checkIn });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Confirm safe arrival
// @route   PUT /api/journeys/:id/safe
// @access  Private (student)
exports.safeArrival = async (req, res, next) => {
  try {
    const journey = await journeyService.confirmSafety(req.user._id, req.params.id);
    res.status(200).json({ success: true, data: journey });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Cancel journey
// @route   PUT /api/journeys/:id/cancel
// @access  Private (student)
exports.cancelJourney = async (req, res, next) => {
  try {
    const journey = await journeyService.cancelJourney(req.user._id, req.params.id);
    res.status(200).json({ success: true, data: journey });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Manual SOS trigger
// @route   POST /api/journeys/:id/sos
// @access  Private (student)
exports.triggerSOS = async (req, res, next) => {
  try {
    const journey = await journeyService.triggerManualSOS(req.user._id, req.params.id);
    res.status(200).json({ success: true, data: journey });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
