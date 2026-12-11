const Product = require('../models/Product');
const Notification = require('../models/Notification');
const { getExpiryDetails } = require('./expiryHelper');

/**
 * Synchronize notifications for a given user based on current dates and product expiry states.
 * Guarantees no duplicate notifications for the same (UserId, ProductId, NotificationType).
 */
async function syncUserNotifications(userId) {
  const products = await Product.find({ UserId: userId });
  const productIds = products.map((p) => p._id);

  // Clean up notifications for deleted products
  await Notification.deleteMany({
    UserId: userId,
    ProductId: { $nin: productIds },
  });

  for (const product of products) {
    const { daysRemaining, status } = getExpiryDetails(product.ExpiryDate);

    if (status === 'Fresh') {
      // Remove outdated alerts if product expiry was extended
      await Notification.deleteMany({
        UserId: userId,
        ProductId: product._id,
      });
      continue;
    }

    if (status === 'Expiring Soon') {
      // Remove any expired notification if product was edited back to expiring soon
      await Notification.deleteMany({
        UserId: userId,
        ProductId: product._id,
        NotificationType: 'expired',
      });

      const dayText =
        daysRemaining === 0
          ? 'expires today'
          : `expires in ${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'}`;

      const message = `${product.ProductName} (${product.Quantity} unit${product.Quantity === 1 ? '' : 's'}) ${dayText}.`;

      await Notification.updateOne(
        {
          UserId: userId,
          ProductId: product._id,
          NotificationType: 'expiring_soon',
        },
        {
          $setOnInsert: {
            IsRead: false,
            CreatedAt: new Date(),
          },
          $set: {
            Message: message,
          },
        },
        { upsert: true }
      );
    } else if (status === 'Expired') {
      await Notification.deleteMany({
        UserId: userId,
        ProductId: product._id,
        NotificationType: 'expiring_soon',
      });

      const daysAgo = Math.abs(daysRemaining);
      const message = `${product.ProductName} (${product.Quantity} unit${product.Quantity === 1 ? '' : 's'}) expired ${daysAgo} ${daysAgo === 1 ? 'day' : 'days'} ago.`;

      await Notification.updateOne(
        {
          UserId: userId,
          ProductId: product._id,
          NotificationType: 'expired',
        },
        {
          $setOnInsert: {
            IsRead: false,
            CreatedAt: new Date(),
          },
          $set: {
            Message: message,
          },
        },
        { upsert: true }
      );
    }
  }
}

module.exports = { syncUserNotifications };
