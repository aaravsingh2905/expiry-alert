const mongoose = require('mongoose');

const PRODUCT_CATEGORIES = [
  'Dairy & Eggs',
  'Fruits & Vegetables',
  'Bakery',
  'Beverages',
  'Meat & Seafood',
  'Snacks & Pantry',
  'Frozen Foods',
  'Medicine & Health',
  'Personal Care',
  'Other',
];

const productSchema = new mongoose.Schema({
  UserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  ProductName: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [120, 'Product name cannot exceed 120 characters'],
  },
  Barcode: {
    type: String,
    trim: true,
    default: '',
    maxlength: [64, 'Barcode cannot exceed 64 characters'],
  },
  Category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: PRODUCT_CATEGORIES,
      message: '{VALUE} is not a supported category',
    },
    default: 'Other',
  },
  Quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity cannot be negative'],
    default: 1,
  },
  PurchaseDate: {
    type: Date,
    required: [true, 'Purchase date is required'],
  },
  ExpiryDate: {
    type: Date,
    required: [true, 'Expiry date is required'],
    index: true,
  },
  Image: {
    type: String,
    trim: true,
    default: '',
  },
  Description: {
    type: String,
    trim: true,
    default: '',
    maxlength: [600, 'Description cannot exceed 600 characters'],
  },
  CreatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Product', productSchema);
module.exports.PRODUCT_CATEGORIES = PRODUCT_CATEGORIES;
