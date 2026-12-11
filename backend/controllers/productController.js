const Product = require('../models/Product');
const Notification = require('../models/Notification');
const { enrichProductWithExpiry } = require('../utils/expiryHelper');
const { syncUserNotifications } = require('../utils/notificationService');
const { lookupBarcodeInfo } = require('../utils/barcodeLookup');
const { seedDemoForUser } = require('../utils/seedData');

/**
 * @route   GET /api/products
 * @desc    Get all products for authenticated user (supports search, category, status, sort)
 * @access  Private
 */
const getProducts = async (req, res, next) => {
  try {
    const { search, category, status, sort = 'expiry_asc' } = req.query;

    const query = { UserId: req.user._id };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ ProductName: regex }, { Barcode: regex }, { Description: regex }];
    }

    if (category && category !== 'All') {
      query.Category = category;
    }

    let sortObj = { ExpiryDate: 1 };
    if (sort === 'expiry_desc') sortObj = { ExpiryDate: -1 };
    else if (sort === 'newest') sortObj = { CreatedAt: -1 };
    else if (sort === 'name_asc') sortObj = { ProductName: 1 };

    const rawProducts = await Product.find(query).sort(sortObj);

    // Sync notifications dynamically as dates change
    await syncUserNotifications(req.user._id);

    let enriched = rawProducts.map(enrichProductWithExpiry);

    if (status && status !== 'All') {
      enriched = enriched.filter((p) => p.expiryStatus === status);
    }

    res.json({
      success: true,
      count: enriched.length,
      products: enriched,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/products/:id
 * @desc    Get single product by ID
 * @access  Private
 */
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      UserId: req.user._id,
    });

    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }

    res.json({
      success: true,
      product: enrichProductWithExpiry(product),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/products
 * @desc    Create a new product
 * @access  Private
 */
const createProduct = async (req, res, next) => {
  try {
    const {
      ProductName,
      Barcode,
      Category,
      Quantity,
      PurchaseDate,
      ExpiryDate,
      Image,
      Description,
    } = req.body;

    if (!ProductName || !Category || Quantity === undefined || !PurchaseDate || !ExpiryDate) {
      res.status(400);
      throw new Error('ProductName, Category, Quantity, PurchaseDate, and ExpiryDate are required.');
    }

    const parsedQuantity = Number(Quantity);
    if (Number.isNaN(parsedQuantity) || parsedQuantity < 0) {
      res.status(400);
      throw new Error('Quantity must be a valid non-negative number.');
    }

    const product = await Product.create({
      UserId: req.user._id,
      ProductName: ProductName.trim(),
      Barcode: Barcode ? String(Barcode).trim() : '',
      Category,
      Quantity: parsedQuantity,
      PurchaseDate: new Date(PurchaseDate),
      ExpiryDate: new Date(ExpiryDate),
      Image: Image ? String(Image).trim() : '',
      Description: Description ? String(Description).trim() : '',
    });

    await syncUserNotifications(req.user._id);

    res.status(201).json({
      success: true,
      product: enrichProductWithExpiry(product),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/products/:id
 * @desc    Update an existing product
 * @access  Private
 */
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      UserId: req.user._id,
    });

    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }

    const updatableFields = [
      'ProductName',
      'Barcode',
      'Category',
      'Quantity',
      'PurchaseDate',
      'ExpiryDate',
      'Image',
      'Description',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'Quantity') {
          product.Quantity = Number(req.body.Quantity);
        } else if (field === 'PurchaseDate' || field === 'ExpiryDate') {
          product[field] = new Date(req.body[field]);
        } else {
          product[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
        }
      }
    });

    await product.save();
    await syncUserNotifications(req.user._id);

    res.json({
      success: true,
      product: enrichProductWithExpiry(product),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete a product and its associated notifications
 * @access  Private
 */
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      UserId: req.user._id,
    });

    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }

    await Notification.deleteMany({
      UserId: req.user._id,
      ProductId: product._id,
    });

    res.json({
      success: true,
      message: 'Product removed successfully.',
      id: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/products/lookup/:barcode
 * @desc    Lookup product details by barcode from local catalog or Open Food Facts
 * @access  Private
 */
const lookupByBarcode = async (req, res, next) => {
  try {
    const { barcode } = req.params;
    const result = await lookupBarcodeInfo(barcode);
    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/products/seed
 * @desc    Populate sample products for the authenticated user (only if empty or force=true)
 * @access  Private
 */
const seedSampleProducts = async (req, res, next) => {
  try {
    const result = await seedDemoForUser(req.user._id);
    if (result.alreadySeeded) {
      return res.json({
        success: true,
        inserted: 0,
        message: 'Your inventory already has products.',
      });
    }
    res.status(201).json({
      success: true,
      inserted: result.inserted,
      message: `Added ${result.inserted} sample products for testing.`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  lookupByBarcode,
  seedSampleProducts,
};
