const Journey = require('../models/Journey');
const Alert = require('../models/Alert');
const sosService = require('../services/sosService');

const checkJourneys = async () => {
  try {
    const now = new Date();

    // 1. Find active journeys that have passed their expected arrival time
    const activeJourneys = await Journey.find({
      status: 'active',
      expectedArrivalAt: { $lte: now }
    }).populate('user', 'name email');

    for (const journey of activeJourneys) {
      console.log(`[Journey Monitor] Journey ${journey._id} (User: ${journey.user.name}) expected arrival has passed. Moving to grace period.`);
      
      journey.status = 'grace_period';
      journey.gracePeriodStartedAt = now;
      journey.gracePeriodEndsAt = new Date(now.getTime() + 5 * 60 * 1000); // 5 minutes grace period
      await journey.save();

      // Create a GRACE_PERIOD Alert (primarily for in-app display)
      await Alert.create({
        journey: journey._id,
        recipientEmail: journey.user.email,
        recipientName: journey.user.name,
        type: 'GRACE_PERIOD',
        title: 'Safety Check Required',
        message: `Expected arrival time for journey to ${journey.destination} has passed. 5-minute grace period active.`,
        channel: 'in_app',
        status: 'sent'
      });
    }

    // 2. Find grace-period journeys that have expired their grace period and haven't confirmed safety
    const expiredJourneys = await Journey.find({
      status: 'grace_period',
      gracePeriodEndsAt: { $lte: now },
      sosTriggered: { $ne: true },
      safetyConfirmedAt: null
    })
    .populate('user', 'name email')
    .populate('sharedContacts');

    for (const journey of expiredJourneys) {
      console.log(`[Journey Monitor] Grace period expired for journey ${journey._id} (User: ${journey.user.name}). Triggering SOS.`);
      
      // Trigger SOS (this updates journey status and fires email and in-app alerts)
      try {
        await sosService.triggerSOS(journey, 'No safety confirmation during the 5-minute grace period.');
      } catch (sosErr) {
        console.error(`[Journey Monitor] Error triggering SOS for journey ${journey._id}:`, sosErr.message);
      }
    }

  } catch (error) {
    console.error('[Journey Monitor] Error running background check:', error.message);
  }
};

const startJourneyMonitor = () => {
  console.log('[Journey Monitor] Scheduled safety check monitor daemon started.');
  // Check every 10 seconds for responsive state updates in demo/development modes
  const intervalMs = 10000; 
  setInterval(checkJourneys, intervalMs);
};

module.exports = { startJourneyMonitor, checkJourneys };
