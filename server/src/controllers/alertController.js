const Alert = require('../models/Alert');
const Journey = require('../models/Journey');

// @desc    Get alerts for current user
// @route   GET /api/alerts
// @access  Private
exports.getAlerts = async (req, res, next) => {
  try {
    let alerts = [];

    if (req.user.role === 'student') {
      // Find all journeys owned by this student
      const journeys = await Journey.find({ user: req.user._id });
      const journeyIds = journeys.map(j => j._id);
      
      // Get alerts related to these journeys
      alerts = await Alert.find({ journey: { $in: journeyIds } })
        .populate('journey')
        .sort('-createdAt');
    } else if (req.user.role === 'trusted_contact') {
      // Get alerts where recipientEmail is the contact's email (case-insensitive)
      const userEmail = (req.user.email || '').toLowerCase();
      alerts = await Alert.find({ 
        recipientEmail: { $regex: new RegExp(`^${userEmail}$`, 'i') } 
      })
        .populate('journey')
        .sort('-createdAt');
    } else if (req.user.role === 'admin') {
      alerts = await Alert.find()
        .populate('journey')
        .sort('-createdAt');
    }

    res.status(200).json({ success: true, count: alerts.length, data: alerts });
  } catch (error) {
    next(error);
  }
};

// @desc    Acknowledge alert
// @route   PUT /api/alerts/:id/acknowledge
// @access  Private (trusted_contact)
exports.acknowledgeAlert = async (req, res, next) => {
  try {
    const alert = await Alert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    // Verify authorization: only the recipient can acknowledge
    if (req.user.role !== 'admin' && alert.recipientEmail.toLowerCase() !== req.user.email.toLowerCase()) {
      return res.status(403).json({ message: 'Not authorized to acknowledge this alert' });
    }

    alert.status = 'acknowledged';
    alert.acknowledgedAt = new Date();
    await alert.save();

    res.status(200).json({ success: true, data: alert });
  } catch (error) {
    next(error);
  }
};
