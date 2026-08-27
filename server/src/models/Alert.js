const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  journey: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Journey',
    required: true
  },
  recipientEmail: {
    type: String,
    required: true
  },
  recipientName: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['CHECK_IN', 'SAFE_ARRIVAL', 'GRACE_PERIOD', 'SOS', 'TIMER_EXPIRED'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  channel: {
    type: String,
    enum: ['in_app', 'email'],
    default: 'email'
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed', 'acknowledged'],
    default: 'pending'
  },
  acknowledgedAt: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.__v;
      return ret;
    }
  }
});

const Alert = mongoose.model('Alert', alertSchema);
module.exports = Alert;
