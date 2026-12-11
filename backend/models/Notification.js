const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  UserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  ProductId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  Message: {
    type: String,
    required: true,
    trim: true,
  },
  NotificationType: {
    type: String,
    enum: ['expiring_soon', 'expired'],
    required: true,
  },
  IsRead: {
    type: Boolean,
    default: false,
  },
  CreatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Prevent duplicate notifications for the same product and notification state
notificationSchema.index({ UserId: 1, ProductId: 1, NotificationType: 1 }, { unique: true });

module.exports = mongoose.model('Notification', notificationSchema);
