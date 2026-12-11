const Product = require('../models/Product');
const Notification = require('../models/Notification');
const { enrichProductWithExpiry } = require('../utils/expiryHelper');
const { syncUserNotifications } = require('../utils/notificationService');

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * @route   GET /api/dashboard/stats
 * @desc    Get dynamic dashboard summary, recent/expiring/expired lists, and analytics charts data
 * @access  Private
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Ensure notifications are up-to-date with current date
    await syncUserNotifications(userId);

    const products = await Product.find({ UserId: userId }).sort({ CreatedAt: -1 });
    const enriched = products.map(enrichProductWithExpiry);

    const freshProducts = enriched.filter((p) => p.expiryStatus === 'Fresh');
    const expiringSoonProducts = enriched
      .filter((p) => p.expiryStatus === 'Expiring Soon')
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
    const expiredProducts = enriched
      .filter((p) => p.expiryStatus === 'Expired')
      .sort((a, b) => b.daysRemaining - a.daysRemaining);

    const totalQuantity = enriched.reduce((sum, p) => sum + (p.Quantity || 0), 0);
    const expiredQuantity = expiredProducts.reduce((sum, p) => sum + (p.Quantity || 0), 0);
    const expiringQuantity = expiringSoonProducts.reduce((sum, p) => sum + (p.Quantity || 0), 0);

    // Category distribution (counts & quantities + expired count per category)
    const categoryMap = {};
    enriched.forEach((p) => {
      if (!categoryMap[p.Category]) {
        categoryMap[p.Category] = { category: p.Category, count: 0, quantity: 0, expiredCount: 0, expiringCount: 0 };
      }
      categoryMap[p.Category].count += 1;
      categoryMap[p.Category].quantity += p.Quantity || 0;
      if (p.expiryStatus === 'Expired') categoryMap[p.Category].expiredCount += 1;
      if (p.expiryStatus === 'Expiring Soon') categoryMap[p.Category].expiringCount += 1;
    });
    const categoryDistribution = Object.values(categoryMap).sort((a, b) => b.count - a.count);

    // Monthly expiry statistics (6-month window: 2 months back -> 3 months ahead)
    const now = new Date();
    const monthlyBuckets = [];
    for (let offset = -2; offset <= 3; offset++) {
      const d = new Date(Date.UTC(now.getFullYear(), now.getMonth() + offset, 1));
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      monthlyBuckets.push({
        key,
        label: `${MONTH_NAMES[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(-2)}`,
        fresh: 0,
        expiringSoon: 0,
        expired: 0,
        total: 0,
      });
    }

    const bucketLookup = Object.fromEntries(monthlyBuckets.map((b) => [b.key, b]));
    enriched.forEach((p) => {
      const exp = new Date(p.ExpiryDate);
      const key = `${exp.getUTCFullYear()}-${String(exp.getUTCMonth() + 1).padStart(2, '0')}`;
      if (bucketLookup[key]) {
        bucketLookup[key].total += 1;
        if (p.expiryStatus === 'Fresh') bucketLookup[key].fresh += 1;
        else if (p.expiryStatus === 'Expiring Soon') bucketLookup[key].expiringSoon += 1;
        else bucketLookup[key].expired += 1;
      }
    });

    const unreadNotificationsCount = await Notification.countDocuments({
      UserId: userId,
      IsRead: false,
    });

    const wastageRate =
      enriched.length > 0 ? Number(((expiredProducts.length / enriched.length) * 100).toFixed(1)) : 0;

    res.json({
      success: true,
      summary: {
        totalProducts: enriched.length,
        freshCount: freshProducts.length,
        expiringSoonCount: expiringSoonProducts.length,
        expiredCount: expiredProducts.length,
        totalQuantity,
        expiredQuantity,
        expiringQuantity,
        wastageRate,
        unreadNotificationsCount,
      },
      recentlyAdded: enriched.slice(0, 5),
      expiringSoonList: expiringSoonProducts.slice(0, 6),
      expiredList: expiredProducts.slice(0, 6),
      categoryDistribution,
      monthlyExpiryStats: monthlyBuckets,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
