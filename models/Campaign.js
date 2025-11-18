const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  body: {
    type: String,
    required: true
  },
  url: {
    type: String,
    default: ''
  },
  heroImage: String,
  icon: String,
  logo: String,
  buttons: [{
    text: String,
    url: String
  }],
  platforms: {
    android: { type: Boolean, default: false },
    chrome: { type: Boolean, default: false },
    windows: { type: Boolean, default: false },
    ios: { type: Boolean, default: false },
    macos: { type: Boolean, default: false }
  },
  campaignType: {
    type: String,
    default: 'Regular campaign'
  },
  deliverTo: {
    type: String,
    default: 'All Subscribers'
  },
  recipientCount: {
    type: Number,
    default: 0
  },
  clicks: {
    type: Number,
    default: 0
  },
  impressions: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'sent', 'paused'],
    default: 'active'
  },
  type: {
    type: String,
    enum: ['regular', 'bulk'],
    default: 'regular'
  },
  startTime: {
    type: String,
    default: 'Immediately'
  },
  discountCode: String
}, {
  timestamps: true
});

// Index for faster queries
campaignSchema.index({ createdAt: -1 });
campaignSchema.index({ status: 1 });

module.exports = mongoose.model('Campaign', campaignSchema);
