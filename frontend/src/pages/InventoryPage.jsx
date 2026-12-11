import { useEffect, useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  Edit3,
  Filter,
  PackageOpen,
  Plus,
  QrCode,
  Search,
  Trash2,
} from 'lucide-react';
import { PRODUCT_CATEGORIES, productService } from '../services/productService';
import StatusBadge from '../components/StatusBadge';
import ProductImage from '../components/ProductImage';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import ProductFormModal from '../components/ProductFormModal';

const STATUS_TABS = [
  { key: 'All', label: 'All Products' },
  { key: 'Fresh', label: 'Fresh Products' },
  { key: 'Expiring Soon', label: 'Expiring Soon' },
  { key: 'Expired', label: 'Expired Products' },
];

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function InventoryPage() {
  const { refreshTrigger, triggerGlobalRefresh, openAddProduct, openScanner } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialStatus = searchParams.get('status') || 'All';

  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('expiry_asc');

  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const paramStatus = searchParams.get('status');
    if (paramStatus && STATUS_TABS.some((t) => t.key === paramStatus)) {
      setStatusFilter(paramStatus);
    }
  }, [searchParams]);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await productService.getProducts({ sort: sortBy });
      setAllProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [refreshTrigger, sortBy]);

  const counts = useMemo(() => {
    return {
      All: allProducts.length,
      Fresh: allProducts.filter((p) => p.expiryStatus === 'Fresh').length,
      'Expiring Soon': allProducts.filter((p) => p.expiryStatus === 'Expiring Soon').length,
      Expired: allProducts.filter((p) => p.expiryStatus === 'Expired').length,
    };
  }, [allProducts]);

  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      if (statusFilter !== 'All' && product.expiryStatus !== statusFilter) return false;
      if (categoryFilter !== 'All' && product.Category !== categoryFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchName = product.ProductName?.toLowerCase().includes(q);
        const matchBarcode = product.Barcode?.toLowerCase().includes(q);
        const matchDesc = product.Description?.toLowerCase().includes(q);
        if (!matchName && !matchBarcode && !matchDesc) return false;
      }
      return true;
    });
  }, [allProducts, statusFilter, categoryFilter, searchTerm]);

  const handleStatusChange = (key) => {
    setStatusFilter(key);
    if (key === 'All') {
      searchParams.delete('status');
    } else {
      searchParams.set('status', key);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from your inventory?`)) return;
    setDeletingId(id);
    try {
      await productService.deleteProduct(id);
      triggerGlobalRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Inventory Management</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Search, filter, update quantities, and monitor expiry status across all products
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openScanner}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <QrCode className="h-4 w-4 text-emerald-600" />
            Scan Barcode
          </button>
          <button
            type="button"
            onClick={() => openAddProduct('')}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {error && <AlertBanner type="error" message={error} />}

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleStatusChange(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                active
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {counts[tab.key] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search, Category & Sort Controls */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by product name or barcode..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="relative md:col-span-4">
          <Filter className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="All">All Categories</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="relative md:col-span-3">
          <ArrowUpDown className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="expiry_asc">Expiry: Soonest First</option>
            <option value="expiry_desc">Expiry: Latest First</option>
            <option value="newest">Recently Added</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Product Listing */}
      {loading ? (
        <LoadingSpinner label="Loading inventory..." />
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-card">
          <PackageOpen className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          <h3 className="text-base font-bold text-slate-800">No matching products found</h3>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search filters or add a new product to your inventory.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Quantity</th>
                  <th className="px-4 py-3.5">Purchase Date</th>
                  <th className="px-4 py-3.5">Expiry Date</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => (
                  <tr key={product._id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <ProductImage
                          src={product.Image}
                          alt={product.ProductName}
                          category={product.Category}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900">{product.ProductName}</p>
                          <p className="text-xs text-slate-400">
                            {product.Barcode ? `Barcode: ${product.Barcode}` : 'No barcode'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {product.Category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-800">{product.Quantity}</td>
                    <td className="px-4 py-3.5 text-slate-500">{formatDate(product.PurchaseDate)}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-800">
                      {formatDate(product.ExpiryDate)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={product.expiryStatus} daysRemaining={product.daysRemaining} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(product)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                          title="Edit product"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === product._id}
                          onClick={() => handleDelete(product._id, product.ProductName)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                          title="Delete product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <ProductFormModal
        isOpen={Boolean(editingProduct)}
        initialProduct={editingProduct}
        onClose={() => setEditingProduct(null)}
        onSaved={() => {
          setEditingProduct(null);
          triggerGlobalRefresh();
        }}
      />
    </div>
  );
}
