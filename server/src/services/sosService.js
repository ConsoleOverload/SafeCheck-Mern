const Alert = require('../models/Alert');
const emailService = require('./emailService');

exports.triggerSOS = async (journey, reason = 'No safety confirmation.') => {
  // 1. Prevent duplicate SOS triggers
  if (journey.sosTriggered) {
    console.log(`[SOS Service] SOS already triggered for journey ${journey._id}. Skipping duplicate trigger.`);
    return journey;
  }

  console.log(`[SOS Service] Triggering simulated SOS alert for journey ${journey._id}...`);

  // 2. Update journey state atomically/safely
  journey.status = 'sos';
  journey.sosTriggered = true;
  journey.sosTriggeredAt = new Date();
  journey.lastStatus = 'SOS Triggered';
  await journey.save();

  // 3. Inform trusted contacts
  if (!journey.sharedContacts || journey.sharedContacts.length === 0) {
    console.log(`[SOS Service] No trusted contacts registered for journey ${journey._id}.`);
    return journey;
  }

  for (const contact of journey.sharedContacts) {
    // Create Alert record in MongoDB (default status 'pending')
    const alert = await Alert.create({
      journey: journey._id,
      recipientEmail: contact.email,
      recipientName: contact.name,
      type: 'SOS',
      title: '🚨 SIMULATED SOS ALERT',
      message: `SIMULATED SOS: Student ${journey.user.name} travelling from ${journey.startLocation} to ${journey.destination} did not confirm safety. Reason: ${reason}`,
      channel: 'email',
      status: 'pending'
    });

    // Send email to contact
    try {
      await emailService.sendSOSEmail(journey, contact, reason);
      
      // Update Alert record to 'sent'
      alert.status = 'sent';
      await alert.save();
      console.log(`[SOS Service] Email successfully sent to trusted contact: ${contact.email}`);
    } catch (err) {
      // Record failure, do NOT crash
      alert.status = 'failed';
      await alert.save();
      console.error(`[SOS Service] Failed to send email alert to ${contact.email}:`, err.message);
    }
  }

  return journey;
};
