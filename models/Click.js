const mongoose = require('mongoose');

const clickSchema = new mongoose.Schema({
  campaignId: {
    type: String,
    required: true,
    index: true
  },
  action: {
    type: String,
    required: true
  },
  userAgent: String,
  ipAddress: String,
  location: {
    country: String,
    city: String
  }
}, {
  timestamps: true
});

// Indexes for analytics
clickSchema.index({ campaignId: 1, createdAt: -1 });
clickSchema.index({ action: 1 });

module.exports = mongoose.model('Click', clickSchema);
