const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Notification = require('../models/Notification');
const { syncUserNotifications } = require('./notificationService');

function daysFromNow(days) {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + days));
}

function getDemoProductsTemplate(userId) {
  return [
    {
      UserId: userId,
      ProductName: 'Organic Whole Milk (1L)',
      Barcode: '8901725121235',
      Category: 'Dairy & Eggs',
      Quantity: 6,
      PurchaseDate: daysFromNow(-4),
      ExpiryDate: daysFromNow(2),
      Description: 'Fresh pasteurized organic whole milk, refrigerated shelf A2.',
    },
    {
      UserId: userId,
      ProductName: 'Artisan Sourdough Loaf',
      Barcode: '4008400404127',
      Category: 'Bakery',
      Quantity: 4,
      PurchaseDate: daysFromNow(-3),
      ExpiryDate: daysFromNow(1),
      Description: 'Freshly baked sourdough bread from local bakery.',
    },
    {
      UserId: userId,
      ProductName: 'Greek Strained Yogurt 500g',
      Barcode: '5201054001122',
      Category: 'Dairy & Eggs',
      Quantity: 8,
      PurchaseDate: daysFromNow(-12),
      ExpiryDate: daysFromNow(-2),
      Description: 'Plain 2% fat Greek yogurt tubs — past best-before date.',
    },
    {
      UserId: userId,
      ProductName: 'Fresh Atlantic Salmon Fillet',
      Barcode: '2098765432109',
      Category: 'Meat & Seafood',
      Quantity: 3,
      PurchaseDate: daysFromNow(-5),
      ExpiryDate: daysFromNow(-1),
      Description: 'Chilled boneless salmon fillets, keep below 4°C.',
    },
    {
      UserId: userId,
      ProductName: 'Baby Spinach Pre-Washed Bag',
      Barcode: '0033383652016',
      Category: 'Fruits & Vegetables',
      Quantity: 5,
      PurchaseDate: daysFromNow(-2),
      ExpiryDate: daysFromNow(4),
      Description: 'Triple-washed organic baby spinach leaves 250g.',
    },
    {
      UserId: userId,
      ProductName: 'Cold-Pressed Orange Juice 1L',
      Barcode: '5449000000996',
      Category: 'Beverages',
      Quantity: 10,
      PurchaseDate: daysFromNow(-3),
      ExpiryDate: daysFromNow(6),
      Description: '100% Valencia orange juice, no added sugar.',
    },
    {
      UserId: userId,
      ProductName: 'Nutella Hazelnut Spread 400g',
      Barcode: '3017620422003',
      Category: 'Snacks & Pantry',
      Quantity: 14,
      PurchaseDate: daysFromNow(-10),
      ExpiryDate: daysFromNow(95),
      Description: 'Hazelnut spread with cocoa, pantry aisle 4.',
    },
    {
      UserId: userId,
      ProductName: 'Extra Virgin Olive Oil 750ml',
      Barcode: '8001420001014',
      Category: 'Snacks & Pantry',
      Quantity: 12,
      PurchaseDate: daysFromNow(-20),
      ExpiryDate: daysFromNow(180),
      Description: 'Cold-extracted Mediterranean olive oil.',
    },
    {
      UserId: userId,
      ProductName: 'Vitamin D3 + K2 Softgels',
      Barcode: '0741803442105',
      Category: 'Medicine & Health',
      Quantity: 9,
      PurchaseDate: daysFromNow(-30),
      ExpiryDate: daysFromNow(120),
      Description: 'Daily immunity support supplement, 60 capsules.',
    },
    {
      UserId: userId,
      ProductName: 'Frozen Mixed Berries 1kg',
      Barcode: '0071514150223',
      Category: 'Frozen Foods',
      Quantity: 11,
      PurchaseDate: daysFromNow(-15),
      ExpiryDate: daysFromNow(45),
      Description: 'IQF strawberries, blueberries, and raspberries.',
    },
    {
      UserId: userId,
      ProductName: 'Aloe Vera Soothing Gel',
      Barcode: '8809123456789',
      Category: 'Personal Care',
      Quantity: 7,
      PurchaseDate: daysFromNow(-25),
      ExpiryDate: daysFromNow(28),
      Description: '99% pure moisturizing aloe vera skincare gel.',
    },
    {
      UserId: userId,
      ProductName: 'Free-Range Brown Eggs (12pk)',
      Barcode: '5000159461122',
      Category: 'Dairy & Eggs',
      Quantity: 15,
      PurchaseDate: daysFromNow(-1),
      ExpiryDate: daysFromNow(16),
      Description: 'Farm-fresh Grade A brown eggs.',
    },
  ];
}

async function seedDemoForUser(userId) {
  const existingCount = await Product.countDocuments({ UserId: userId });
  if (existingCount > 0) {
    return { inserted: 0, alreadySeeded: true };
  }
  const docs = getDemoProductsTemplate(userId);
  await Product.insertMany(docs);
  await syncUserNotifications(userId);
  return { inserted: docs.length, alreadySeeded: false };
}

async function runCliSeed() {
  try {
    await connectDB();
    let demoUser = await User.findOne({ Email: 'demo@expiryalert.io' });
    if (!demoUser) {
      demoUser = await User.create({
        Name: 'Alex Morgan (Demo Store)',
        Email: 'demo@expiryalert.io',
        Password: 'Password123!',
      });
      console.log('Created demo user: demo@expiryalert.io / Password123!');
    }

    await Product.deleteMany({ UserId: demoUser._id });
    await Notification.deleteMany({ UserId: demoUser._id });

    const docs = getDemoProductsTemplate(demoUser._id);
    await Product.insertMany(docs);
    await syncUserNotifications(demoUser._id);

    console.log(`Seeded ${docs.length} demo products and synced notifications for ${demoUser.Email}.`);
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  runCliSeed();
}

module.exports = {
  getDemoProductsTemplate,
  seedDemoForUser,
};
