import api from './api';

export const PRODUCT_CATEGORIES = [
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

export const productService = {
  async getProducts(params = {}) {
    const { data } = await api.get('/products', { params });
    return data;
  },

  async getProductById(id) {
    const { data } = await api.get(`/products/${id}`);
    return data;
  },

  async createProduct(payload) {
    const { data } = await api.post('/products', payload);
    return data;
  },

  async updateProduct(id, payload) {
    const { data } = await api.put(`/products/${id}`, payload);
    return data;
  },

  async deleteProduct(id) {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },

  async lookupBarcode(barcode) {
    const { data } = await api.get(`/products/lookup/${encodeURIComponent(barcode)}`);
    return data;
  },

  async seedSampleProducts() {
    const { data } = await api.post('/products/seed');
    return data;
  },
};
