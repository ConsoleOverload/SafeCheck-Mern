const Journey = require('../models/Journey');
const TrustedContact = require('../models/TrustedContact');
const Alert = require('../models/Alert');

// @desc    Get student dashboard summary
// @route   GET /api/dashboard/student
// @access  Private (student)
exports.getStudentDashboard = async (req, res, next) => {
  try {
    // 1. Get active journey (active, grace_period, or sos status)
    const activeJourney = await Journey.findOne({
      user: req.user._id,
      status: { $in: ['active', 'grace_period', 'sos'] }
    }).populate('sharedContacts');

    // 2. Get trusted contacts
    const contacts = await TrustedContact.find({ student: req.user._id });

    // 3. Get recent journey history (limit 5)
    const recentJourneys = await Journey.find({
      user: req.user._id,
      status: { $in: ['completed', 'cancelled', 'expired'] }
    })
    .populate('sharedContacts')
    .sort('-createdAt')
    .limit(5);

    // 4. Get recent alerts (limit 5)
    const journeyIds = await Journey.find({ user: req.user._id }).select('_id');
    const alerts = await Alert.find({ journey: { $in: journeyIds } })
      .populate('journey')
      .sort('-createdAt')
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        activeJourney,
        contacts,
        recentJourneys,
        alerts
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get trusted contact dashboard summary
// @route   GET /api/dashboard/contact
// @access  Private (trusted_contact)
exports.getContactDashboard = async (req, res, next) => {
  try {
    const contactEmail = req.user.email.toLowerCase();

    // 1. Find all trusted contacts records that match this email
    const contacts = await TrustedContact.find({ email: contactEmail });
    const contactIds = contacts.map(c => c._id);

    // 2. Find active student journeys shared with this contact
    const activeJourneys = await Journey.find({
      sharedContacts: { $in: contactIds },
      status: { $in: ['active', 'grace_period', 'sos'] }
    })
    .populate('user', 'name email')
    .populate('sharedContacts')
    .sort('-createdAt');

    // 3. Find unacknowledged alerts for this contact
    const activeAlerts = await Alert.find({
      recipientEmail: contactEmail,
      status: { $in: ['pending', 'sent', 'failed'] }
    })
    .populate({
      path: 'journey',
      populate: { path: 'user', select: 'name email' }
    })
    .sort('-createdAt');

    // 4. Find historical journeys shared with this contact (completed, cancelled, expired, or sos resolved)
    const history = await Journey.find({
      sharedContacts: { $in: contactIds },
      status: { $in: ['completed', 'cancelled', 'expired'] }
    })
    .populate('user', 'name email')
    .populate('sharedContacts')
    .sort('-createdAt')
    .limit(10);

    res.status(200).json({
      success: true,
      data: {
        activeJourneys,
        activeAlerts,
        history
      }
    });
  } catch (error) {
    next(error);
  }
};
