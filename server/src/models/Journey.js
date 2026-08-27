const mongoose = require('mongoose');

const journeySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startLocation: {
    type: String,
    required: [true, 'Start location is required'],
    trim: true
  },
  destination: {
    type: String,
    required: [true, 'Destination is required'],
    trim: true
  },
  expectedDuration: {
    type: Number, // in minutes
    required: [true, 'Expected duration is required']
  },
  startedAt: {
    type: Date
  },
  expectedArrivalAt: {
    type: Date
  },
  status: {
    type: String,
    enum: ['planned', 'active', 'grace_period', 'completed', 'expired', 'sos', 'cancelled'],
    default: 'planned'
  },
  sharedContacts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TrustedContact',
    required: true
  }],
  lastCheckInAt: {
    type: Date
  },
  lastStatus: {
    type: String,
    default: 'Travelling'
  },
  gracePeriodStartedAt: {
    type: Date
  },
  gracePeriodEndsAt: {
    type: Date
  },
  safetyConfirmedAt: {
    type: Date
  },
  sosTriggered: {
    type: Boolean,
    default: false
  },
  sosTriggeredAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  cancelledAt: {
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

const Journey = mongoose.model('Journey', journeySchema);
module.exports = Journey;
