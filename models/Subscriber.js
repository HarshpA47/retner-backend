const mongoose = require('mongoose');

const subscriberSchema = new mongoose.Schema({
  endpoint: {
    type: String,
    required: true,
    unique: true
  },
  subscription: {
    type: Object,
    required: true
  },
  userAgent: String,
  browser: {
    type: String,
    default: 'Unknown'
  },
  os: {
    type: String,
    default: 'Unknown'
  },
  device: {
    type: String,
    enum: ['Desktop', 'Mobile', 'Tablet'],
    default: 'Desktop'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastNotificationAt: Date,
  notificationCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for faster queries
subscriberSchema.index({ endpoint: 1 });
subscriberSchema.index({ createdAt: -1 });
subscriberSchema.index({ isActive: 1 });
subscriberSchema.index({ browser: 1 });
subscriberSchema.index({ os: 1 });

module.exports = mongoose.model('Subscriber', subscriberSchema);
