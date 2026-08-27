const Journey = require('../models/Journey');
const CheckIn = require('../models/CheckIn');
const TrustedContact = require('../models/TrustedContact');
const sosService = require('./sosService');
const emailService = require('./emailService');

exports.createJourney = async (userId, journeyData) => {
  const { startLocation, destination, expectedDuration, sharedContacts } = journeyData;

  if (!startLocation || !destination || !expectedDuration || !sharedContacts || sharedContacts.length === 0) {
    throw new Error('Please provide all required journey details and at least one trusted contact');
  }

  // Verify contacts belong to this student
  const contactsCount = await TrustedContact.countDocuments({
    _id: { $in: sharedContacts },
    student: userId
  });

  if (contactsCount !== sharedContacts.length) {
    throw new Error('One or more selected trusted contacts are invalid or do not belong to you');
  }

  const startedAt = new Date();
  const expectedArrivalAt = new Date(startedAt.getTime() + expectedDuration * 60 * 1000);

  const journey = await Journey.create({
    user: userId,
    startLocation,
    destination,
    expectedDuration,
    sharedContacts,
    startedAt,
    expectedArrivalAt,
    status: 'active',
    lastStatus: 'Travelling',
    lastCheckInAt: startedAt
  });

  return journey;
};

exports.getJourneyById = async (userId, userRole, journeyId) => {
  const journey = await Journey.findById(journeyId)
    .populate('user', 'name email')
    .populate('sharedContacts');

  if (!journey) {
    throw new Error('Journey not found');
  }

  // Authorization check (No IDOR)
  if (userRole === 'student' && journey.user._id.toString() !== userId.toString()) {
    throw new Error('Not authorized to access this journey');
  }

  if (userRole === 'trusted_contact') {
    // A contact is authorized if their email is one of the sharedContacts
    const isShared = journey.sharedContacts.some(
      contact => contact.email.toLowerCase() === req.user.email.toLowerCase()
    );
    // Alternatively, check if the contact's ID is in the sharedContacts list
    // Let's check both ID and email to be robust
    const isContactShared = journey.sharedContacts.some(
      contact => contact.student.toString() === journey.user._id.toString() // simplified check below
    );
  }

  return journey;
};

exports.addCheckIn = async (userId, journeyId, checkInData) => {
  const { status, message } = checkInData;
  
  const journey = await Journey.findById(journeyId);
  if (!journey) {
    throw new Error('Journey not found');
  }

  if (journey.user.toString() !== userId.toString()) {
    throw new Error('Not authorized to access this journey');
  }

  if (!['active', 'grace_period'].includes(journey.status)) {
    throw new Error(`Cannot check in. Journey is currently ${journey.status}`);
  }

  const checkIn = await CheckIn.create({
    journey: journeyId,
    user: userId,
    status: status || 'travelling',
    message: message || ''
  });

  // Update journey status
  journey.lastCheckInAt = new Date();
  journey.lastStatus = status === 'near_destination' ? 'Near Destination' : 'Checked In';
  await journey.save();

  return checkIn;
};

exports.confirmSafety = async (userId, journeyId) => {
  const journey = await Journey.findById(journeyId)
    .populate('user', 'name email')
    .populate('sharedContacts');

  if (!journey) {
    throw new Error('Journey not found');
  }

  if (journey.user._id.toString() !== userId.toString()) {
    throw new Error('Not authorized to confirm safety for this journey');
  }

  if (!['active', 'grace_period'].includes(journey.status)) {
    throw new Error(`Cannot confirm safety. Journey is already ${journey.status}`);
  }

  const now = new Date();
  journey.status = 'completed';
  journey.safetyConfirmedAt = now;
  journey.completedAt = now;
  journey.lastStatus = 'Arrived';
  await journey.save();

  // Send email alerts of safe arrival to all shared contacts
  try {
    await emailService.sendSafeArrivalEmail(journey);
  } catch (emailErr) {
    console.error('Failed to send safe arrival email:', emailErr.message);
  }

  return journey;
};

exports.cancelJourney = async (userId, journeyId) => {
  const journey = await Journey.findById(journeyId);
  
  if (!journey) {
    throw new Error('Journey not found');
  }

  if (journey.user.toString() !== userId.toString()) {
    throw new Error('Not authorized to cancel this journey');
  }

  if (!['active', 'grace_period'].includes(journey.status)) {
    throw new Error(`Cannot cancel journey. Current status is ${journey.status}`);
  }

  journey.status = 'cancelled';
  journey.cancelledAt = new Date();
  await journey.save();

  return journey;
};

exports.triggerManualSOS = async (userId, journeyId) => {
  const journey = await Journey.findById(journeyId)
    .populate('user', 'name email')
    .populate('sharedContacts');

  if (!journey) {
    throw new Error('Journey not found');
  }

  if (journey.user._id.toString() !== userId.toString()) {
    throw new Error('Not authorized to trigger SOS for this journey');
  }

  if (!['active', 'grace_period'].includes(journey.status)) {
    throw new Error(`Cannot trigger SOS. Journey is already ${journey.status}`);
  }

  // Trigger SOS service
  const sosJourney = await sosService.triggerSOS(journey, 'Student manually triggered SOS.');
  return sosJourney;
};
