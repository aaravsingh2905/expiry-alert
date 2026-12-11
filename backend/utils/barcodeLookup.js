const { PRODUCT_CATEGORIES } = require('../models/Product');

// Curated fallback dictionary for common / demo barcodes so lookups work reliably offline & in demos
const LOCAL_BARCODE_CATALOG = {
  '3017620422003': {
    ProductName: 'Nutella Hazelnut Cocoa Spread 400g',
    Category: 'Snacks & Pantry',
    Description: 'Ferrero Nutella hazelnut spread with cocoa, 400g jar.',
    Image: '',
  },
  '5449000000996': {
    ProductName: 'Coca-Cola Classic 330ml',
    Category: 'Beverages',
    Description: 'Carbonated soft drink, 330ml pack.',
    Image: '',
  },
  '8901058000290': {
    ProductName: 'Maggi 2-Minute Instant Noodles',
    Category: 'Snacks & Pantry',
    Description: 'Masala instant noodles family pack.',
    Image: '',
  },
  '012000001598': {
    ProductName: 'Pepsi Cola 500ml Bottle',
    Category: 'Beverages',
    Description: 'Refreshing cola beverage, 500ml.',
    Image: '',
  },
  '0038000138416': {
    ProductName: 'Kellogg’s Corn Flakes 500g',
    Category: 'Snacks & Pantry',
    Description: 'Toasted golden corn flakes breakfast cereal.',
    Image: '',
  },
  '8901725121235': {
    ProductName: 'Amul Taaza Toned Milk 1L',
    Category: 'Dairy & Eggs',
    Description: 'Ultra-pasteurized toned milk tetra pack, 1 liter.',
    Image: '',
  },
  '7622210449283': {
    ProductName: 'Oreo Chocolate Sandwich Cookies',
    Category: 'Snacks & Pantry',
    Description: 'Chocolate wafer cookies with vanilla creme filling.',
    Image: '',
  },
  '5000159461122': {
    ProductName: 'Organic Free-Range Eggs (12 Pack)',
    Category: 'Dairy & Eggs',
    Description: 'Grade A large brown eggs, carton of 12.',
    Image: '',
  },
};

function mapCategory(rawCategories = '') {
  const text = rawCategories.toLowerCase();
  if (text.includes('dairy') || text.includes('milk') || text.includes('cheese') || text.includes('yogurt') || text.includes('egg')) {
    return 'Dairy & Eggs';
  }
  if (text.includes('beverage') || text.includes('drink') || text.includes('juice') || text.includes('soda') || text.includes('water') || text.includes('coffee') || text.includes('tea')) {
    return 'Beverages';
  }
  if (text.includes('bread') || text.includes('bakery') || text.includes('pastry') || text.includes('cake')) {
    return 'Bakery';
  }
  if (text.includes('fruit') || text.includes('vegetable') || text.includes('produce') || text.includes('salad')) {
    return 'Fruits & Vegetables';
  }
  if (text.includes('meat') || text.includes('poultry') || text.includes('chicken') || text.includes('fish') || text.includes('seafood')) {
    return 'Meat & Seafood';
  }
  if (text.includes('frozen') || text.includes('ice cream')) {
    return 'Frozen Foods';
  }
  if (text.includes('medicine') || text.includes('vitamin') || text.includes('supplement') || text.includes('pharma')) {
    return 'Medicine & Health';
  }
  if (text.includes('cosmetic') || text.includes('hygiene') || text.includes('shampoo') || text.includes('soap')) {
    return 'Personal Care';
  }
  if (text.includes('snack') || text.includes('cereal') || text.includes('spread') || text.includes('chocolate') || text.includes('biscuit') || text.includes('noodle') || text.includes('pasta')) {
    return 'Snacks & Pantry';
  }
  return PRODUCT_CATEGORIES.includes('Other') ? 'Other' : PRODUCT_CATEGORIES[0];
}

/**
 * Look up product details by barcode using local catalog first, then Open Food Facts API.
 */
async function lookupBarcodeInfo(barcode) {
  const cleanCode = String(barcode || '').trim();
  if (!cleanCode) {
    return { found: false, barcode: cleanCode };
  }

  if (LOCAL_BARCODE_CATALOG[cleanCode]) {
    return {
      found: true,
      source: 'local-catalog',
      barcode: cleanCode,
      ...LOCAL_BARCODE_CATALOG[cleanCode],
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const response = await fetch(`https://world.openfoodfacts.org/api/v0/product/${encodeURIComponent(cleanCode)}.json`, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'ExpiryAlert/1.0 (Smart Product Expiry Tracking)',
      },
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      return { found: false, barcode: cleanCode };
    }

    const data = await response.json();
    if (data.status === 1 && data.product) {
      const p = data.product;
      const name = p.product_name || p.product_name_en || p.generic_name || '';
      if (!name) {
        return { found: false, barcode: cleanCode };
      }

      const brand = p.brands ? `${p.brands} ` : '';
      const qtyLabel = p.quantity ? ` (${p.quantity})` : '';

      return {
        found: true,
        source: 'openfoodfacts',
        barcode: cleanCode,
        ProductName: `${brand}${name}`.trim().slice(0, 120),
        Category: mapCategory(p.categories || (p.categories_tags || []).join(' ')),
        Image: p.image_front_small_url || p.image_url || '',
        Description: `${name}${qtyLabel}${p.brands ? ` by ${p.brands}` : ''}`.slice(0, 500),
      };
    }
  } catch (err) {
    // Gracefully fall back to manual entry when offline or API times out
  }

  return { found: false, barcode: cleanCode };
}

module.exports = { lookupBarcodeInfo };
