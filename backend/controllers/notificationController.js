const Notification = require('../models/Notification');
const { syncUserNotifications } = require('../utils/notificationService');

/**
 * @route   GET /api/notifications
 * @desc    Get all notifications for current user (auto-synced with product expiry dates)
 * @access  Private
 */
const getNotifications = async (req, res, next) => {
  try {
    await syncUserNotifications(req.user._id);

    const notifications = await Notification.find({ UserId: req.user._id })
      .populate('ProductId', 'ProductName Category ExpiryDate Quantity Image')
      .sort({ IsRead: 1, CreatedAt: -1 });

    const unreadCount = notifications.filter((n) => !n.IsRead).length;
    const expiringCount = notifications.filter((n) => n.NotificationType === 'expiring_soon').length;
    const expiredCount = notifications.filter((n) => n.NotificationType === 'expired').length;

    res.json({
      success: true,
      unreadCount,
      expiringCount,
      expiredCount,
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/notifications/:id/read
 * @desc    Mark a single notification as read
 * @access  Private
 */
const markNotificationAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, UserId: req.user._id },
      { IsRead: true },
      { new: true }
    );

    if (!notification) {
      res.status(404);
      throw new Error('Notification not found.');
    }

    res.json({
      success: true,
      notification,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/notifications/read-all
 * @desc    Mark all user notifications as read
 * @access  Private
 */
const markAllNotificationsAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ UserId: req.user._id, IsRead: false }, { IsRead: true });
    res.json({
      success: true,
      message: 'All notifications marked as read.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
};
