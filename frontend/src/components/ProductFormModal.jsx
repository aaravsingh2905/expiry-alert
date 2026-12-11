import { useEffect, useState } from 'react';
import { Loader2, QrCode, Search, Upload, X } from 'lucide-react';
import { PRODUCT_CATEGORIES, productService } from '../services/productService';
import BarcodeScannerModal from './BarcodeScannerModal';
import AlertBanner from './AlertBanner';

function toInputDate(dateVal) {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
}

export default function ProductFormModal({ isOpen, onClose, initialProduct = null, onSaved, initialBarcode = '' }) {
  const isEditing = Boolean(initialProduct?._id);

  const [form, setForm] = useState({
    ProductName: '',
    Barcode: '',
    Category: 'Dairy & Eggs',
    Quantity: 1,
    PurchaseDate: toInputDate(new Date()),
    ExpiryDate: '',
    Image: '',
    Description: '',
  });

  const [scannerOpen, setScannerOpen] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupNotice, setLookupNotice] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setLookupNotice(null);

    if (initialProduct) {
      setForm({
        ProductName: initialProduct.ProductName || '',
        Barcode: initialProduct.Barcode || '',
        Category: initialProduct.Category || 'Other',
        Quantity: initialProduct.Quantity ?? 1,
        PurchaseDate: toInputDate(initialProduct.PurchaseDate) || toInputDate(new Date()),
        ExpiryDate: toInputDate(initialProduct.ExpiryDate),
        Image: initialProduct.Image || '',
        Description: initialProduct.Description || '',
      });
    } else {
      setForm({
        ProductName: '',
        Barcode: initialBarcode || '',
        Category: 'Dairy & Eggs',
        Quantity: 1,
        PurchaseDate: toInputDate(new Date()),
        ExpiryDate: '',
        Image: '',
        Description: '',
      });
      if (initialBarcode) {
        handleBarcodeLookup(initialBarcode);
      }
    }
  }, [isOpen, initialProduct, initialBarcode]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setError('Image file must be smaller than 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, Image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleBarcodeLookup = async (codeToLookup) => {
    const code = (codeToLookup ?? form.Barcode).trim();
    if (!code) return;

    setLookingUp(true);
    setLookupNotice(null);
    setError('');

    try {
      const data = await productService.lookupBarcode(code);
      if (data.found) {
        setForm((prev) => ({
          ...prev,
          Barcode: code,
          ProductName: data.ProductName || prev.ProductName,
          Category: data.Category || prev.Category,
          Image: data.Image || prev.Image,
          Description: data.Description || prev.Description,
        }));
        setLookupNotice({
          type: 'success',
          message: `Product details loaded for barcode ${code}. Set quantity and expiry date to save.`,
        });
      } else {
        setForm((prev) => ({ ...prev, Barcode: code }));
        setLookupNotice({
          type: 'info',
          message: `Barcode ${code} captured. Product wasn't found in the external database — please enter details manually.`,
        });
      }
    } catch (err) {
      setLookupNotice({
        type: 'warning',
        message: 'Could not reach product lookup service. Enter product details manually.',
      });
    } finally {
      setLookingUp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.ProductName.trim()) {
      setError('Product name is required.');
      return;
    }
    if (!form.ExpiryDate || !form.PurchaseDate) {
      setError('Both purchase date and expiry date are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        Quantity: Number(form.Quantity),
      };

      if (isEditing) {
        await productService.updateProduct(initialProduct._id, payload);
      } else {
        await productService.createProduct(payload);
      }
      onSaved?.();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
        <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl scrollbar-thin">
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {isEditing ? 'Edit Product' : 'Add New Product'}
              </h2>
              <p className="text-xs text-slate-500">
                Scan a barcode for auto-fill or enter product details manually
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            {error && <AlertBanner type="error" message={error} />}
            {lookupNotice && <AlertBanner type={lookupNotice.type} message={lookupNotice.message} />}

            {/* Barcode Row */}
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-emerald-800">
                Barcode Number (Optional)
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  name="Barcode"
                  value={form.Barcode}
                  onChange={handleChange}
                  placeholder="Scan or type barcode (e.g. 3017620422003)"
                  className="min-w-[200px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <button
                  type="button"
                  onClick={() => handleBarcodeLookup()}
                  disabled={lookingUp || !form.Barcode.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  {lookingUp ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                  Lookup
                </button>
                <button
                  type="button"
                  onClick={() => setScannerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <QrCode className="h-4 w-4" />
                  Scan Camera
                </button>
              </div>
            </div>

            {/* Product Details Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Product Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="ProductName"
                  required
                  value={form.ProductName}
                  onChange={handleChange}
                  placeholder="e.g. Organic Whole Milk 1L"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Category <span className="text-rose-500">*</span>
                </label>
                <select
                  name="Category"
                  value={form.Category}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Quantity <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  name="Quantity"
                  min="0"
                  required
                  value={form.Quantity}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Purchase Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  name="PurchaseDate"
                  required
                  value={form.PurchaseDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Expiry Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  name="ExpiryDate"
                  required
                  value={form.ExpiryDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Product Image URL or Upload (Optional)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    name="Image"
                    value={form.Image}
                    onChange={handleChange}
                    placeholder="https://example.com/product.jpg"
                    className="min-w-[200px] flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100">
                    <Upload className="h-4 w-4 text-slate-500" />
                    Upload
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Description / Storage Notes (Optional)
                </label>
                <textarea
                  name="Description"
                  rows="3"
                  value={form.Description}
                  onChange={handleChange}
                  placeholder="Shelf location, storage temperature, supplier notes..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isEditing ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <BarcodeScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={(code) => {
          setScannerOpen(false);
          handleBarcodeLookup(code);
        }}
      />
    </>
  );
}
