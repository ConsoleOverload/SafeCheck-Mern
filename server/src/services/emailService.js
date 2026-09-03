const nodemailer = require('nodemailer');

const createTransporter = () => {
  // Check if credentials are present in env variables.
  // If not, log warning and use a local simulation transporter.
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER) {
    console.warn('[Email Service] WARNING: SMTP email environment variables are missing (EMAIL_HOST or EMAIL_USER). E-mail notification will be simulated in server console.');
    
    return {
      sendMail: async (mailOptions) => {
        console.log('========================================================================');
        console.log(`[SIMULATED EMAIL SENT]`);
        console.log(`From: ${mailOptions.from}`);
        console.log(`To: ${mailOptions.to}`);
        console.log(`Subject: ${mailOptions.subject}`);
        console.log(`Text Body:\n${mailOptions.text}`);
        console.log('========================================================================');
        return { messageId: `simulated-id-${Date.now()}` };
      }
    };
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    },
    connectionTimeout: 10000, // 10 seconds timeout
    greetingTimeout: 10000,
    socketTimeout: 10000
  });
};

const transporter = createTransporter();

// @desc    Send simulated SOS email to trusted contact
exports.sendSOSEmail = async (journey, contact, reason) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@safecheck.example.com',
    to: contact.email,
    subject: `🚨 SafeCheck — Simulated SOS Alert for ${journey.user.name}`,
    text: `Hello ${contact.name},

SafeCheck has triggered a SIMULATED SOS alert.

Student:
${journey.user.name}

Journey:
${journey.startLocation} ➔ ${journey.destination}

Expected arrival:
${new Date(journey.expectedArrivalAt).toLocaleTimeString()}

SOS triggered:
${new Date().toLocaleTimeString()}

Reason:
${reason}

Current status:
SIMULATED SOS

Please contact ${journey.user.name} and verify their safety.

IMPORTANT:
This is a simulated SOS notification for the SafeCheck college/hackathon project and is not connected to emergency services.

— SafeCheck Security team`
  };

  return await transporter.sendMail(mailOptions);
};

// @desc    Send Safe Arrival Email to trusted contact
exports.sendSafeArrivalEmail = async (journey) => {
  const results = [];

  for (const contact of journey.sharedContacts) {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@safecheck.example.com',
      to: contact.email,
      subject: `✓ SafeCheck — Student Arrived Safely: ${journey.user.name}`,
      text: `Hello ${contact.name},

${journey.user.name} has confirmed that they arrived safely.

Journey:
${journey.startLocation} ➔ ${journey.destination}

Arrival time:
${new Date(journey.completedAt || Date.now()).toLocaleTimeString()}

Status:
SAFE

Thank you for being a trusted contact. The safety check session is now closed.

IMPORTANT:
This is a simulated notification for the SafeCheck college/hackathon project.

— SafeCheck`
    };

    try {
      const info = await transporter.sendMail(mailOptions);
      results.push({ contact: contact.email, success: true, messageId: info.messageId });
    } catch (err) {
      console.error(`[Email Service] Failed to send safe-arrival email to ${contact.email}:`, err.message);
      results.push({ contact: contact.email, success: false, error: err.message });
    }
  }

  return results;
};
